import { promises as fs } from "fs";
import path from "path";
import sharp from "sharp";
import type { ImageInfo } from "@/types";

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);

let imageCache: ImageInfo[] | null = null;

function isImageFile(filename: string): boolean {
  return IMAGE_EXTENSIONS.has(path.extname(filename).toLowerCase());
}

async function scanDirectory(dir: string): Promise<string[]> {
  const results: string[] = [];

  async function scan(currentDir: string) {
    const entries = await fs.readdir(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        await scan(fullPath);
      } else if (isImageFile(entry.name)) {
        results.push(fullPath);
      }
    }
  }

  await scan(dir);
  return results.sort();
}

async function buildImageIndex(imageDir: string): Promise<ImageInfo[]> {
  const filePaths = await scanDirectory(imageDir);
  const images: ImageInfo[] = [];

  for (const filePath of filePaths) {
    try {
      const metadata = await sharp(filePath).metadata();
      if (metadata.width && metadata.height) {
        images.push({
          path: filePath,
          width: metadata.width,
          height: metadata.height,
          name: path.basename(filePath),
        });
      }
    } catch {
      // Skip unreadable files
    }
  }

  return images;
}

export async function getImageIndex(): Promise<ImageInfo[]> {
  if (imageCache) {
    return imageCache;
  }

  const imageDir = process.env.IMAGE_DIR?.trim();
  if (!imageDir) {
    throw new Error("IMAGE_DIR environment variable is not set");
  }

  imageCache = await buildImageIndex(imageDir);
  return imageCache;
}

export function getPaginatedImages(
  images: ImageInfo[],
  page: number,
  limit: number
): { images: ImageInfo[]; total: number; hasMore: boolean } {
  const start = (page - 1) * limit;
  const end = start + limit;
  const paginated = images.slice(start, end);

  return {
    images: paginated,
    total: images.length,
    hasMore: end < images.length,
  };
}

export interface FolderInfo {
  name: string;
  path: string;
  encodedPath: string;
  coverImage: string;
  count: number;
}

export async function getFolders(imageDir: string): Promise<FolderInfo[]> {
  const entries = await fs.readdir(imageDir, { withFileTypes: true });
  const folders: FolderInfo[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;

    const folderPath = path.join(imageDir, entry.name);
    const images = await scanDirectory(folderPath);

    if (images.length === 0) continue;

    const relativePath = path.relative(imageDir, folderPath);

    folders.push({
      name: entry.name,
      path: relativePath,
      encodedPath: Buffer.from(relativePath).toString("base64url"),
      coverImage: `/api/image?path=${encodeURIComponent(images[0])}`,
      count: images.length,
    });
  }

  return folders.sort((a, b) => a.name.localeCompare(b.name));
}

export function filterImagesByFolder(
  images: ImageInfo[],
  folderPath: string,
  imageDir: string
): ImageInfo[] {
  const targetDir = path.join(imageDir, folderPath);
  return images.filter((img) => img.path.startsWith(targetDir + path.sep));
}
