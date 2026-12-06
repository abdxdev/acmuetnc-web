"use client";

import { useState } from "react";
import LogoConstruction from "./logo-construction";
import { OchiFilterPill } from "@/components/ochi/rounded-button";

export function LogoConstructionSection() {
  const [blueprintTheme, setBlueprintTheme] = useState<"dark" | "light">("dark");

  return (
    <section
      id="construction"
      aria-labelledby="logo-construction-heading"
      className="w-full bg-[#111111] text-[#F1F1F1] rounded-t-[20px] relative z-20 -mt-5 ochi-py"
    >
      <div className="ochi-px">
        <div className="flex flex-col gap-6 border-b border-[rgba(241,241,241,0.22)] pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2
              id="logo-construction-heading"
              className="ochi-subheading text-[#F1F1F1]"
            >
              Logo construction
            </h2>
            <p className="mt-4 ochi-paragraph text-[#A3A3A3] leading-relaxed">
              Every curve, break, and alignment of the ACM UET NC emblem derives
              from a single module <span className="font-mono text-[#F1F1F1]">x</span>{" "}
              on a 45° grid, measured on the vector paths. Hover or click a
              rule to isolate that construction layer.
            </p>
          </div>

          <div
            role="group"
            aria-label="Logo construction diagram theme"
            className="flex flex-wrap items-center gap-2"
          >
            <OchiFilterPill
              label="Dark"
              active={blueprintTheme === "dark"}
              onClick={() => setBlueprintTheme("dark")}
            />
            <OchiFilterPill
              label="Light"
              active={blueprintTheme === "light"}
              onClick={() => setBlueprintTheme("light")}
            />
          </div>
        </div>

      </div>

      <div className={`mt-6 transition-colors duration-500 ${blueprintTheme === "light" ? "bg-[#F1F1F1]" : ""}`}>
        <div className="ochi-px">
          <LogoConstruction theme={blueprintTheme} animate />
        </div>
      </div>
    </section>
  );
}
