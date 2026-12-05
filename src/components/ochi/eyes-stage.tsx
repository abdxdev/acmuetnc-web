"use client";

import gsap from "gsap";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { EVENT_GALLERIES } from "@/data/gallery";
import { Eyes } from "./eyes";

type SlideDirection = "left" | "right" | "up" | "down";

interface PoolPhoto {
  src: string;
  eventName: string;
}

interface TileState {
  src: string;
  eventName: string;
  direction: SlideDirection;
  tick: number;
}

const SLIDE_DIRECTIONS: SlideDirection[] = ["left", "right", "up", "down"];

// Dramatic expo ease-in-out curve for individual tile slides
const DRAMATIC_TILE_EASE: [number, number, number, number] = [0.87, 0, 0.13, 1];

// 12-tile mosaic (4x3 desktop, 3x4 mobile) for a broader zoomed-out view
const TILE_COUNT = 12;

const INITIAL_TILES: TileState[] = EVENT_GALLERIES.slice(0, TILE_COUNT).map(
  (event, idx) => ({
    src: event.coverImage,
    eventName: event.name,
    direction: SLIDE_DIRECTIONS[idx % SLIDE_DIRECTIONS.length],
    tick: 0,
  })
);

function getSlideOffset(direction: SlideDirection, entering: boolean) {
  const sign = entering ? 1 : -1;
  switch (direction) {
    case "left":
      return { x: `${sign * 100}%`, y: "0%" };
    case "right":
      return { x: `${-sign * 100}%`, y: "0%" };
    case "up":
      return { x: "0%", y: `${sign * 100}%` };
    case "down":
      return { x: "0%", y: `${-sign * 100}%` };
  }
}

export function OchiEyesStage() {
  const prefersReducedMotion = useReducedMotion();
  const [isPlaying, setIsPlaying] = useState(true);
  const [tiles, setTiles] = useState<TileState[]>(INITIAL_TILES);

  const container = useRef<HTMLElement>(null);
  const zoomFrameRef = useRef<HTMLDivElement>(null);
  const zoomTlRef = useRef<gsap.core.Timeline | null>(null);
  const lastSlotRef = useRef<number>(-1);

  const photoPool = useMemo<PoolPhoto[]>(() => {
    return EVENT_GALLERIES.flatMap((event) =>
      event.images.map((src) => ({ src, eventName: event.name }))
    );
  }, []);

  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start end", "end start"],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], [18, -36]);

  // Overall whole-frame zoom:
  // - Zoom OUT: constant (linear / "none") over 10s, subtle zoom range (1.16 -> 1.0)
  // - Zoom IN: most dramatic ease-in-out ("expo.inOut") over 5s (1.0 -> 1.16)
  useEffect(() => {
    if (prefersReducedMotion || !zoomFrameRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ repeat: -1 });
      tl.fromTo(
        zoomFrameRef.current,
        { scale: 1.16 },
        { scale: 1.0, duration: 10, ease: "none" }
      ).to(zoomFrameRef.current, {
        scale: 1.16,
        duration: 5,
        ease: "expo.inOut",
      });
      zoomTlRef.current = tl;
    });

    return () => {
      zoomTlRef.current?.kill();
      zoomTlRef.current = null;
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  // Pause / resume whole-frame zoom cleanly in place
  useEffect(() => {
    const tl = zoomTlRef.current;
    if (!tl) return;
    if (isPlaying) {
      tl.play();
    } else {
      tl.pause();
    }
  }, [isPlaying]);

  // Randomly slide individual tiles with dramatic ease-in-out
  useEffect(() => {
    if (!isPlaying || prefersReducedMotion || photoPool.length === 0) return;

    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const scheduleNext = () => {
      const delay = 900 + Math.floor(Math.random() * 850);
      timeoutId = setTimeout(() => {
        if (cancelled) return;

        setTiles((prev) => {
          let slot = Math.floor(Math.random() * prev.length);
          if (slot === lastSlotRef.current) {
            slot =
              (slot + 1 + Math.floor(Math.random() * (prev.length - 1))) %
              prev.length;
          }
          lastSlotRef.current = slot;

          const visibleSrcs = new Set(prev.map((t) => t.src));
          let candidate = photoPool[Math.floor(Math.random() * photoPool.length)];
          for (let tries = 0; tries < 14; tries++) {
            if (!visibleSrcs.has(candidate.src)) break;
            candidate = photoPool[Math.floor(Math.random() * photoPool.length)];
          }

          const direction =
            SLIDE_DIRECTIONS[
              Math.floor(Math.random() * SLIDE_DIRECTIONS.length)
            ];

          const next = [...prev];
          next[slot] = {
            src: candidate.src,
            eventName: candidate.eventName,
            direction,
            tick: prev[slot].tick + 1,
          };
          return next;
        });

        scheduleNext();
      }, delay);
    };

    scheduleNext();

    return () => {
      cancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isPlaying, prefersReducedMotion, photoPool]);

  return (
    <section
      ref={container}
      aria-label="Interactive ACM UET-NC multi-image auto-playing showcase carousel"
      className="w-full py-10 bg-[#111111]"
    >
      <div
        role="button"
        tabIndex={0}
        aria-pressed={isPlaying}
        aria-label={
          isPlaying ? "Pause chapter showcase reel" : "Play chapter showcase reel"
        }
        onClick={() => setIsPlaying((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsPlaying((prev) => !prev);
          }
        }}
        className="group relative w-full h-[64vh] sm:h-[74vh] lg:h-[86vh] rounded-none overflow-hidden cursor-pointer bg-[#0B0D14] border-y border-white/15"
      >
        {/* Zoomed-Out Multi-Image Wall (Non-rounded, zero labels/captions) */}
        <div
          ref={zoomFrameRef}
          className={`absolute inset-0 p-1.5 sm:p-2 will-change-transform origin-center transition-[filter,opacity] duration-700 ${
            isPlaying
              ? "opacity-95"
              : "opacity-40 brightness-75 saturate-75"
          }`}
        >
          <div className="grid h-full w-full grid-cols-3 sm:grid-cols-4 grid-rows-4 sm:grid-rows-3 gap-1.5 sm:gap-2">
            {tiles.map((tile, idx) => {
              const enterFrom = getSlideOffset(tile.direction, true);
              const exitTo = getSlideOffset(tile.direction, false);

              return (
                <div
                  key={idx}
                  className="relative h-full w-full overflow-hidden rounded-none bg-[#161822]"
                >
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.div
                      key={`${tile.src}-${tile.tick}`}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { x: enterFrom.x, y: enterFrom.y, scale: 1.06 }
                      }
                      animate={{ x: "0%", y: "0%", scale: 1 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { x: exitTo.x, y: exitTo.y, scale: 0.96 }
                      }
                      transition={{
                        duration: 0.95,
                        ease: DRAMATIC_TILE_EASE,
                      }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={tile.src}
                        alt={tile.eventName}
                        fill
                        sizes="(max-width: 640px) 34vw, 25vw"
                        className="object-cover object-[50%_22%]"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* Subtle Indigo Tint Overlay When Paused */}
        {!isPlaying && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-logo-ground/65 mix-blend-multiply pointer-events-none"
          />
        )}

        {/* Centered Cursor-Tracking Eyes (PAUSE / PLAY) */}
        <motion.div
          style={{ y: parallaxY }}
          className={`w-full absolute top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none z-10 transition-opacity duration-300 ${
            isPlaying ? "opacity-85 group-hover:opacity-100" : "opacity-100"
          }`}
        >
          <Eyes
            sizeClass={
              isPlaying
                ? "w-[88px] h-[88px] sm:w-[116px] sm:h-[116px] lg:w-[144px] lg:h-[144px]"
                : "w-[130px] h-[130px] sm:w-[175px] sm:h-[175px] lg:w-[215px] lg:h-[215px]"
            }
            centerLabel={isPlaying ? "PAUSE" : "PLAY"}
          />
        </motion.div>
      </div>
    </section>
  );
}
