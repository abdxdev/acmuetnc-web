"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Camera,
  ChevronLeft,
  ChevronRight,
  Expand,
  X,
} from "lucide-react";
import {
  EVENT_GALLERIES,
  TOTAL_GALLERY_PHOTOS,
  type EventGallery,
} from "@/data/gallery";
import { CopyLinkButton } from "./copy-link-button";
import { OchiParallax } from "./ochi/parallax";
import { ProjectCard } from "./ochi/project-card";
import { OchiFilterPill } from "./ochi/rounded-button";

const MASONRY_ASPECTS = [
  "aspect-[3/4]",
  "aspect-[4/3]",
  "aspect-[4/5]",
  "aspect-[1/1]",
  "aspect-[2/3]",
  "aspect-[5/4]",
  "aspect-[5/6]",
  "aspect-[16/10]",
] as const;

/** Same photo the home hero uses, so /gallery opens on a familiar frame. */
const DEFAULT_HERO_IMAGE = "/gallery/Gamathon_33.webp";

function getMasonryAspect(src: string, idx: number): string {
  let hash = 2166136261 ^ idx;
  for (let i = 0; i < src.length; i++) {
    hash ^= src.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return MASONRY_ASPECTS[Math.abs(hash) % MASONRY_ASPECTS.length];
}

interface LightboxState {
  event: EventGallery;
  index: number;
}

export function GallerySection() {
  const [selectedEventId, setSelectedEventId] = useState<string>("all");
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const selectedEvent =
    selectedEventId === "all"
      ? null
      : EVENT_GALLERIES.find((e) => e.id === selectedEventId) ?? null;

  const heroImage = selectedEvent?.coverImage ?? DEFAULT_HERO_IMAGE;
  const visiblePhotoCount = selectedEvent
    ? selectedEvent.images.length
    : TOTAL_GALLERY_PHOTOS;

  const openFolder = (eventId: string) => {
    setSelectedEventId(eventId);
    setLightbox(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Keyboard navigation when Lightbox is open
  useEffect(() => {
    if (!lightbox) return;
    const total = lightbox.event.images.length;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightbox(null);
      } else if (e.key === "ArrowRight") {
        setLightbox((prev) =>
          prev ? { ...prev, index: (prev.index + 1) % total } : null
        );
      } else if (e.key === "ArrowLeft") {
        setLightbox((prev) =>
          prev ? { ...prev, index: (prev.index - 1 + total) % total } : null
        );
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightbox]);

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="bg-[#111111] pt-28 md:pt-36 pb-20 sm:pb-28 overflow-x-clip"
    >
      <div className="ochi-px">
        {/* Ochi header: monumental heading with inline photo + utility pills */}
        <div className="border-b border-[rgba(241,241,241,0.22)] pb-10">
          <OchiParallax
            from="0%"
            to="16%"
            offset={["start start", "end start"]}
            className="overflow-hidden"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <h1 id="gallery-heading" className="ochi-heading text-[#F1F1F1]">
                  <span className="flex items-center gap-2 sm:gap-3.5 flex-wrap">
                    <motion.span
                      key={heroImage}
                      initial={
                        prefersReducedMotion ? { width: "auto" } : { width: 0 }
                      }
                      animate={{ width: "auto" }}
                      transition={{
                        ease: [0.86, 0, 0.07, 0.995],
                        duration: 1,
                        delay: 0.2,
                      }}
                      className="inline-flex overflow-hidden shrink-0 rounded-[8px] sm:rounded-[10px]"
                    >
                      <Image
                        src={heroImage}
                        alt={
                          selectedEvent
                            ? `${selectedEvent.name} cover photograph`
                            : "ACM UET NC Gamathon winners on stage"
                        }
                        width={180}
                        height={112}
                        loading="eager"
                        className="w-[74px] h-[46px] sm:w-[106px] sm:h-[66px] md:w-[132px] md:h-[82px] lg:w-[154px] lg:h-[94px] object-cover"
                      />
                    </motion.span>
                    <span>{selectedEvent ? selectedEvent.name : "events"}</span>
                  </span>
                  <span className="block">gallery</span>
                </h1>
                <p className="mt-5 max-w-xl ochi-paragraph text-[#A3A3A3]">
                  {selectedEvent
                    ? `${selectedEvent.images.length} official photographs from ${selectedEvent.name}. Select any frame for full screen.`
                    : `Official event-wise photo archive of ACM Student Chapter — UET New Campus (${TOTAL_GALLERY_PHOTOS} photographs across ${EVENT_GALLERIES.length} folders).`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <CopyLinkButton path="/gallery" label="Copy Gallery Link" />
                <span className="inline-flex h-10 items-center gap-2 rounded-full border border-[rgba(241,241,241,0.3)] bg-[#181818] px-4 text-xs font-bold text-[#F1F1F1]">
                  <Camera
                    className="h-3.5 w-3.5 text-[#FF6B1A]"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="font-mono tabular-data">
                      {visiblePhotoCount}
                    </span>{" "}
                    photos
                  </span>
                </span>
              </div>
            </div>
          </OchiParallax>

          <div
            role="tablist"
            aria-label="Filter gallery by event folder"
            className="mt-8 -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <div className="shrink-0">
              <OchiFilterPill
                role="tab"
                label={`All Folders (${EVENT_GALLERIES.length})`}
                active={selectedEventId === "all"}
                onClick={() => {
                  setSelectedEventId("all");
                  setLightbox(null);
                }}
              />
            </div>
            {EVENT_GALLERIES.map((event) => (
              <div key={event.id} className="shrink-0">
                <OchiFilterPill
                  role="tab"
                  label={`${event.name} (${event.images.length})`}
                  active={selectedEventId === event.id}
                  onClick={() => {
                    setSelectedEventId(event.id);
                    setLightbox(null);
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Main View: Featured-Events Style 2-Column ProjectCard Folder Grid */}
        {!selectedEvent ? (
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-14">
            {EVENT_GALLERIES.map((event, idx) => (
              <ProjectCard
                key={event.id}
                item={{
                  id: event.id,
                  title: event.name.toUpperCase(),
                  label: `${event.name.toUpperCase()} · ${event.images.length} PHOTOS`,
                  onClick: () => openFolder(event.id),
                  image: event.coverImage,
                  alt: `${event.name} official photo folder`,
                  align: idx % 2 === 0 ? "left" : "right",
                  tags: [
                    {
                      title: `${event.images.length} photos`,
                      onClick: () => openFolder(event.id),
                    },
                    {
                      title: "open folder",
                      onClick: () => openFolder(event.id),
                    },
                  ],
                }}
              />
            ))}
          </div>
        ) : (
          /* Folder Inside View: Varied-Height Masonry Grid */
          <div className="mt-10">
            <button
              type="button"
              onClick={() => setSelectedEventId("all")}
              className="mb-8 inline-flex items-center gap-2 font-neue text-xs uppercase tracking-wider text-[#A3A3A3] hover:text-[#FF6B1A] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All Folders</span>
            </button>

            <div className="columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4">
              {selectedEvent.images.map((src, idx) => {
                const aspectClass = getMasonryAspect(src, idx);
                return (
                  <div
                    key={src}
                    className="mb-3 sm:mb-4 break-inside-avoid"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({ event: selectedEvent, index: idx })
                      }
                      aria-label={`Open ${selectedEvent.name} photo ${idx + 1} of ${selectedEvent.images.length}`}
                      className="group block w-full cursor-pointer text-left"
                    >
                      <div
                        className={`relative w-full overflow-hidden rounded-[12px] border border-[rgba(241,241,241,0.14)] bg-[#181818] ${aspectClass}`}
                      >
                        <Image
                          src={src}
                          alt={`${selectedEvent.name} — photo ${idx + 1}`}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 24vw"
                          className="object-cover object-[50%_22%] transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-[1.06]"
                        />
                        <span className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#111111]/70 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 backdrop-blur-sm">
                          <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <p className="mt-14 flex items-center gap-2 border-t border-[rgba(241,241,241,0.16)] pt-6 text-xs font-medium text-[#787878]">
          <Camera className="h-3.5 w-3.5 text-[#FF6B1A]" aria-hidden="true" />
          <span>
            Official ACM UET New Campus archive — {TOTAL_GALLERY_PHOTOS}{" "}
            photographs across {EVENT_GALLERIES.length} event folders.
          </span>
        </p>
      </div>

      {/* Full-Screen Keyboard-Navigable Lightbox */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${lightbox.event.name} photo ${lightbox.index + 1}`}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-8 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl overflow-hidden rounded-[20px] border border-white/15 bg-[#111111] text-white"
          >
            <div className="flex items-center justify-between border-b border-white/15 px-5 py-3.5">
              <div className="flex items-center gap-3 text-xs">
                <span className="rounded-full bg-[#FF6B1A]/20 px-3 py-0.5 font-semibold text-[#FF6B1A]">
                  {lightbox.event.name}
                </span>
                <span className="font-mono text-white/60 tabular-data">
                  {lightbox.index + 1} / {lightbox.event.images.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close gallery lightbox"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative aspect-[16/10] w-full bg-black">
              <Image
                src={lightbox.event.images[lightbox.index]}
                alt={`${lightbox.event.name} — photo ${lightbox.index + 1}`}
                fill
                sizes="100vw"
                className="object-contain"
              />

              {lightbox.event.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((prev) =>
                        prev
                          ? {
                            ...prev,
                            index:
                              (prev.index - 1 + prev.event.images.length) %
                              prev.event.images.length,
                          }
                          : null
                      )
                    }
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/75 text-white border border-white/20 hover:bg-[#FF6B1A] hover:text-[#111111] cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((prev) =>
                        prev
                          ? {
                            ...prev,
                            index:
                              (prev.index + 1) % prev.event.images.length,
                          }
                          : null
                      )
                    }
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/75 text-white border border-white/20 hover:bg-[#FF6B1A] hover:text-[#111111] cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
