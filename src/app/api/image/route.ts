import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { getImageDir } from "@/lib/paths";
import {
  extractEntryStream,
  listArchiveImageEntries,
} from "@/lib/archive";

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

function mimeFor(name: string): string {
  return MIME_TYPES[path.extname(name).toLowerCase()] ?? "application/octet-stream";
}

function isInsideImageDir(absPath: string): boolean {
  const root = path.resolve(getImageDir());
  const resolved = path.resolve(absPath);
  return resolved === root || resolved.startsWith(root + path.sep);
}

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const archive = sp.get("archive");
    const entry = sp.get("entry");
    const filePath = sp.get("path");

    if (archive && entry) {
      return await serveArchiveEntry(archive, entry);
    }
    if (filePath) {
      return await serveFile(filePath);
    }
    return NextResponse.json(
      { error: "path or (archive + entry) is required" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Failed to serve image:", error);
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }
}

async function serveFile(filePath: string): Promise<Response> {
  if (!isInsideImageDir(filePath)) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }
  const buffer = await fs.readFile(filePath);
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": mimeFor(filePath),
      "Cache-Control": "public, max-age=3600",
    },
  });
}

async function serveArchiveEntry(
  archive: string,
  entry: string
): Promise<Response> {
  if (!isInsideImageDir(archive)) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }
  const entries = await listArchiveImageEntries(archive);
  if (!entries.includes(entry)) {
    return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  }
  const stream = extractEntryStream(archive, entry);
  return new NextResponse(stream as unknown as ReadableStream, {
    headers: {
      "Content-Type": mimeFor(entry),
      "Cache-Control": "public, max-age=3600",
    },
  });
}
