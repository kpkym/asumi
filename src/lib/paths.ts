import path from "path";

export const IMAGE_EXTENSIONS = new Set([
  ".jpg", ".jpeg", ".png", ".webp", ".gif",
]);

export const ARCHIVE_EXTENSIONS = new Set([".7z", ".zip"]);

export function getImageDir(): string {
  const dir = process.env.IMAGE_DIR?.trim();
  if (!dir) throw new Error("IMAGE_DIR environment variable is not set");
  return dir;
}

export function isImageFile(name: string): boolean {
  return IMAGE_EXTENSIONS.has(path.extname(name).toLowerCase());
}

export function isArchiveFile(name: string): boolean {
  return ARCHIVE_EXTENSIONS.has(path.extname(name).toLowerCase());
}

export function isHidden(name: string): boolean {
  return name.startsWith(".");
}

export function slugToAbsPath(slug: string[]): string {
  const root = getImageDir();
  const joined = path.join(root, ...slug);
  const resolved = path.resolve(joined);
  const resolvedRoot = path.resolve(root);
  if (resolved !== resolvedRoot && !resolved.startsWith(resolvedRoot + path.sep)) {
    throw new Error("Path traversal blocked");
  }
  return resolved;
}

export function absPathToSlug(absPath: string): string[] {
  const root = path.resolve(getImageDir());
  const rel = path.relative(root, path.resolve(absPath));
  if (rel === "" || rel.startsWith("..")) return [];
  return rel.split(path.sep);
}

export function fsImageUrl(absPath: string): string {
  return `/api/image?path=${encodeURIComponent(absPath)}`;
}

export function archiveImageUrl(archive: string, entry: string): string {
  return `/api/image?archive=${encodeURIComponent(archive)}&entry=${encodeURIComponent(entry)}`;
}
