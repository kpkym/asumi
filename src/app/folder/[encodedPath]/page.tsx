"use client";

import React, { useEffect, useRef, useCallback, useState } from "react";
import Link from "next/link";
import Masonry from "react-masonry-css";
import ImageCard from "@/components/ImageCard";
import Lightbox from "@/components/Lightbox";
import type { ImageInfo, ImagesResponse } from "@/types";

const BREAKPOINTS = {
  default: 5,
  1536: 4,
  1024: 4,
  640: 3,
  0: 2,
};

export default function FolderPage({
  params,
}: {
  params: Promise<{ encodedPath: string }>;
}) {
  const resolvedParams = React.use(params);
  const encodedPath = resolvedParams.encodedPath;

  const [images, setImages] = useState<ImageInfo[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadImages = useCallback(async (pageNum: number) => {
    if (loading) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/images?page=${pageNum}&limit=30&folder=${encodedPath}`);
      const data: ImagesResponse = await res.json();

      if (pageNum === 1) {
        setImages(data.images);
      } else {
        setImages((prev) => [...prev, ...data.images]);
      }
      setHasMore(data.hasMore);
    } catch (error) {
      console.error("Failed to load images:", error);
    } finally {
      setLoading(false);
    }
  }, [loading, encodedPath]);

  useEffect(() => {
    loadImages(1);
  }, [encodedPath]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          setPage((prev) => {
            const nextPage = prev + 1;
            loadImages(nextPage);
            return nextPage;
          });
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loading, loadImages]);

  return (
    <main className="min-h-screen p-4">
      <Link
        href="/"
        className="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 transition-colors hover:text-gray-900"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </Link>

      <Masonry
        breakpointCols={BREAKPOINTS}
        className="flex w-auto"
        columnClassName="bg-clip-padding px-2"
      >
        {images.map((image, index) => (
          <ImageCard
            key={image.path}
            image={image}
            onClick={() => setLightboxIndex(index)}
          />
        ))}
      </Masonry>

      <div ref={sentinelRef} className="h-10" />

      {loading && (
        <div className="flex justify-center py-8">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-gray-600" />
        </div>
      )}

      {!hasMore && images.length > 0 && (
        <p className="py-8 text-center text-gray-400">No more images</p>
      )}

      {!loading && images.length === 0 && (
        <p className="py-8 text-center text-gray-400">No images found</p>
      )}

      {lightboxIndex >= 0 && (
        <Lightbox
          images={images}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(-1)}
          onNavigate={(idx) => setLightboxIndex(idx)}
        />
      )}
    </main>
  );
}
