import { spawn } from "child_process";
import { Readable } from "stream";
import { isImageFile } from "./paths";

const archiveEntriesCache = new Map<string, string[]>();

export async function listArchiveImageEntries(
  archive: string
): Promise<string[]> {
  const cached = archiveEntriesCache.get(archive);
  if (cached) return cached;

  const entries = await runListSlt(archive);
  const images = entries.filter(isImageFile).sort();
  archiveEntriesCache.set(archive, images);
  return images;
}

function runListSlt(archive: string): Promise<string[]> {
  return new Promise((resolve) => {
    const proc = spawn("7z", ["l", "-slt", archive]);
    let stdout = "";
    proc.stdout.on("data", (chunk) => {
      stdout += chunk.toString("utf-8");
    });
    proc.on("close", (code) => {
      if (code !== 0) {
        console.error(`7z list failed for ${archive} (exit ${code})`);
        resolve([]);
        return;
      }
      resolve(parseSltOutput(stdout));
    });
    proc.on("error", (err) => {
      console.error(`7z spawn failed for ${archive}:`, err);
      resolve([]);
    });
  });
}

function parseSltOutput(text: string): string[] {
  const entries: string[] = [];
  for (const block of text.split(/\n\n+/)) {
    let path: string | null = null;
    let isDir = false;
    for (const line of block.split("\n")) {
      const m = line.match(/^([A-Za-z][\w ]*?) = (.*)$/);
      if (!m) continue;
      const [, key, value] = m;
      if (key === "Path") path = value;
      else if (key === "Folder" && value === "+") isDir = true;
      else if (key === "Attributes" && value.startsWith("D")) isDir = true;
    }
    if (path && !isDir) entries.push(path);
  }
  return entries;
}

export function extractEntryStream(archive: string, entry: string): Readable {
  const proc = spawn("7z", ["e", "-so", archive, entry]);
  proc.stderr.on("data", (chunk) => {
    console.error(
      `7z extract stderr (${archive}: ${entry}):`,
      chunk.toString("utf-8")
    );
  });
  return proc.stdout;
}
