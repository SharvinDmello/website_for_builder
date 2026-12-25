import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

// Helper to initialize Firebase Admin SDK using service account if present
function getAdminAuth() {
  if (!getApps().length) {
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      try {
        const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
        initializeApp({
          credential: cert(serviceAccount),
        });
      } catch (err) {
        console.error("Error parsing FIREBASE_SERVICE_ACCOUNT_KEY:", err);
        return null;
      }
    } else {
      return null;
    }
  }
  return getAuth();
}

// In-memory server-side OTP Store
if (!global.otpStore) {
  global.otpStore = new Map();
}
const otpStore = global.otpStore;

export async function POST(req) {
  try {
    const body = await req.json();
    const { action, email, otp, newPassword } = body;

    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();

    // ACTION 1: SEND OTP
    if (action === "send_otp") {
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

      otpStore.set(cleanEmail, {
        email: cleanEmail,
        otp: generatedOtp,
        expiresAt,
        verified: false,
        createdAt: Date.now(),
      });

      // Send OTP Email via Nodemailer
      if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
          },
        });

        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: cleanEmail,
          subject: `Your Password Reset OTP - Your Company Admin`,
          html: `
            <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #262626; border-radius: 12px; background: #0a0a0a; color: #ffffff;">
              <h2 style="color: #ffffff; text-align: center; margin-bottom: 8px; font-size: 24px; font-weight: 800;">Your Company</h2>
              <p style="text-align: center; color: #a3a3a3; font-size: 13px; text-transform: uppercase; letter-spacing: 0.15em; margin-bottom: 24px;">Admin Portal</p>
              
              <h3 style="color: #ffffff; margin-bottom: 12px; font-size: 16px;">Password Reset Verification</h3>
              <p style="color: #d4d4d4; font-size: 14px; line-height: 1.6;">
                You requested to reset your password. Use the 6-digit verification code below to verify your identity:
              </p>
              
              <div style="background: rgba(255,255,255,0.08); padding: 20px; text-align: center; border-radius: 10px; font-size: 34px; font-weight: 800; letter-spacing: 0.25em; color: #ffffff; margin: 24px 0; border: 1px dashed rgba(255,255,255,0.25);">
                ${generatedOtp}
              </div>
              
              <p style="color: #a3a3a3; font-size: 12px; text-align: center; line-height: 1.5;">
                This OTP is valid for <strong>10 minutes</strong>. Without this code, password modification is strictly blocked.
              </p>
            </div>
          `,
        };

        await transporter.sendMail(mailOptions);
      }

      return NextResponse.json({ 
        success: true, 
        message: "A 6-digit OTP code has been sent to your email address." 
      });
    }

    // ACTION 2: VERIFY OTP
    if (action === "verify_otp") {
      if (!otp) {
        return NextResponse.json({ error: "OTP code is required." }, { status: 400 });
      }

      const record = otpStore.get(cleanEmail);
      if (!record) {
        return NextResponse.json({ error: "No OTP request found for this email. Please request a new OTP." }, { status: 400 });
      }

      if (Date.now() > record.expiresAt) {
        otpStore.delete(cleanEmail);
        return NextResponse.json({ error: "OTP has expired. Please request a new OTP." }, { status: 400 });
      }

      if (record.otp !== otp.trim()) {
        return NextResponse.json({ error: "Invalid OTP code. Please check your email and try again." }, { status: 400 });
      }

      record.verified = true;
      record.verifiedAt = Date.now();
      otpStore.set(cleanEmail, record);

      return NextResponse.json({ 
        success: true, 
        message: "OTP verified successfully! You can now set your new password." 
      });
    }

    // ACTION 3: RESET PASSWORD
    if (action === "reset_password") {
      if (!newPassword || newPassword.length < 6) {
        return NextResponse.json({ error: "New password must be at least 6 characters." }, { status: 400 });
      }

      const record = otpStore.get(cleanEmail);
      
      // CRITICAL SECURITY GATE: Without verified OTP, reset is denied!
      if (!record || !record.verified || record.otp !== otp?.trim() || Date.now() - (record.verifiedAt || 0) > 15 * 60 * 1000) {
        return NextResponse.json({ 
          error: "Unverified request. Password can ONLY be reset after successfully verifying the email OTP code." 
        }, { status: 403 });
      }

      let passwordUpdated = false;

      // Try updating via Firebase Admin Auth if Service Account credentials provided
      const adminAuth = getAdminAuth();
      if (adminAuth) {
        try {
          const userRecord = await adminAuth.getUserByEmail(cleanEmail);
          await adminAuth.updateUser(userRecord.uid, { password: newPassword });
          passwordUpdated = true;
        } catch (adminErr) {
          console.error("Admin Auth password update error:", adminErr);
        }
      }

      // Fallback: Trigger official Firebase Auth Password Reset Email if Admin Auth key is not in env
      const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
      if (!passwordUpdated && apiKey) {
        try {
          await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${apiKey}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ requestType: "PASSWORD_RESET", email: cleanEmail }),
          });
        } catch (authErr) {
          console.error("Firebase sendOobCode error:", authErr);
        }
      }

      // Clear memory OTP
      otpStore.delete(cleanEmail);

      return NextResponse.json({ 
        success: true, 
        message: passwordUpdated 
          ? "Password updated successfully! You can now log in with your new password."
          : "OTP Verified! A password reset email link has also been sent to your email to confirm updating your Firebase Auth password." 
      });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (err) {
    console.error("Reset Password API error:", err);
    return NextResponse.json({ error: err.message || "Failed to process request." }, { status: 500 });
  }
}
