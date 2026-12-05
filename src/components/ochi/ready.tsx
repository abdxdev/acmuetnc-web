"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { TextMask } from "./animations";
import { Eyes } from "./eyes";
import { RoundButton } from "./rounded-button";

type ReadyCta = {
  href: string;
  title: string;
  variant?: "dark" | "outline-dark";
};

export function OchiReady({
  phrases = ["Ready", "to start", "building?"],
  primaryCta = { href: "/join", title: "join acm society", variant: "dark" },
  secondaryCta = {
    href: "/events",
    title: "register for events",
    variant: "outline-dark",
  },
}: {
  phrases?: string[];
  primaryCta?: ReadyCta;
  secondaryCta?: ReadyCta;
} = {}) {
  const container = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start end", "end start"],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], [60, -140]);

  return (
    <section
      ref={container}
      className="w-full relative z-30 min-h-[82vh] md:min-h-screen bg-[#FF6B1A] text-[#111111] ochi-py rounded-t-[20px] -mt-5 overflow-hidden flex flex-col items-center justify-center"
    >
      <div className="relative z-10 w-full ochi-px flex flex-col items-center justify-center gap-10">
        <h2 className="text-[76px] leading-[62px] sm:text-[124px] sm:leading-[98px] md:text-[170px] md:leading-[132px] lg:text-[215px] lg:leading-[168px] xl:text-[255px] xl:leading-[196px] tracking-[-0.025em] text-center font-bold font-founders text-[#111111] uppercase pointer-events-none">
          <TextMask phrases={phrases} />
        </h2>

        <div className="flex flex-col items-center gap-3 relative z-20">
          <RoundButton
            href={primaryCta.href}
            title={primaryCta.title}
            variant={primaryCta.variant ?? "dark"}
          />
          <p className="text-base font-neue font-medium text-[#111111]">OR</p>
          <RoundButton
            href={secondaryCta.href}
            title={secondaryCta.title}
            variant={secondaryCta.variant ?? "outline-dark"}
          />
        </div>
      </div>

      <motion.div
        aria-hidden="true"
        style={{ y: parallaxY }}
        className="w-full absolute top-1/2 -translate-y-1/2 pointer-events-none z-10 opacity-90"
      >
        <Eyes sizeClass="w-[100px] h-[100px] sm:w-[140px] sm:h-[140px] lg:w-[175px] lg:h-[175px]" />
      </motion.div>
    </section>
  );
}
