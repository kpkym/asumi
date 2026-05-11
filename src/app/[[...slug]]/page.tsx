"use client";

import { useEffect, useState, useTransition } from "react";
import { useParams } from "next/navigation";
import Masonry from "react-masonry-css";
import Breadcrumb from "@/components/Breadcrumb";
import EntryCard from "@/components/EntryCard";
import ImageCard from "@/components/ImageCard";
import Lightbox from "@/components/Lightbox";
import type { Container } from "@/types";

const BREAKPOINTS = {
  default: 5,
  1536: 4,
  1024: 4,
  640: 3,
  0: 2,
};

export default function ContainerPage() {
  const params = useParams();
  const rawSlug = (params.slug as string[] | undefined) ?? [];
  const slug = rawSlug.map(decodeURIComponent);
  const slugQuery = slug.map(encodeURIComponent).join("/");

  const [data, setData] = useState<Container | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  useEffect(() => {
    startTransition(() => {
      fetch(`/api/container?slug=${slugQuery}`)
        .then(async (res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json() as Promise<Container>;
        })
        .then((d) => {
          setData(d);
          setError(null);
        })
        .catch((err) => {
          setError(err.message);
          setData(null);
        });
    });
  }, [slugQuery]);

  if (isPending && !data) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-gray-600" />
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="min-h-screen p-4">
        <Breadcrumb slug={slug} />
        <p className="py-8 text-center text-gray-400">
          Failed to load: {error}
        </p>
      </main>
    );
  }

  const hasEntries = data.entries.length > 0;
  const hasImages = data.images.length > 0;

  return (
    <main className="min-h-screen p-4">
      <Breadcrumb slug={slug} />

      {hasEntries && (
        <section className="mb-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {data.entries.map((entry) => (
              <EntryCard key={entry.slug.join("/")} entry={entry} />
            ))}
          </div>
        </section>
      )}

      {hasImages && (
        <section>
          <Masonry
            breakpointCols={BREAKPOINTS}
            className="flex w-auto"
            columnClassName="bg-clip-padding px-2"
          >
            {data.images.map((image, index) => (
              <ImageCard
                key={image.url}
                image={image}
                onClick={() => setLightboxIndex(index)}
              />
            ))}
          </Masonry>
        </section>
      )}

      {!hasEntries && !hasImages && (
        <p className="py-8 text-center text-gray-400">empty</p>
      )}

      {lightboxIndex >= 0 && (
        <Lightbox
          images={data.images}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(-1)}
          onNavigate={(idx) => setLightboxIndex(idx)}
        />
      )}
    </main>
  );
}
