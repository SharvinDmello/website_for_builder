import { NextResponse } from 'next/server';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore/lite';
import { db } from '@/lib/firebase';

export async function POST(req) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Admin email address is required." }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    let isAdmin = false;

    // 1. Query Firestore 'users' collection to check if email has role === 'admin'
    try {
      const q = query(
        collection(db, "users"),
        where("email", "==", cleanEmail),
        where("role", "==", "admin")
      );
      const querySnap = await getDocs(q);
      if (!querySnap.empty) {
        isAdmin = true;
      }
    } catch (err) {
      console.error("Firestore admin user query error:", err);
    }

    // 2. Fallback check: verify against 'settings/general' adminEmails list
    if (!isAdmin) {
      try {
        const settingsDoc = await getDoc(doc(db, "settings", "general"));
        if (settingsDoc.exists()) {
          const settings = settingsDoc.data();
          if (settings.adminEmails) {
            const list = settings.adminEmails.split(',').map(e => e.trim().toLowerCase());
            if (list.includes(cleanEmail)) {
              isAdmin = true;
            }
          }
        }
      } catch (err) {
        console.error("Settings adminEmails query error:", err);
      }
    }

    // 3. STRICT SECURITY VERIFICATION: Reject if not a genuine admin email ID
    if (!isAdmin) {
      return NextResponse.json({ 
        error: "This email address is not recognized as an authorized admin account." 
      }, { status: 403 });
    }

    // 4. Send official Firebase Password Reset link ONLY for verified admin email
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Firebase API key is not configured." }, { status: 500 });
    }

    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestType: "PASSWORD_RESET",
        email: cleanEmail,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      if (data.error?.message === "EMAIL_NOT_FOUND") {
        return NextResponse.json({ 
          error: "This email address is not recognized as an authorized admin account." 
        }, { status: 404 });
      }
      return NextResponse.json({ error: data.error?.message || "Failed to send reset link." }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: `Password reset link sent to authorized admin email (${cleanEmail}). Please check your inbox!`,
    });
  } catch (err) {
    console.error("Forgot Password API error:", err);
    return NextResponse.json({ error: err.message || "Failed to process request." }, { status: 500 });
  }
}
