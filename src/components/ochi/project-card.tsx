"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { useOchiParallax } from "./parallax";
import { OchiTag, Rounded } from "./rounded-button";

export interface OchiProjectItem {
  id: number | string;
  title: string;
  label: string;
  href?: string;
  onClick?: () => void;
  image: string;
  alt: string;
  align: "left" | "right";
  tags: { title: string; href?: string; onClick?: () => void }[];
}

export function ProjectCard({ item }: { item: OchiProjectItem }) {
  const [hovered, setHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const { y: imageParallaxY } = useOchiParallax(cardRef, ["-8%", "8%"]);

  const cardInner = (
    <>
      <motion.div
        style={{ y: imageParallaxY }}
        className="absolute inset-x-0 -top-[10%] h-[120%] will-change-transform"
      >
        <Image
          src={item.image}
          alt={item.alt}
          fill
          sizes="(max-width: 1024px) 100vw, 48vw"
          className="object-cover object-[50%_22%] transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-[1.09]"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
    </>
  );

  const cardClass =
    "block relative aspect-[4/3] w-full rounded-[12px] overflow-hidden bg-[#181818] border border-white/10 hover:scale-[0.95] transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] cursor-pointer text-left";

  return (
    <div ref={cardRef} className="w-full">
      <div className="flex items-center gap-2.5 pb-3">
        <span
          aria-hidden="true"
          className="w-2.5 h-2.5 rounded-full bg-[#F1F1F1]"
        />
        <span className="ochi-small uppercase font-medium font-neue text-[#F1F1F1] tracking-wide">
          {item.label}
        </span>
      </div>

      <div className="relative w-full group">
        {item.onClick ? (
          <button
            type="button"
            onClick={item.onClick}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            aria-label={`Open ${item.label}`}
            className={cardClass}
          >
            {cardInner}
          </button>
        ) : (
          <Link
            href={item.href ?? "#"}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className={cardClass}
          >
            {cardInner}
          </Link>
        )}

        {/* Giant Staggered ACM Orange Wordmark Across Seam (Zero Shadow) */}
        <div
          aria-hidden="true"
          className={`hidden lg:flex pointer-events-none absolute top-1/2 -translate-y-1/2 z-20 overflow-hidden whitespace-nowrap transition-opacity duration-300 ${
            hovered ? "opacity-100" : "opacity-0"
          } ${
            item.align === "left"
              ? "left-full -translate-x-1/2"
              : "right-full translate-x-1/2"
          }`}
        >
          {item.title.split("").map((char, i) => (
            <motion.span
              key={`${char}-${i}`}
              initial={{ y: "100%" }}
              animate={hovered ? { y: "0%" } : { y: "100%" }}
              transition={{
                delay: i * 0.02,
                duration: 0.45,
                ease: [0.4, 0, 0.2, 1],
              }}
              className="inline-block uppercase font-founders font-bold text-[#FF6B1A] text-[96px] xl:text-[136px] leading-none tracking-[-0.02em]"
            >
              {char === " " ? "\u00A0" : char}
            </motion.span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2.5 mt-4 flex-wrap">
        {item.tags.map((tag) =>
          tag.onClick ? (
            <button
              key={`${item.id}-${tag.title}`}
              type="button"
              onClick={tag.onClick}
              className="group w-fit inline-flex rounded-full border border-[rgba(241,241,241,0.38)] text-[#F1F1F1] hover:text-[#111111] transition-colors duration-300 cursor-pointer"
            >
              <Rounded className="py-1" backgroundColor="#F1F1F1">
                <span className="relative z-10 px-4 py-0.5 text-xs sm:text-sm font-neue uppercase tracking-wide">
                  {tag.title}
                </span>
              </Rounded>
            </button>
          ) : (
            <OchiTag
              key={`${item.id}-${tag.title}`}
              href={tag.href ?? "#"}
              title={tag.title}
            />
          )
        )}
      </div>
    </div>
  );
}
