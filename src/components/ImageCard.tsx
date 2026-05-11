"use client";

import type { ContainerImage } from "@/types";

interface ImageCardProps {
  image: ContainerImage;
  onClick: () => void;
}

export default function ImageCard({ image, onClick }: ImageCardProps) {
  return (
    <div
      className="group relative mb-4 cursor-pointer overflow-hidden rounded-lg bg-white shadow-sm"
      onClick={onClick}
    >
      <img
        src={image.url}
        alt={image.name}
        loading="lazy"
        className="block w-full transition-transform duration-300 group-hover:scale-105"
      />
    </div>
  );
}
