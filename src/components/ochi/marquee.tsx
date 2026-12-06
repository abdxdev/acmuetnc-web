"use client";

import { TextMarquee } from "./animations";

export function OchiMarquee({
  title = "we are acm uet nc",
  className = "",
}: {
  title?: string;
  className?: string;
}) {
  return (
    <section
      aria-label="Chapter marquee banner"
      className={`w-full bg-logo-ground text-white rounded-t-[20px] relative z-10 py-14 sm:py-20 lg:py-24 -mt-4 ${className}`}
    >
      <TextMarquee baseVelocity={0.65}>
        <span className="inline-block font-founders font-semibold uppercase whitespace-nowrap border-y border-white/30 text-white tracking-[-0.025em] text-[125px] leading-[102px] sm:text-[190px] sm:leading-[150px] md:text-[260px] md:leading-[200px] lg:text-[340px] lg:leading-[260px] xl:text-[410px] xl:leading-[310px] pr-12 pt-4 pb-2">
          {title} &bull;
        </span>
        <span
          aria-hidden="true"
          className="inline-block font-founders font-semibold uppercase whitespace-nowrap border-y border-white/30 text-white tracking-[-0.025em] text-[125px] leading-[102px] sm:text-[190px] sm:leading-[150px] md:text-[260px] md:leading-[200px] lg:text-[340px] lg:leading-[260px] xl:text-[410px] xl:leading-[310px] pr-12 pt-4 pb-2"
        >
          {title} &bull;
        </span>
      </TextMarquee>
    </section>
  );
}
