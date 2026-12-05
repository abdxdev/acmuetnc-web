"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { CHAPTER_CONTACT_EMAIL } from "@/data/contact";
import { hierarchyData } from "@/data/hierarchy";
import { LinkHover, TextMask } from "./animations";
import { Eyes } from "./eyes";

const CAMPUS_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=UET+Lahore+New+Campus+Kala+Shah+Kaku";

export function OchiContactSocials({
  phrases = ["Still", "curious?", "Say hi."],
  primaryCta = { href: "/join", label: "Join ACM Society" },
  secondaryCta = { href: "/logo", label: "Download Official Logo Kit" },
}: {
  phrases?: string[];
  primaryCta?: { href: string; label: string };
  secondaryCta?: { href: string; label: string };
} = {}) {
  const container = useRef<HTMLElement>(null);
  const phrase = phrases;

  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start end", "end start"],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], [60, -140]);

  return (
    <section
      ref={container}
      className="w-full min-h-[82vh] md:min-h-screen bg-[#FF6B1A] text-[#111111] ochi-py rounded-t-[20px] relative z-20 overflow-hidden flex flex-col justify-between gap-12"
    >
      <div className="relative z-10 w-full ochi-px pt-6">
        <h2 className="text-[74px] leading-[60px] sm:text-[120px] sm:leading-[94px] md:text-[165px] md:leading-[128px] lg:text-[210px] lg:leading-[162px] xl:text-[250px] xl:leading-[192px] tracking-[-0.025em] text-center font-bold font-founders text-[#111111] uppercase pointer-events-none">
          <TextMask phrases={phrase} />
        </h2>
      </div>

      <motion.div
        aria-hidden="true"
        style={{ y: parallaxY }}
        className="w-full absolute top-1/2 -translate-y-1/2 pointer-events-none z-10"
      >
        <Eyes sizeClass="w-[100px] h-[100px] sm:w-[140px] sm:h-[140px] lg:w-[175px] lg:h-[175px]" />
      </motion.div>

      <div className="relative z-20 w-full border-t border-[#111111]/25 pt-8 ochi-px">
        <div className="flex flex-col md:flex-row justify-between gap-8">
          <div className="md:w-1/2">
            <h3 className="ochi-paragraph font-medium text-[#111111] font-neue">
              Find us on campus or online
            </h3>
          </div>

          <div className="md:w-1/2 flex flex-col sm:flex-row justify-between gap-8 items-start">
            <div>
              <p className="ochi-paragraph font-medium font-neue text-[#111111] pb-3">
                Visit
              </p>
              <div className="flex flex-col gap-1.5 text-[#111111]">
                <LinkHover
                  href={CAMPUS_MAPS_URL}
                  external
                  title="UET Lahore — New Campus (KSK), Sheikhupura"
                  className="whitespace-nowrap text-[13px] min-[380px]:text-sm sm:text-base"
                />
                <LinkHover href="/hierarchy" title="Meet the 24-member cabinet 2026–27" />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <a
                href={`mailto:${CHAPTER_CONTACT_EMAIL}`}
                className="flex items-center gap-1.5 group w-fit"
              >
                <span className="rounded-full border border-[#111111] group-hover:bg-[#111111] py-1.5 px-4 text-sm font-neue text-[#111111] group-hover:text-[#FF6B1A] transition-colors">
                  {CHAPTER_CONTACT_EMAIL}
                </span>
                <span
                  aria-hidden="true"
                  className="flex w-9 h-9 items-center justify-center rounded-full border border-[#111111] text-[#111111] group-hover:bg-[#111111] group-hover:text-[#FF6B1A] transition-colors"
                >
                  <ArrowUpRight size={18} strokeWidth={1.5} />
                </span>
              </a>

              <a
                href={hierarchyData.meta.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 group w-fit"
              >
                <span className="rounded-full border border-[#111111] group-hover:bg-[#111111] py-1.5 px-4 text-sm font-neue uppercase text-[#111111] group-hover:text-[#FF6B1A] transition-colors">
                  @acmuetnewcampus
                </span>
                <span
                  aria-hidden="true"
                  className="flex w-9 h-9 items-center justify-center rounded-full border border-[#111111] text-[#111111] group-hover:bg-[#111111] group-hover:text-[#FF6B1A] transition-colors"
                >
                  <ArrowUpRight size={18} strokeWidth={1.5} />
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-20 ochi-px flex flex-wrap gap-3 justify-center">
        <Link
          href={primaryCta.href}
          className="rounded-full bg-[#111111] text-[#FF6B1A] px-5 py-2 text-xs font-bold uppercase tracking-wider hover:opacity-90"
        >
          {primaryCta.label}
        </Link>
        <Link
          href={secondaryCta.href}
          className="rounded-full border border-[#111111] text-[#111111] px-5 py-2 text-xs font-bold uppercase tracking-wider hover:bg-[#111111] hover:text-[#FF6B1A] transition-colors"
        >
          {secondaryCta.label}
        </Link>
      </div>
    </section>
  );
}
