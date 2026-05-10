import { NextRequest, NextResponse } from "next/server";
import { getImageIndex, getPaginatedImages, filterImagesByFolder } from "@/lib/imageIndex";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "30", 10)));
    const folderParam = searchParams.get("folder");

    let allImages = await getImageIndex();

    if (folderParam) {
      const folderPath = Buffer.from(folderParam, "base64url").toString("utf-8");
      const imageDir = process.env.IMAGE_DIR?.trim() || "";
      allImages = filterImagesByFolder(allImages, folderPath, imageDir);
    }

    const result = getPaginatedImages(allImages, page, limit);

    const imagesWithApiPath = result.images.map((img) => ({
      ...img,
      path: `/api/image?path=${encodeURIComponent(img.path)}`,
    }));

    return NextResponse.json({
      images: imagesWithApiPath,
      total: result.total,
      hasMore: result.hasMore,
    });
  } catch (error) {
    console.error("Failed to fetch images:", error);
    return NextResponse.json(
      { images: [], total: 0, hasMore: false, error: "Failed to load images" },
      { status: 500 }
    );
  }
}
