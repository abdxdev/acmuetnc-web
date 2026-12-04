"use client";

import Link from "next/link";
import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "framer-motion";

export function TextHover({
  title1,
  title2,
}: {
  title1: string;
  title2: string;
}) {
  return (
    <span className="group inline-block overflow-hidden cursor-pointer">
      <span className="relative block">
        <span className="block translate-y-0 group-hover:-translate-y-full transition-transform ease-in-out duration-500">
          {title1}
        </span>
        <span
          aria-hidden="true"
          className="block absolute inset-0 translate-y-full group-hover:translate-y-0 transition-transform ease-in-out duration-500"
        >
          {title2}
        </span>
      </span>
    </span>
  );
}

export function LinkHover({
  href,
  title,
  className = "",
  external = false,
}: {
  href: string;
  title: string;
  className?: string;
  external?: boolean;
}) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`link-flash font-neue w-fit ${className}`}
      >
        {title}
      </a>
    );
  }

  return (
    <Link href={href} className={`link-flash font-neue w-fit ${className}`}>
      {title}
    </Link>
  );
}

const maskVariants = {
  initial: { y: "100%" },
  visible: (i: number) => ({
    y: "0%",
    transition: {
      duration: 0.75,
      ease: [0.33, 1, 0.68, 1] as const,
      delay: 0.06 * i,
    },
  }),
};

export function TextMask({
  phrases,
  className = "",
}: {
  phrases: string[];
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const prefersReducedMotion = useReducedMotion();

  return (
    <span ref={ref} className={`block ${className}`}>
      {phrases.map((phrase, index) => (
        <span key={`${phrase}-${index}`} className="block overflow-hidden">
          {prefersReducedMotion ? (
            <span className="block">{phrase}</span>
          ) : (
            <motion.span
              className="block"
              custom={index}
              variants={maskVariants}
              initial="initial"
              animate={inView ? "visible" : "initial"}
            >
              {phrase}
            </motion.span>
          )}
        </span>
      ))}
    </span>
  );
}

export function TextMarquee({
  children,
  baseVelocity = 0.7,
}: {
  children: React.ReactNode;
  baseVelocity?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 400,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 5], {
    clamp: false,
  });
  const x = useTransform(baseX, (v) => `${wrap(-20, -45, v)}%`);
  const directionFactor = useRef<number>(1);

  useAnimationFrame((_t, delta) => {
    if (prefersReducedMotion) return;
    let moveBy = directionFactor.current * baseVelocity * (delta / 1000);
    const vel = velocityFactor.get();
    if (vel < 0) {
      directionFactor.current = -1;
    } else if (vel > 0) {
      directionFactor.current = 1;
    }
    moveBy += directionFactor.current * moveBy * vel;
    baseX.set(baseX.get() + moveBy);
  });

  return (
    <div className="overflow-hidden flex whitespace-nowrap">
      <motion.div
        className="flex whitespace-nowrap items-center flex-nowrap will-change-transform"
        style={{ x }}
      >
        <span className="flex">{children}</span>
        <span className="flex">{children}</span>
        <span className="flex">{children}</span>
        <span className="flex">{children}</span>
      </motion.div>
    </div>
  );
}
