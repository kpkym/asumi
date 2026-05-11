import { NextRequest, NextResponse } from "next/server";
import { getContainer } from "@/lib/container";

export async function GET(request: NextRequest) {
  try {
    const slugParam = request.nextUrl.searchParams.get("slug") ?? "";
    const decoded = decodeURIComponent(slugParam);
    const slug = decoded === "" ? [] : decoded.split("/").filter(Boolean);
    const container = await getContainer(slug);
    return NextResponse.json(container);
  } catch (error) {
    console.error("Failed to load container:", error);
    return NextResponse.json(
      { error: "Failed to load container" },
      { status: 500 }
    );
  }
}
