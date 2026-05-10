"use client";

import type { ImageInfo } from "@/types";

interface ImageCardProps {
  image: ImageInfo;
  onClick: () => void;
}

export default function ImageCard({ image, onClick }: ImageCardProps) {
  const aspectPercent = (image.height / image.width) * 100;

  return (
    <div
      className="group relative mb-4 cursor-pointer overflow-hidden rounded-lg bg-white shadow-sm"
      onClick={onClick}
    >
      <div className="relative w-full" style={{ paddingBottom: `${aspectPercent}%` }}>
        <img
          src={image.path}
          alt={image.name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    </div>
  );
}
