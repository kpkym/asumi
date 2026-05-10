"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import Masonry from "react-masonry-css";
import ImageCard from "./ImageCard";
import Lightbox from "./Lightbox";
import type { ImageInfo, ImagesResponse } from "@/types";

const BREAKPOINTS = {
  default: 5,
  1536: 4,
  1024: 4,
  640: 3,
  0: 2,
};

export default function MasonryGrid() {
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
      const res = await fetch(`/api/images?page=${pageNum}&limit=30`);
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
  }, [loading]);

  useEffect(() => {
    loadImages(1);
  }, []);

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

  const handleImageClick = (index: number) => {
    setLightboxIndex(index);
  };

  const handleCloseLightbox = () => {
    setLightboxIndex(-1);
  };

  const handleNavigateLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  return (
    <>
      <Masonry
        breakpointCols={BREAKPOINTS}
        className="flex w-auto"
        columnClassName="bg-clip-padding px-2"
      >
        {images.map((image, index) => (
          <ImageCard
            key={image.path}
            image={image}
            onClick={() => handleImageClick(index)}
          />
        ))}
      </Masonry>

      <div ref={sentinelRef} className="h-10" />

      {loading && (
        <div className="flex justify-center py-8">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-600 border-t-white" />
        </div>
      )}

      {!hasMore && images.length > 0 && (
        <p className="py-8 text-center text-gray-500">No more images</p>
      )}

      {!loading && images.length === 0 && (
        <p className="py-8 text-center text-gray-500">No images found</p>
      )}

      {lightboxIndex >= 0 && (
        <Lightbox
          images={images}
          currentIndex={lightboxIndex}
          onClose={handleCloseLightbox}
          onNavigate={handleNavigateLightbox}
        />
      )}
    </>
  );
}
