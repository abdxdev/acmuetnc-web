"use client";

import gsap from "gsap";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { EVENT_GALLERIES } from "@/data/gallery";
import { Eyes } from "./eyes";
import { useOchiParallax } from "./parallax";

interface PoolPhoto {
  src: string;
  eventName: string;
}

interface TileState {
  src: string;
  eventName: string;
  tick: number;
}

// Dramatic expo ease-in-out curve for individual tile slides
const DRAMATIC_TILE_EASE: [number, number, number, number] = [0.87, 0, 0.13, 1];

// 3x3 mosaic for a zoomed-out video wall
const TILE_COUNT = 9;

// All tiles advance left-to-right at random times and finish within 2 seconds
const WAVE_DURATION_MS = 1500;
const TILE_SLIDE_DURATION_S = 0.85;
const TILE_SLIDE_DURATION_MS = TILE_SLIDE_DURATION_S * 1000;
const MAX_STAGGER_MS = WAVE_DURATION_MS - TILE_SLIDE_DURATION_MS; // 1150ms
const FIRST_WAVE_DELAY_MS = 1400;
const PAUSE_BETWEEN_WAVES_MS = 2200;

const INITIAL_TILES: TileState[] = EVENT_GALLERIES.slice(0, TILE_COUNT).map(
  (event) => ({
    src: event.coverImage,
    eventName: event.name,
    tick: 0,
  })
);

function generateRandomWaveDelays(count: number): number[] {
  const step = MAX_STAGGER_MS / count;
  const delays = Array.from({ length: count }, (_, i) =>
    Math.min(MAX_STAGGER_MS, Math.round(i * step + Math.random() * step))
  );

  // Fisher-Yates shuffle so every tile gets a random time within the window
  for (let i = delays.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [delays[i], delays[j]] = [delays[j], delays[i]];
  }

  return delays;
}



export function OchiEyesStage() {
  const prefersReducedMotion = useReducedMotion();
  const [isPlaying, setIsPlaying] = useState(true);
  const [tiles, setTiles] = useState<TileState[]>(INITIAL_TILES);
  const tilesRef = useRef<TileState[]>(INITIAL_TILES);

  const container = useRef<HTMLElement>(null);
  const zoomFrameRef = useRef<HTMLDivElement>(null);
  const zoomTlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    tilesRef.current = tiles;
  }, [tiles]);

  const photoPool = useMemo<PoolPhoto[]>(() => {
    return EVENT_GALLERIES.flatMap((event) =>
      event.images.map((src) => ({ src, eventName: event.name }))
    );
  }, []);

  // Matches ochi-website-clone PlayVideo.tsx double parallax:
  // 1) Deep recessed stage lag (data-scroll-speed="-.8" inside overflow-hidden)
  // 2) Counter-scrolling Eyes overlay (400px upward travel across scroll)
  const { y: stageParallaxY } = useOchiParallax(container, ["-15%", "15%"]);
  const { y: eyesParallaxY } = useOchiParallax(container, [180, -220]);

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

  // Auto-advance all tiles left-to-right at random staggered times so that
  // every tile moves independently yet all finish within 2 seconds.
  useEffect(() => {
    if (!isPlaying || prefersReducedMotion || photoPool.length === 0) return;

    let cancelled = false;
    let waveTimer: ReturnType<typeof setTimeout> | null = null;
    const tileTimers: ReturnType<typeof setTimeout>[] = [];

    const clearTileTimers = () => {
      while (tileTimers.length > 0) {
        const id = tileTimers.pop();
        if (id) clearTimeout(id);
      }
    };

    const runWave = () => {
      if (cancelled) return;
      clearTileTimers();

      const currentTiles = tilesRef.current;
      const used = new Set<string>();
      const nextBatch: PoolPhoto[] = currentTiles.map((tile) => {
        let candidate = photoPool[Math.floor(Math.random() * photoPool.length)];
        for (let tries = 0; tries < 20; tries++) {
          if (!used.has(candidate.src) && candidate.src !== tile.src) break;
          candidate = photoPool[Math.floor(Math.random() * photoPool.length)];
        }
        used.add(candidate.src);
        return candidate;
      });

      const delays = generateRandomWaveDelays(currentTiles.length);

      nextBatch.forEach((candidate, slotIdx) => {
        const timerId = setTimeout(() => {
          if (cancelled) return;
          setTiles((prev) => {
            if (!prev[slotIdx]) return prev;
            const updated = [...prev];
            updated[slotIdx] = {
              src: candidate.src,
              eventName: candidate.eventName,
              tick: prev[slotIdx].tick + 1,
            };
            return updated;
          });
        }, delays[slotIdx]);

        tileTimers.push(timerId);
      });

      waveTimer = setTimeout(runWave, WAVE_DURATION_MS + PAUSE_BETWEEN_WAVES_MS);
    };

    waveTimer = setTimeout(runWave, FIRST_WAVE_DELAY_MS);

    return () => {
      cancelled = true;
      if (waveTimer) clearTimeout(waveTimer);
      clearTileTimers();
    };
  }, [isPlaying, prefersReducedMotion, photoPool]);

  return (
    <section
      ref={container}
      aria-label="Interactive ACM UET-NC multi-image auto-playing showcase carousel"
      className="relative z-10 w-full bg-[#E5E5E5] overflow-hidden"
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
        className="group relative w-full aspect-[16/10] sm:aspect-auto sm:h-[78vh] lg:h-[88vh] rounded-none overflow-hidden cursor-pointer bg-[#E5E5E5]"
      >
        {/* Recessed Parallax Stage Wrapper (matches Ochi PlayVideo data-scroll-speed="-.8") */}
        <motion.div
          style={{ y: stageParallaxY }}
          className="absolute inset-x-0 -top-[22%] h-[144%] will-change-transform"
        >
          {/* Zoomed-Out 3x3 16:9 Video-Ratio Wall on Light Gray Ground */}
          <div
            ref={zoomFrameRef}
            className={`absolute inset-0 flex items-center justify-center p-3 sm:p-4 lg:p-6 will-change-transform origin-center transition-[filter,opacity] duration-700 ${
              isPlaying
                ? "opacity-100"
                : "opacity-55 brightness-90 saturate-50"
            }`}
          >
            <div className="grid w-full grid-cols-3 grid-rows-3 gap-2 sm:gap-3 lg:gap-4">
              {tiles.map((tile, idx) => (
                <div
                  key={idx}
                  className="relative aspect-video w-full overflow-hidden rounded-none bg-[#D4D4D8]"
                >
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.div
                      key={`${tile.src}-${tile.tick}`}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { x: "-100%", scale: 1.06 }
                      }
                      animate={{ x: "0%", scale: 1 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { x: "100%", scale: 0.96 }
                      }
                      transition={{
                        duration: TILE_SLIDE_DURATION_S,
                        ease: DRAMATIC_TILE_EASE,
                      }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={tile.src}
                        alt={tile.eventName}
                        fill
                        sizes="(max-width: 1024px) 50vw, 33vw"
                        className="object-cover object-[50%_22%]"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Subtle Light Gray Veil When Paused */}
        {!isPlaying && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#E5E5E5]/30 pointer-events-none"
          />
        )}

        {/* Centered Counter-Scrolling Cursor-Tracking Eyes (PAUSE / PLAY) */}
        <motion.div
          style={{ y: eyesParallaxY }}
          className={`w-full absolute top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none z-10 will-change-transform transition-opacity duration-300 ${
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
