import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { isAdminRequest } from "@/lib/verifyAdmin.mjs";

// Allowed image MIME types
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
];

// Max file size: 50MB
const MAX_FILE_SIZE = 50 * 1024 * 1024;

export async function POST(req) {
  try {
    if (!(await isAdminRequest(req))) {
      return NextResponse.json({ error: "Admin login required." }, { status: 401 });
    }

    const { filename, base64 } = await req.json();

    if (!base64 || !filename) {
      return NextResponse.json(
        { error: "Missing filename or base64 data" },
        { status: 400 }
      );
    }

    // Validate MIME type from the data URI header
    const mimeMatch = base64.match(/^data:([a-zA-Z0-9-]+\/[a-zA-Z0-9.+_-]+);base64,/);
    const mimeType = mimeMatch ? mimeMatch[1].toLowerCase() : "";
    if (!mimeType || !ALLOWED_TYPES.includes(mimeType)) {
      return NextResponse.json(
        { error: "Invalid file type. Only images (JPEG, PNG, WebP, GIF, SVG) are allowed." },
        { status: 400 }
      );
    }

    // Extract base64 data portion
    const base64Data = base64.split(",")[1];
    if (!base64Data) {
      return NextResponse.json(
        { error: "Invalid base64 string format" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(base64Data, "base64");

    // Validate file size
    if (buffer.length > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 50MB." },
        { status: 400 }
      );
    }

    // Sanitize filename: strip path traversal characters, keep only safe chars
    const ext = path.extname(filename).toLowerCase();
    const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"];
    if (!allowedExtensions.includes(ext)) {
      return NextResponse.json(
        { error: "Invalid file extension." },
        { status: 400 }
      );
    }

    // Generate a safe, unique filename (strip ALL user-controlled path components)
    const safeName = path
      .basename(filename)
      .replace(/[^a-zA-Z0-9._-]/g, "_");
    const uniqueFilename = `${Date.now()}_${safeName}`;

    // Ensure the public/uploads directory exists
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    try {
      await fs.access(uploadsDir);
    } catch {
      await fs.mkdir(uploadsDir, { recursive: true });
    }

    // Resolve the final path and verify it's still within uploadsDir (prevent traversal)
    const filepath = path.resolve(uploadsDir, uniqueFilename);
    if (!filepath.startsWith(uploadsDir)) {
      return NextResponse.json(
        { error: "Invalid filename." },
        { status: 400 }
      );
    }

    await fs.writeFile(filepath, buffer);

    return NextResponse.json({ url: `/uploads/${uniqueFilename}` });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Internal server error during upload" },
      { status: 500 }
    );
  }
}
