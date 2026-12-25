import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { doc, getDoc } from 'firebase/firestore/lite';
import { db } from '@/lib/firebase';

// Simple in-memory rate limiter (per IP, resets on server restart)
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const RATE_LIMIT_MAX = 5; // max 5 submissions per hour per IP

function isRateLimited(ip) {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(ip, { windowStart: now, count: 1 });
    return false;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return true;
  }

  entry.count++;
  return false;
}

// Escape HTML to prevent injection in email templates
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Validate email format
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(req) {
  try {
    // Rate limiting
    const forwarded = req.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0].trim() : 'unknown';

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again later." },
        { status: 429 }
      );
    }

    const data = await req.json();
    const { fullName, email, phone, city, state, projectDescription, contactMethod } = data;

    // Server-side validation
    if (!fullName || !email || !phone) {
      return NextResponse.json(
        { error: "Name, email, and phone are required." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Invalid email address." },
        { status: 400 }
      );
    }

    if (fullName.length > 200 || (projectDescription && projectDescription.length > 5000)) {
      return NextResponse.json(
        { error: "Input exceeds maximum allowed length." },
        { status: 400 }
      );
    }

    // Sanitize all user inputs for HTML email
    const safe = {
      fullName: escapeHtml(fullName),
      email: escapeHtml(email),
      phone: escapeHtml(phone),
      city: escapeHtml(city),
      state: escapeHtml(state),
      projectDescription: escapeHtml(projectDescription),
      contactMethod: escapeHtml(contactMethod),
    };

    // Fetch admin emails from Firebase settings
    let adminEmails = "";
    try {
      const settingsDoc = await getDoc(doc(db, "settings", "general"));
      if (settingsDoc.exists()) {
        const settings = settingsDoc.data();
        if (settings.adminEmails) {
          adminEmails = settings.adminEmails;
        }
      }
    } catch (err) {
      console.error("Error fetching settings for email:", err);
    }

    if (!adminEmails) {
      console.warn("No admin emails configured in settings. Email not sent.");
      return NextResponse.json({ success: true, emailSent: false });
    }

    // Email to Admin
    const mailToAdmin = {
      from: process.env.EMAIL_USER,
      to: adminEmails,
      subject: `New Enquiry from ${safe.fullName}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
          <h2 style="color: #b8860b; border-bottom: 2px solid #b8860b; padding-bottom: 10px;">New Project Enquiry</h2>
          <p><strong>Name:</strong> ${safe.fullName}</p>
          <p><strong>Email:</strong> <a href="mailto:${safe.email}">${safe.email}</a></p>
          <p><strong>Phone:</strong> <a href="tel:${safe.phone}">${safe.phone}</a></p>
          <p><strong>Location:</strong> ${safe.city || ''} ${safe.state ? `, ${safe.state}` : ''}</p>
          <p><strong>Prefers Contact Via:</strong> ${safe.contactMethod}</p>
          <p><strong>Project Description:</strong></p>
          <div style="background: #f9f9f9; padding: 15px; border-radius: 5px; border-left: 4px solid #b8860b; white-space: pre-wrap;">${safe.projectDescription || "No description provided."}</div>
        </div>
      `,
    };

    // Email to User
    const mailToUser = {
      from: process.env.EMAIL_USER,
      to: email, // Use raw email for the actual TO address (already validated)
      subject: `Thank you for contacting Your Company`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
          <h2 style="color: #b8860b;">Thank you, ${safe.fullName}!</h2>
          <p>We have received your enquiry regarding your project.</p>
          <p>Our expert team is reviewing your requirements and will get back to you shortly to discuss the next steps.</p>
          <br/>
          <p>Best regards,</p>
          <p><strong>Your Company Team</strong></p>
        </div>
      `,
    };

    // Nodemailer transporter setup
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      await transporter.sendMail(mailToAdmin);
      await transporter.sendMail(mailToUser);
      console.log("Emails sent successfully to admin and user.");
    } else {
      console.warn("EMAIL_USER or EMAIL_PASS not set in environment. Emails were generated but NOT sent via SMTP.");
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Email API Route error:", error);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}
