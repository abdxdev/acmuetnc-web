"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type UseScrollOptions,
} from "framer-motion";

export function useOchiParallax<T extends number | string>(
  target: React.RefObject<HTMLElement | null>,
  outputRange: [T, T],
  offset: UseScrollOptions["offset"] = ["start end", "end start"]
) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target, offset });
  const y = useTransform(scrollYProgress, [0, 1], outputRange);

  return {
    y: prefersReducedMotion ? 0 : y,
    scrollYProgress,
    prefersReducedMotion,
  };
}

/**
 * Reusable parallax wrapper mirroring ochi-website-clone's `data-scroll-speed`
 * attributes. Keeps the scroll-measurement ref on a stationary outer container
 * while translating an inner motion wrapper so scroll bounds never jitter.
 */
export function OchiParallax({
  children,
  from = "0%",
  to = "20%",
  offset = ["start start", "end start"],
  className = "",
  innerClassName = "",
}: {
  children: ReactNode;
  from?: number | string;
  to?: number | string;
  offset?: UseScrollOptions["offset"];
  className?: string;
  innerClassName?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { y } = useOchiParallax(containerRef, [from, to], offset);

  return (
    <div ref={containerRef} className={className}>
      <motion.div
        style={{ y }}
        className={`will-change-transform ${innerClassName}`}
      >
        {children}
      </motion.div>
    </div>
  );
}
