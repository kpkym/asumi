"use client";

import Link from "next/link";
import type { ContainerEntry } from "@/types";

interface EntryCardProps {
  entry: ContainerEntry;
}

function slugHref(segments: string[]): string {
  if (segments.length === 0) return "/";
  return "/" + segments.map(encodeURIComponent).join("/");
}

export default function EntryCard({ entry }: EntryCardProps) {
  return (
    <Link
      href={slugHref(entry.slug)}
      className="group relative aspect-[3/4] overflow-hidden rounded-lg bg-white shadow-sm"
    >
      <img
        src={entry.coverImage}
        alt={entry.name}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3">
        <p className="line-clamp-2 text-sm font-medium text-white">
          {entry.name}
        </p>
        <p className="mt-1 text-xs text-gray-300">
          {entry.count} images{entry.kind === "archive" ? " · zip" : ""}
        </p>
      </div>
    </Link>
  );
}
