"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Folder {
  name: string;
  path: string;
  encodedPath: string;
  coverImage: string;
  count: number;
}

export default function Home() {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/folders")
      .then((res) => res.json())
      .then((data) => {
        setFolders(data.folders || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-gray-600" />
      </main>
    );
  }

  return (
    <main className="min-h-screen p-4">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {folders.map((folder) => (
          <Link
            key={folder.encodedPath}
            href={`/folder/${folder.encodedPath}`}
            className="group relative aspect-[3/4] overflow-hidden rounded-lg bg-white shadow-sm"
          >
            <img
              src={folder.coverImage}
              alt={folder.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3">
              <p className="line-clamp-2 text-sm font-medium text-white">
                {folder.name}
              </p>
              <p className="mt-1 text-xs text-gray-300">{folder.count} images</p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
