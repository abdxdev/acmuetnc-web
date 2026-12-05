"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useOchiParallax } from "./parallax";

export function OchiHomeHero() {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  // Matches ochi-website-clone Hero `data-scroll-speed="-.3"` so OchiMarquee glides over it
  const { y: heroY } = useOchiParallax(heroRef, ["0%", "30%"], [
    "start start",
    "end start",
  ]);

  return (
    <section
      ref={heroRef}
      className="relative z-0 w-full min-h-screen bg-[#111111] text-[#F1F1F1] flex flex-col justify-between pt-20 md:pt-24 overflow-hidden"
    >
      <motion.div
        style={{ y: heroY }}
        className="flex-1 flex flex-col justify-between pt-8 md:pt-12 will-change-transform"
      >
        {/* Monumental 3-line Headline + Right-Edge Vertical Stamp */}
        <div className="w-full flex justify-between items-start gap-6 pl-5 md:pl-8 lg:pl-12">
          <div>
            <h1 className="ochi-heading text-[#F1F1F1]">
              <span className="block">we build</span>
              <span className="flex items-center gap-2 sm:gap-3.5 my-0.5 sm:my-1">
                <motion.span
                  initial={
                    prefersReducedMotion ? { width: "auto" } : { width: 0 }
                  }
                  animate={{ width: "auto" }}
                  transition={{
                    ease: [0.86, 0, 0.07, 0.995],
                    duration: 1,
                    delay: 0.35,
                  }}
                  className="inline-flex overflow-hidden shrink-0 rounded-[8px] sm:rounded-[10px] mt-1 sm:mt-2"
                >
                  <Image
                    src="/gallery/Gamathon_20.webp"
                    alt="ACM UET-NC Gamathon official winners stage"
                    width={180}
                    height={112}
                    priority
                    className="w-[74px] h-[44px] sm:w-[106px] sm:h-[64px] md:w-[132px] md:h-[78px] lg:w-[154px] lg:h-[94px] object-cover"
                  />
                </motion.span>
                <span>eye-opening</span>
              </span>
              <span className="block">tech events</span>
            </h1>
          </div>

          {/* Right-Edge Vertical Flag Stamp */}
          <Link
            href="/gamathon"
            aria-label="Enter Gamathon 4.0 Arena"
            className="hidden md:flex shrink-0 flex-col items-center justify-between w-[48px] bg-[#FF6B1A] text-[#111111] py-4 px-2 gap-6 hover:bg-[#ff7f38] transition-colors"
          >
            <span className="font-founders uppercase font-bold text-lg tracking-wider leading-none">
              ACM
            </span>
            <span
              className="font-neue font-semibold text-xs uppercase tracking-widest whitespace-nowrap"
              style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
            >
              Gamathon 4.0
            </span>
          </Link>
        </div>

        {/* Bottom Hairline Strip + Pill CTA + Scroll Cue */}
        <div className="w-full border-t border-[rgba(241,241,241,0.22)] pt-5 pb-8 mt-14 md:mt-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between ochi-px gap-5">
            <div className="md:w-1/2">
              <p className="ochi-paragraph font-neue text-[#F1F1F1]">
                For UET New Campus &amp; inter-university builders
              </p>
            </div>

            <div className="md:w-1/2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="ochi-paragraph font-neue text-[#F1F1F1]">
                From Gamathon 4.0 to Spring Hackathon
              </p>

              <Link
                href="/events"
                className="flex items-center gap-1.5 group w-fit"
              >
                <span className="rounded-full border border-[rgba(241,241,241,0.55)] group-hover:bg-[#FF6B1A] group-hover:border-[#FF6B1A] py-1.5 px-4 text-sm font-neue uppercase text-[#F1F1F1] group-hover:text-[#111111] transition-colors duration-300 ease-[cubic-bezier(0.215,0.61,0.355,1)]">
                  explore events
                </span>
                <span
                  aria-hidden="true"
                  className="hidden sm:flex w-[34px] h-[34px] items-center justify-center border border-[rgba(241,241,241,0.55)] rounded-full text-[#F1F1F1] group-hover:bg-[#FF6B1A] group-hover:border-[#FF6B1A] group-hover:text-[#111111] transition-colors duration-300 ease-[cubic-bezier(0.215,0.61,0.355,1)]"
                >
                  <ArrowUpRight size={20} strokeWidth={1.5} />
                </span>
              </Link>
            </div>
          </div>

          <div className="hidden md:flex w-full items-center overflow-hidden justify-center mt-5 h-7">
            <motion.p
              initial={
                prefersReducedMotion
                  ? { opacity: 0.5 }
                  : { y: "-100%", opacity: 0 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 0.5 }
                  : { y: "100%", opacity: 0.5 }
              }
              transition={
                prefersReducedMotion
                  ? undefined
                  : {
                      duration: 1.8,
                      repeat: Infinity,
                      ease: [0.3, 0.86, 0.36, 0.95],
                    }
              }
              className="ochi-small font-neue text-[#F1F1F1]"
            >
              scroll down
            </motion.p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
