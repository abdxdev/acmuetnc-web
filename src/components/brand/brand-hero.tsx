"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Download } from "lucide-react";
import { AcmLogo } from "@/components/acm-logo";
import { A_WIDTH, ARTWORK, LogoArtwork } from "./logo-artwork";
import { BRAND_ARCHIVE_DOWNLOAD } from "@/data/brand";
import { LinkHover, TextMask } from "@/components/ochi/animations";
import { Eyes } from "@/components/ochi/eyes";
import { useOchiParallax } from "@/components/ochi/parallax";
import { OchiButton, RoundButton } from "@/components/ochi/rounded-button";

const INDEX_LINKS = [
  { title: "Construction", href: "#construction" },
  { title: "Mark Studio", href: "#studio" },
  { title: "Logo Assets (10)", href: "#assets" },
  { title: "Color System", href: "#colors" },
  { title: "Typography", href: "#typography" },
  { title: "Usage Rules", href: "#guidelines" },
];

export function BrandHero() {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const { y: heroY } = useOchiParallax(heroRef, ["0%", "30%"], [
    "start start",
    "end start",
  ]);

  return (
    <section
      ref={heroRef}
      className="relative z-0 w-full min-h-[92vh] md:min-h-screen bg-[#111111] text-[#F1F1F1] flex flex-col justify-between pt-20 md:pt-24 overflow-hidden"
    >
      <motion.div
        style={{ y: heroY }}
        className="flex-1 flex flex-col justify-between pt-8 md:pt-12 will-change-transform"
      >
        {/* Monumental 3-line Headline + Right-Edge Vertical Stamp */}
        <div className="w-full flex justify-between items-start gap-6 pl-5 md:pl-8 lg:pl-12">
          <div>
            <h1 className="ochi-heading text-[#F1F1F1]">
              <span className="block">official</span>
              <span className="flex items-center gap-2 sm:gap-3.5 my-0.5 sm:my-1">
                <motion.span
                  initial={
                    prefersReducedMotion ? { width: "auto" } : { width: 0 }
                  }
                  animate={{ width: "auto" }}
                  transition={{
                    ease: [0.86, 0, 0.07, 0.995],
                    duration: 1,
                    delay: 0.3,
                  }}
                  className="inline-flex overflow-hidden shrink-0 rounded-[8px] sm:rounded-[10px] mt-1 sm:mt-2 bg-logo-ground"
                >
                  <span className="flex shrink-0 items-center justify-center w-[74px] h-[44px] sm:w-[106px] sm:h-[64px] md:w-[132px] md:h-[78px] lg:w-[154px] lg:h-[94px]">
                    <AcmLogo className="h-[78%] w-auto" />
                  </span>
                </motion.span>
                <span>visual</span>
              </span>
              <span className="block">identity</span>
            </h1>
          </div>

          {/* Right-Edge Vertical Flag Stamp */}
          <a
            href={BRAND_ARCHIVE_DOWNLOAD.href}
            download={BRAND_ARCHIVE_DOWNLOAD.filename}
            aria-label="Download complete ACM UET-NC Brand Kit zip archive"
            className="hidden md:flex shrink-0 flex-col items-center justify-between w-[48px] bg-[#FF6B1A] text-[#111111] py-4 px-2 gap-6 hover:bg-[#ff7f38] transition-colors"
          >
            <span className="font-founders uppercase font-bold text-lg tracking-wider leading-none">
              ACM
            </span>
            <span
              className="font-neue font-semibold text-xs uppercase tracking-widest whitespace-nowrap"
              style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
            >
              Brand Kit 26–27
            </span>
          </a>
        </div>

        {/* Bottom Hairline Strip + Direct Download CTA + Scroll Cue */}
        <div className="w-full border-t border-[rgba(241,241,241,0.22)] pt-5 pb-8 mt-14 md:mt-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between ochi-px gap-5">
            <div className="md:w-1/2">
              <p className="ochi-paragraph font-neue text-[#F1F1F1]">
                ACM Student Chapter — UET New Campus · Term 2026–27
              </p>
            </div>

            <div className="md:w-1/2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="ochi-paragraph font-neue text-[#A3A3A3]">
                {BRAND_ARCHIVE_DOWNLOAD.fileCount} official files · Master SVG &amp; PNGs
              </p>

              <a
                href={BRAND_ARCHIVE_DOWNLOAD.href}
                download={BRAND_ARCHIVE_DOWNLOAD.filename}
                className="flex items-center gap-1.5 group w-fit"
              >
                <span className="rounded-full border border-[rgba(241,241,241,0.55)] group-hover:bg-[#FF6B1A] group-hover:border-[#FF6B1A] py-1.5 px-4 text-sm font-neue uppercase text-[#F1F1F1] group-hover:text-[#111111] transition-colors duration-300 ease-[cubic-bezier(0.215,0.61,0.355,1)]">
                  download kit (.zip)
                </span>
                <span
                  aria-hidden="true"
                  className="hidden sm:flex w-[34px] h-[34px] items-center justify-center border border-[rgba(241,241,241,0.55)] rounded-full text-[#F1F1F1] group-hover:bg-[#FF6B1A] group-hover:border-[#FF6B1A] group-hover:text-[#111111] transition-colors duration-300 ease-[cubic-bezier(0.215,0.61,0.355,1)]"
                >
                  <ArrowUpRight size={20} strokeWidth={1.5} />
                </span>
              </a>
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

export function BrandManifesto() {
  const [hovered, setHovered] = useState(false);

  return (
    <section className="w-full bg-[#FF6B1A] text-[#111111] ochi-py rounded-t-[20px] z-20 relative -mt-5">
      <div className="ochi-px max-w-[1340px]">
        <h2 className="ochi-subheading font-medium font-neue text-[#111111]">
          Our 2026–27 identity anchors around a three-stroke open prism chevron
          sweeping from{" "}
          <a href="#colors" className="link-flash text-[#111111]">
            Signal Orange
          </a>{" "}
          through{" "}
          <a href="#colors" className="link-flash text-[#111111]">
            Spectral Violet
          </a>{" "}
          to{" "}
          <a href="#colors" className="link-flash text-[#111111]">
            Chapter Cobalt
          </a>{" "}
          — built to stay unmistakable on stage LEDs, print merch, and digital
          credentials.
        </h2>
      </div>

      {/* 3-Column Hairline Mark Philosophy & Index Band */}
      <div className="w-full border-y border-[#111111]/25 my-12 py-8 md:py-12">
        <div className="ochi-px w-full flex flex-col lg:flex-row gap-8 justify-between">
          <div className="lg:w-1/2">
            <h3 className="ochi-paragraph font-medium text-[#111111] font-neue">
              The Brand Mark:
            </h3>
          </div>

          <div className="lg:w-1/2 flex flex-col sm:flex-row gap-8 lg:items-end">
            <div className="sm:w-[62%] space-y-6">
              <p className="ochi-paragraph font-normal font-neue text-[#111111] leading-relaxed">
                The geometric prism opens toward the right to frame the bold ACM
                wordmark — symbolizing an open computing community where
                Executive leadership, Creative Media, and Technical Wings
                converge under one emblem.
              </p>
              <p className="ochi-paragraph font-normal font-neue text-[#111111] leading-relaxed">
                Every asset in this kit is exported directly from our master
                vector at 1080×1080px PNG and infinite-scale SVG, tested for
                high contrast across dark and light grounds.
              </p>
            </div>

            <div className="sm:w-[38%] flex flex-col justify-end">
              <p className="ochi-paragraph font-medium font-neue text-[#111111] pb-3">
                I:
              </p>
              <div className="flex flex-col gap-1.5">
                {INDEX_LINKS.map((item) => (
                  <LinkHover
                    key={item.href}
                    href={item.href}
                    title={item.title}
                    className="ochi-paragraph font-medium text-[#111111]"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clearspace & Construction Blueprint Split */}
      <div className="w-full flex flex-col lg:flex-row justify-between ochi-px gap-10 items-start">
        <div className="lg:w-[44%] flex flex-col gap-6">
          <h3 className="ochi-subheading font-medium font-neue text-[#111111]">
            Clearspace &amp; scale:
          </h3>
          <p className="ochi-paragraph font-neue text-[#111111]/85 leading-relaxed max-w-md">
            Always preserve an exclusion margin equal to at least the width of
            the capital letter <strong className="font-semibold">A</strong> around
            all four edges of the artwork. Never crowd typography, sponsor marks, or page
            edges into this protected zone.
          </p>

          <dl className="grid grid-cols-3 gap-4 border-t border-[#111111]/25 pt-5 max-w-md">
            <div>
              <dt className="text-xs font-neue uppercase tracking-wider text-[#111111]/75">
                Clearspace
              </dt>
              <dd className="mt-1 font-mono text-lg font-bold text-[#111111] tabular-data">
                1A
              </dd>
            </div>
            <div>
              <dt className="text-xs font-neue uppercase tracking-wider text-[#111111]/75">
                Min Digital
              </dt>
              <dd className="mt-1 font-mono text-lg font-bold text-[#111111] tabular-data">
                96px
              </dd>
            </div>
            <div>
              <dt className="text-xs font-neue uppercase tracking-wider text-[#111111]/75">
                Min Print
              </dt>
              <dd className="mt-1 font-mono text-lg font-bold text-[#111111] tabular-data">
                24mm
              </dd>
            </div>
          </dl>

          <p className="ochi-small font-neue text-[#111111]/80 max-w-md">
            Measure from the outer edges of the vector artwork. The padding and
            background of an exported image never count.
          </p>

          <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="w-fit pt-1"
          >
            <RoundButton href="#assets" title="browse all 10 files" variant="dark" />
          </div>
        </div>

        {/* Clearspace plate: drawn to scale from the vector artwork */}
        <div
          className={`w-full lg:w-[54%] rounded-[15px] bg-logo-ground text-[#F1F1F1] p-5 sm:p-8 transition-transform duration-1000 ease-[cubic-bezier(0.215,0.61,0.355,1)] ${
            hovered ? "scale-[0.97]" : "scale-100"
          }`}
        >
          <LogoArtwork
            showGuides
            className="block w-full h-auto"
            ariaLabel="Clearspace of one letter A width on every side of the logo"
          />

          <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-white/20 pt-5">
            <div className="flex flex-col gap-2">
              <LogoArtwork
                frame="tight"
                style={{ width: 96 }}
                className="h-auto"
                ariaLabel="Logo at its minimum digital width"
              />
              <span className="border-x border-t border-[#FF6B1A] h-1.5 w-24" aria-hidden="true" />
              <span className="text-xs font-neue text-white/70">96px minimum, actual size</span>
            </div>
            <p className="text-xs font-neue text-white/70 tabular-data text-right">
              Artwork {ARTWORK.width} × {ARTWORK.height} units
              <br />A = {A_WIDTH} units
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function BrandReadyCta() {
  const container = useRef<HTMLElement>(null);
  const phrase = ["Ready", "to use", "the mark?"];

  // Matches ochi-website-clone Ready.tsx dramatic 700px upward Eyes parallax
  const { y: parallaxY } = useOchiParallax(container, [220, -480]);

  return (
    <section
      ref={container}
      className="w-full relative z-30 min-h-[78vh] md:min-h-[92vh] bg-[#FF6B1A] text-[#111111] ochi-py rounded-t-[20px] -mt-5 overflow-hidden flex flex-col items-center justify-center"
    >
      <div className="relative z-10 w-full ochi-px flex flex-col items-center justify-center gap-10">
        <h2 className="text-[76px] leading-[62px] sm:text-[124px] sm:leading-[98px] md:text-[170px] md:leading-[132px] lg:text-[215px] lg:leading-[168px] xl:text-[255px] xl:leading-[196px] tracking-[-0.025em] text-center font-bold font-founders text-[#111111] uppercase pointer-events-none">
          <TextMask phrases={phrase} />
        </h2>

        <div className="flex flex-col items-center gap-3 relative z-20">
          <OchiButton
            href={BRAND_ARCHIVE_DOWNLOAD.href}
            download={BRAND_ARCHIVE_DOWNLOAD.filename}
            title={`Download Full Kit (${BRAND_ARCHIVE_DOWNLOAD.sizeLabel})`}
            variant="dark"
            icon={<Download size={16} aria-hidden="true" />}
          />
          <p className="text-base font-neue font-medium text-[#111111]">OR</p>
          <RoundButton
            href="/contact"
            title="contact brand & pr desk"
            variant="outline-dark"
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
