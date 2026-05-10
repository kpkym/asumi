import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const imagePath = searchParams.get("path");

    if (!imagePath) {
      return NextResponse.json({ error: "Path is required" }, { status: 400 });
    }

    const imageDir = process.env.IMAGE_DIR?.trim();
    if (!imageDir) {
      return NextResponse.json({ error: "IMAGE_DIR not set" }, { status: 500 });
    }

    const resolvedPath = path.resolve(imagePath);
    const resolvedDir = path.resolve(imageDir);

    if (!resolvedPath.startsWith(resolvedDir)) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";

    const fileBuffer = await fs.readFile(resolvedPath);

    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Failed to serve image:", error);
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }
}
