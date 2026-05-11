import { promises as fs } from "fs";
import path from "path";
import type {
  Container,
  ContainerEntry,
  ContainerImage,
} from "@/types";
import {
  archiveImageUrl,
  fsImageUrl,
  isArchiveFile,
  isHidden,
  isImageFile,
  slugToAbsPath,
} from "./paths";
import { listArchiveImageEntries } from "./archive";

const containerCache = new Map<string, Container>();

export async function getContainer(slug: string[]): Promise<Container> {
  const key = slug.join("/");
  const cached = containerCache.get(key);
  if (cached) return cached;

  const absPath = slugToAbsPath(slug);
  const isArchive =
    slug.length > 0 && isArchiveFile(slug[slug.length - 1]);

  const result: Container = isArchive
    ? await buildArchiveContainer(absPath, slug)
    : await buildFolderContainer(absPath, slug);

  containerCache.set(key, result);
  return result;
}

async function buildFolderContainer(
  absPath: string,
  slug: string[]
): Promise<Container> {
  const dirents = await fs.readdir(absPath, { withFileTypes: true });
  const visible = dirents.filter((d) => !isHidden(d.name));

  const folderEntries: ContainerEntry[] = [];
  const archiveEntries: ContainerEntry[] = [];
  const images: ContainerImage[] = [];

  for (const d of visible) {
    if (d.isDirectory()) {
      const childAbs = path.join(absPath, d.name);
      const summary = await summarizeFolder(childAbs);
      if (summary.count === 0) continue;
      folderEntries.push({
        kind: "folder",
        name: d.name,
        slug: [...slug, d.name],
        coverImage: summary.cover,
        count: summary.count,
      });
    } else if (isArchiveFile(d.name)) {
      const childAbs = path.join(absPath, d.name);
      const entries = await listArchiveImageEntries(childAbs);
      if (entries.length === 0) continue;
      archiveEntries.push({
        kind: "archive",
        name: d.name,
        slug: [...slug, d.name],
        coverImage: archiveImageUrl(childAbs, entries[0]),
        count: entries.length,
      });
    } else if (isImageFile(d.name)) {
      images.push({
        url: fsImageUrl(path.join(absPath, d.name)),
        name: d.name,
      });
    }
  }

  const sortByName = (a: { name: string }, b: { name: string }) =>
    a.name.localeCompare(b.name);
  folderEntries.sort(sortByName);
  archiveEntries.sort(sortByName);
  images.sort(sortByName);

  return {
    slug,
    entries: [...folderEntries, ...archiveEntries],
    images,
  };
}

async function buildArchiveContainer(
  absPath: string,
  slug: string[]
): Promise<Container> {
  const entries = await listArchiveImageEntries(absPath);
  return {
    slug,
    entries: [],
    images: entries.map((entry) => ({
      url: archiveImageUrl(absPath, entry),
      name: entry,
    })),
  };
}

async function summarizeFolder(
  absPath: string
): Promise<{ cover: string; count: number }> {
  let count = 0;
  let cover = "";

  async function walk(dir: string): Promise<void> {
    const dirents = await fs.readdir(dir, { withFileTypes: true });
    dirents.sort((a, b) => a.name.localeCompare(b.name));
    for (const d of dirents) {
      if (isHidden(d.name)) continue;
      const child = path.join(dir, d.name);
      if (d.isDirectory()) {
        await walk(child);
      } else if (isImageFile(d.name)) {
        if (!cover) cover = fsImageUrl(child);
        count++;
      } else if (isArchiveFile(d.name)) {
        const archiveEntries = await listArchiveImageEntries(child);
        if (archiveEntries.length > 0 && !cover) {
          cover = archiveImageUrl(child, archiveEntries[0]);
        }
        count += archiveEntries.length;
      }
    }
  }

  await walk(absPath);
  return { cover, count };
}
