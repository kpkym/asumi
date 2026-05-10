import { NextResponse } from "next/server";
import { getFolders } from "@/lib/imageIndex";

export async function GET() {
  try {
    const imageDir = process.env.IMAGE_DIR?.trim();
    if (!imageDir) {
      throw new Error("IMAGE_DIR environment variable is not set");
    }

    const folders = await getFolders(imageDir);
    return NextResponse.json({ folders });
  } catch (error) {
    console.error("Failed to fetch folders:", error);
    return NextResponse.json(
      { folders: [], error: "Failed to load folders" },
      { status: 500 }
    );
  }
}
