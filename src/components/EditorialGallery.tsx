"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { MediaItem } from "@/types/media";

interface EditorialGalleryProps {
  photos: MediaItem[];
}

export function EditorialGallery({ photos }: EditorialGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveIndex(null);
      } else if (event.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length,
        );
      } else if (event.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length,
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, photos.length]);

  if (photos.length === 0) return null;

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <section aria-label="Galería en pista" className="space-y-4">
      <div className="space-y-1">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-text-primary">
          En pista
        </h2>
        <p className="text-sm text-text-secondary">
          Toca cualquier foto para verla en grande.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
        {photos.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            className="group rounded-2xl bg-bg-surface border border-border-line overflow-hidden text-left hover:border-border-strong transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-track-blue"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-bg-subtle">
              <Image
                src={photo.publicPath}
                alt={photo.alt}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                style={{ objectPosition: photo.focalPoint }}
                className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            </div>
            {photo.caption ? (
              <div className="px-3.5 py-2.5">
                <p className="text-xs font-medium text-text-secondary line-clamp-2">
                  {photo.caption}
                </p>
              </div>
            ) : null}
          </button>
        ))}
      </div>

      {/* Lightbox minimalista */}
      {activePhoto !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.alt}
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-[60] bg-text-primary/85 backdrop-blur-sm p-4 sm:p-8 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl rounded-2xl bg-bg-surface border border-border-line overflow-hidden shadow-xl"
          >
            <div className="relative aspect-[16/11] w-full bg-bg-base">
              <Image
                src={activePhoto.publicPath}
                alt={activePhoto.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 900px"
                className="object-contain"
              />
            </div>

            <div className="px-5 py-3.5 border-t border-border-line flex flex-wrap items-center justify-between gap-3 bg-bg-surface">
              <p className="text-xs sm:text-sm font-medium text-text-primary">
                {activePhoto.caption || activePhoto.alt}
              </p>

              <div className="flex items-center gap-2">
                {photos.length > 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((prev) =>
                          prev === null
                            ? 0
                            : (prev - 1 + photos.length) % photos.length,
                        )
                      }
                      className="rounded-full bg-bg-base border border-border-line px-3 py-1.5 text-xs font-medium text-text-primary hover:border-border-strong"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((prev) =>
                          prev === null ? 0 : (prev + 1) % photos.length,
                        )
                      }
                      className="rounded-full bg-bg-base border border-border-line px-3 py-1.5 text-xs font-medium text-text-primary hover:border-border-strong"
                    >
                      →
                    </button>
                  </>
                ) : null}

                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  className="rounded-full bg-text-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
