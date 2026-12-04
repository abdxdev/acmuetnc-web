"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Check, Code2, Copy, Download, Grid3X3, X } from "lucide-react";
import { AcmLogo } from "./acm-logo";
import { CopyLinkButton } from "./copy-link-button";
import {
  OchiButton,
  OchiFilterPill,
  RoundButton,
  Rounded,
} from "./ochi/rounded-button";
import {
  BRAND_ARCHIVE_DOWNLOAD,
  BRAND_ASSETS,
  BRAND_COLORS,
  BRAND_TYPE_SPECIMENS,
  LOGO_GUIDELINES,
  PRISM_GRADIENT_CSS,
  PRISM_STOPS,
  type BrandAssetGroup,
  type BrandTypeSpecimen,
} from "@/data/brand";

type SurfacePresetId =
  | "acm-dark"
  | "acm-cobalt"
  | "acm-orange"
  | "black"
  | "alabaster"
  | "white";

interface SurfacePreset {
  id: SurfacePresetId;
  label: string;
  hexLabel: string;
  isDarkSurface: boolean;
  backgroundStyle: string;
  textColorClass: string;
  guideBorderClass: string;
  hasPrismRibbon?: boolean;
}

const SURFACE_PRESETS: SurfacePreset[] = [
  {
    id: "acm-dark",
    label: "Obsidian Canvas",
    hexLabel: "#111111",
    isDarkSurface: true,
    backgroundStyle: "#111111",
    textColorClass: "text-[#F1F1F1]",
    guideBorderClass: "border-[#FF6B1A]/65",
  },
  {
    id: "acm-cobalt",
    label: "Deep Prism Cobalt",
    hexLabel: "#13205C",
    isDarkSurface: true,
    backgroundStyle: "#13205C",
    textColorClass: "text-white",
    guideBorderClass: "border-[#FF6B1A]/80",
    hasPrismRibbon: true,
  },
  {
    id: "acm-orange",
    label: "ACM Signal Orange",
    hexLabel: "#FF6B1A",
    isDarkSurface: false,
    backgroundStyle: "#FF6B1A",
    textColorClass: "text-[#111111]",
    guideBorderClass: "border-[#111111]/55",
  },
  {
    id: "black",
    label: "Pure Black",
    hexLabel: "#000000",
    isDarkSurface: true,
    backgroundStyle: "#000000",
    textColorClass: "text-white",
    guideBorderClass: "border-[#FF6B1A]/65",
  },
  {
    id: "alabaster",
    label: "Alabaster Ink",
    hexLabel: "#F1F1F1",
    isDarkSurface: false,
    backgroundStyle: "#F1F1F1",
    textColorClass: "text-[#111111]",
    guideBorderClass: "border-[#13205C]/55",
  },
  {
    id: "white",
    label: "Pure White",
    hexLabel: "#FFFFFF",
    isDarkSurface: false,
    backgroundStyle: "#FFFFFF",
    textColorClass: "text-[#111111]",
    guideBorderClass: "border-[#13205C]/55",
  },
];

const ASSET_FILTERS: {
  id: "all" | BrandAssetGroup;
  label: string;
  count: number;
}[] = [
  { id: "all", label: "All Assets", count: BRAND_ASSETS.length },
  {
    id: "color",
    label: "Full Color",
    count: BRAND_ASSETS.filter((a) => a.group === "color").length,
  },
  {
    id: "mono",
    label: "Monochrome",
    count: BRAND_ASSETS.filter((a) => a.group === "mono").length,
  },
  {
    id: "master",
    label: "Vector & Social",
    count: BRAND_ASSETS.filter((a) => a.group === "master").length,
  },
];

const TYPE_SCALE_ROWS = [
  {
    token: "Display · ochi-heading",
    family: "Founders Grotesk",
    spec: "150px / 112px · -0.02em",
    sample: "WE BUILD TECH EVENTS",
    sampleClass:
      "font-founders uppercase font-semibold text-4xl sm:text-5xl tracking-[-0.02em] leading-[0.86] text-[#F1F1F1]",
  },
  {
    token: "Subheading · ochi-subheading",
    family: "Neue Montreal",
    spec: "54px / 58px · -0.02em",
    sample: "Official identity across every campus touchpoint.",
    sampleClass:
      "font-neue font-normal text-2xl sm:text-3xl tracking-[-0.02em] leading-tight text-[#F1F1F1]",
  },
  {
    token: "Editorial · ochi-paragraph",
    family: "Neue Montreal",
    spec: "18px / 26px · 0em",
    sample:
      "Built for readable manifestos, registration portals, and chapter documentation.",
    sampleClass: "font-neue text-base sm:text-lg leading-relaxed text-[#D4D4D4]",
  },
  {
    token: "Data · tabular-data",
    family: "JetBrains Mono",
    spec: "12px / 18px · tabular-nums",
    sample: "GM26-0148 · PKR 400 · 1080×1080 · #FF6B1A",
    sampleClass:
      "font-mono text-xs sm:text-sm font-semibold text-[#FF6B1A] tabular-data",
  },
];

export function BrandKitStudio() {
  const [surfaceId, setSurfaceId] = useState<SurfacePresetId>("acm-cobalt");
  const [markMode, setMarkMode] = useState<"color" | "mono">("color");
  const [markOnly, setMarkOnly] = useState(false);
  const [showGuides, setShowGuides] = useState(true);
  const [svgCopied, setSvgCopied] = useState(false);

  const [assetFilter, setAssetFilter] = useState<"all" | BrandAssetGroup>("all");
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const [activeTypeId, setActiveTypeId] =
    useState<BrandTypeSpecimen["id"]>("founders");
  const [customSpecimenText, setCustomSpecimenText] = useState("");

  const svgStageRef = useRef<HTMLDivElement>(null);

  const activeSurface =
    SURFACE_PRESETS.find((s) => s.id === surfaceId) ?? SURFACE_PRESETS[0];

  const activeType =
    BRAND_TYPE_SPECIMENS.find((t) => t.id === activeTypeId) ??
    BRAND_TYPE_SPECIMENS[0];

  // On Signal Orange, full color blends with the orange apex, so recommend monochrome dark cleanly
  const effectiveMarkMode =
    activeSurface.id === "acm-orange" ? "mono" : markMode;

  const activeLogoVariant =
    effectiveMarkMode === "color"
      ? activeSurface.isDarkSurface
        ? "color-light-text"
        : "color-dark-text"
      : activeSurface.isDarkSurface
        ? "mono-white"
        : "mono-dark";

  const testerAsset = useMemo(() => {
    const targetId =
      effectiveMarkMode === "color"
        ? activeSurface.isDarkSurface
          ? "color-transparent-white"
          : "color-transparent-black"
        : activeSurface.isDarkSurface
          ? "bw-transparent-white"
          : "bw-transparent-black";
    return (
      BRAND_ASSETS.find((asset) => asset.id === targetId) ?? BRAND_ASSETS[0]
    );
  }, [effectiveMarkMode, activeSurface.isDarkSurface]);

  const visibleRasterAssets = useMemo(() => {
    if (assetFilter === "master") return [];
    if (assetFilter === "all") {
      return BRAND_ASSETS.filter((asset) => asset.group !== "master");
    }
    return BRAND_ASSETS.filter((asset) => asset.group === assetFilter);
  }, [assetFilter]);

  const visibleMasterAssets = useMemo(() => {
    if (assetFilter === "all" || assetFilter === "master") {
      return BRAND_ASSETS.filter((asset) => asset.group === "master");
    }
    return [];
  }, [assetFilter]);

  const copyToClipboard = async (value: string, tokenKey: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedToken(tokenKey);
      setTimeout(() => {
        setCopiedToken((prev) => (prev === tokenKey ? null : prev));
      }, 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const handleCopySvg = async () => {
    const svgEl = svgStageRef.current?.querySelector("svg");
    if (!svgEl) return;
    try {
      await navigator.clipboard.writeText(svgEl.outerHTML);
      setSvgCopied(true);
      setTimeout(() => setSvgCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const primarySwatches = BRAND_COLORS.slice(0, 2);
  const secondarySwatches = BRAND_COLORS.slice(2);

  return (
    <div>
      {/* BAND 4: INTERACTIVE MARK & CONTRAST STUDIO */}
      <section
        id="studio"
        aria-labelledby="mark-studio-heading"
        className="w-full bg-[#111111] text-[#F1F1F1] border-t border-[rgba(241,241,241,0.14)] ochi-py"
      >
        <div className="ochi-px">
          <div className="flex flex-col gap-6 border-b border-[rgba(241,241,241,0.22)] pb-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h2
                id="mark-studio-heading"
                className="ochi-subheading text-[#F1F1F1]"
              >
                Interactive mark studio
              </h2>
              <p className="mt-4 ochi-paragraph text-[#A3A3A3] leading-relaxed">
                Inspect the official vector across every chapter surface, toggle
                monochrome and mark-only lockups, verify clearspace guides, and
                grab the exact PNG or raw SVG markup.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <OchiFilterPill
                label="Full Color"
                active={effectiveMarkMode === "color"}
                onClick={() => {
                  if (surfaceId === "acm-orange") setSurfaceId("acm-cobalt");
                  setMarkMode("color");
                }}
              />
              <OchiFilterPill
                label="Monochrome"
                active={effectiveMarkMode === "mono"}
                onClick={() => setMarkMode("mono")}
              />
              <OchiFilterPill
                label={markOnly ? "Chevron Only" : "Full Lockup"}
                active={markOnly}
                onClick={() => setMarkOnly((prev) => !prev)}
              />
              <button
                type="button"
                onClick={() => setShowGuides((prev) => !prev)}
                aria-pressed={showGuides}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 font-neue text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                  showGuides
                    ? "border-[#FF6B1A] bg-[#FF6B1A]/15 text-[#FF6B1A]"
                    : "border-[rgba(241,241,241,0.28)] text-[#D4D4D4] hover:border-[#F1F1F1]"
                }`}
              >
                <Grid3X3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Guides</span>
              </button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-stretch">
            {/* Expansive Sculptural Live Stage */}
            <div
              className="relative flex min-h-[380px] sm:min-h-[460px] flex-col items-center justify-center overflow-hidden rounded-[16px] border border-[rgba(241,241,241,0.2)] p-8 sm:p-14 transition-colors duration-500"
              style={{ background: activeSurface.backgroundStyle }}
            >
              {activeSurface.hasPrismRibbon && (
                <div
                  className="acm-prism-strip absolute top-0 inset-x-0 h-1.5"
                  aria-hidden="true"
                />
              )}

              {/* Top-left live variant spec */}
              <div
                className={`absolute left-5 top-5 flex items-center gap-2 font-mono text-[11px] uppercase tabular-data opacity-75 ${activeSurface.textColorClass}`}
              >
                <span>{markOnly ? "CHEVRON MARK" : "PRIMARY LOCKUP"}</span>
                <span>&middot;</span>
                <span>{effectiveMarkMode === "color" ? "SPECTRUM" : "MONO"}</span>
              </div>

              {/* Optional live clearspace guide box */}
              <div
                ref={svgStageRef}
                className={`relative flex items-center justify-center transition-all duration-300 ${
                  showGuides
                    ? `border border-dashed px-10 py-8 sm:px-14 sm:py-10 ${activeSurface.guideBorderClass}`
                    : "px-6 py-4"
                }`}
              >
                {showGuides && (
                  <>
                    <span
                      className={`absolute -top-5 left-1/2 -translate-x-1/2 font-mono text-[10px] tabular-data opacity-80 ${activeSurface.textColorClass}`}
                    >
                      1x clearspace
                    </span>
                    <span
                      className={`absolute -bottom-5 left-1/2 -translate-x-1/2 font-mono text-[10px] tabular-data opacity-80 ${activeSurface.textColorClass}`}
                    >
                      min width 96px
                    </span>
                  </>
                )}

                <AcmLogo
                  variant={activeLogoVariant}
                  markOnly={markOnly}
                  className={
                    markOnly
                      ? "h-40 w-auto sm:h-48 object-contain"
                      : "h-40 w-auto sm:h-52 object-contain"
                  }
                  ariaLabel={`${testerAsset.title} SVG preview on ${activeSurface.label}`}
                />
              </div>

              <div
                className={`absolute bottom-5 inset-x-5 flex flex-wrap items-center justify-between gap-2 text-xs ${activeSurface.textColorClass}`}
              >
                <span className="font-neue uppercase tracking-wider opacity-85">
                  {activeSurface.label}
                </span>
                <span className="font-mono opacity-80 tabular-data">
                  {activeSurface.hexLabel}
                  {activeSurface.id === "acm-orange"
                    ? " · Auto-switched to Monochrome"
                    : ""}
                </span>
              </div>
            </div>

            {/* Right Architectural Control Rail */}
            <div className="flex flex-col justify-between gap-6">
              <div>
                <p className="font-neue text-xs uppercase tracking-wider text-[#A3A3A3] mb-3">
                  Surface Ground
                </p>
                <div className="divide-y divide-[rgba(241,241,241,0.14)] border-y border-[rgba(241,241,241,0.2)]">
                  {SURFACE_PRESETS.map((preset) => {
                    const selected = preset.id === activeSurface.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setSurfaceId(preset.id)}
                        aria-pressed={selected}
                        className={`w-full flex items-center justify-between px-3.5 py-3 text-left transition-colors cursor-pointer ${
                          selected
                            ? "bg-[#13205C] text-[#F1F1F1]"
                            : "bg-transparent hover:bg-[#181818]"
                        }`}
                      >
                        <span className="flex items-center gap-3 text-xs sm:text-sm font-medium text-[#F1F1F1]">
                          <span
                            className="h-4 w-4 shrink-0 rounded-full border border-white/35"
                            style={{ background: preset.backgroundStyle }}
                            aria-hidden="true"
                          />
                          <span>{preset.label}</span>
                        </span>
                        <span
                          className={`font-mono text-xs tabular-data ${
                            selected ? "text-[#FF6B1A]" : "text-[#A3A3A3]"
                          }`}
                        >
                          {preset.hexLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4 border-t border-[rgba(241,241,241,0.16)] pt-5">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-founders uppercase text-2xl font-bold text-[#F1F1F1] leading-none">
                    {testerAsset.title}
                  </h3>
                  <span className="font-mono text-xs text-[#A3A3A3] tabular-data shrink-0">
                    {testerAsset.format} · {testerAsset.sizeLabel}
                  </span>
                </div>
                <p className="text-sm text-[#A3A3A3] leading-relaxed">
                  {testerAsset.usage}
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <OchiButton
                    href={testerAsset.src}
                    download={testerAsset.filename}
                    title="Download PNG"
                    variant="orange"
                    size="sm"
                    icon={<Download size={14} aria-hidden="true" />}
                  />
                  <button
                    type="button"
                    onClick={handleCopySvg}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-[rgba(241,241,241,0.3)] px-4 font-neue text-xs uppercase tracking-wider text-[#F1F1F1] transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A] cursor-pointer"
                  >
                    {svgCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#34d399]" aria-hidden="true" />
                        <span>SVG Copied</span>
                      </>
                    ) : (
                      <>
                        <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy SVG</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 5: COMPLETE 10-FILE OFFICIAL LOGO VAULT */}
      <section
        id="assets"
        aria-labelledby="asset-catalog-heading"
        className="w-full bg-[#181818] text-[#F1F1F1] rounded-t-[20px] border-t border-[rgba(241,241,241,0.16)] ochi-py"
      >
        <div className="ochi-px">
          <div className="flex flex-col gap-6 border-b border-[rgba(241,241,241,0.2)] pb-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h2
                id="asset-catalog-heading"
                className="ochi-subheading text-[#F1F1F1]"
              >
                Official logo files
              </h2>
              <p className="mt-4 ochi-paragraph text-[#A3A3A3] leading-relaxed">
                Every transparent PNG, solid lockup plate, monochrome stamp,
                social avatar, and infinite-scale SVG vector from the chapter
                master archive.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter logo assets by category"
              className="flex flex-wrap gap-2"
            >
              {ASSET_FILTERS.map((tab) => (
                <OchiFilterPill
                  key={tab.id}
                  role="tab"
                  label={tab.label}
                  count={tab.count}
                  active={assetFilter === tab.id}
                  onClick={() => setAssetFilter(tab.id)}
                />
              ))}
            </div>
          </div>

          {visibleRasterAssets.length > 0 && (
            <div className="mt-12 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {visibleRasterAssets.map((asset) => {
                const darkGround = asset.previewSurface === "dark";
                const plateBg = darkGround
                  ? asset.transparent
                    ? "#13205C"
                    : "#000000"
                  : asset.transparent
                    ? "#F1F1F1"
                    : "#FFFFFF";
                const pillClass = darkGround
                  ? "border-white/40 text-white hover:text-[#111111]"
                  : "border-[#111111]/45 text-[#111111] hover:text-[#F1F1F1]";
                const pillSweepBg = darkGround ? "#F1F1F1" : "#111111";

                return (
                  <article key={asset.id} className="group flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 shrink-0 rounded-full bg-[#FF6B1A]"
                        />
                        <h3 className="truncate font-neue text-xs font-medium uppercase tracking-wider text-[#F1F1F1]">
                          {asset.title}
                        </h3>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-[#A3A3A3] tabular-data">
                        {asset.format}
                      </span>
                    </div>

                    {/* Sculptural Ochi Plate */}
                    <div
                      className="relative flex h-60 w-full items-center justify-center overflow-hidden rounded-[16px] border border-[rgba(241,241,241,0.18)] p-6"
                      style={{ backgroundColor: plateBg }}
                    >
                      <span
                        className={`absolute right-3.5 top-3.5 z-10 font-mono text-[11px] tabular-data ${
                          darkGround ? "text-white/70" : "text-[#111111]/70"
                        }`}
                      >
                        {asset.dimensions} · {asset.sizeLabel}
                      </span>

                      <Image
                        src={asset.src}
                        alt={asset.title}
                        width={200}
                        height={200}
                        className="h-32 w-32 object-contain transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-105"
                      />

                      <a
                        href={asset.src}
                        download={asset.filename}
                        className={`group/dl absolute bottom-3.5 left-3.5 z-10 inline-flex rounded-full border transition-colors duration-300 ${pillClass}`}
                      >
                        <Rounded className="py-1" backgroundColor={pillSweepBg}>
                          <span className="relative z-10 inline-flex items-center gap-1.5 px-3 py-0.5 font-neue text-[11px] uppercase tracking-wider font-medium">
                            <Download className="h-3 w-3" aria-hidden="true" />
                            <span>Download {asset.format}</span>
                          </span>
                        </Rounded>
                      </a>
                    </div>

                    <p className="text-xs text-[#A3A3A3] leading-relaxed">
                      {asset.usage}
                    </p>
                  </article>
                );
              })}
            </div>
          )}

          {/* Dedicated 2-Column Master Showcase Row (Vector SVG + Social Avatar Plate) */}
          {visibleMasterAssets.length > 0 && (
            <div
              className={`${
                visibleRasterAssets.length > 0 ? "mt-10" : "mt-12"
              } grid grid-cols-1 gap-6 lg:grid-cols-2`}
            >
              {visibleMasterAssets.map((asset) => {
                const darkGround = asset.previewSurface === "dark";
                const plateBg = darkGround ? "#000000" : "#FFFFFF";
                const pillClass = darkGround
                  ? "border-white/45 text-white hover:text-[#111111]"
                  : "border-[#111111]/45 text-[#111111] hover:text-[#F1F1F1]";
                const pillSweepBg = darkGround ? "#F1F1F1" : "#111111";

                return (
                  <article key={asset.id} className="group flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#FF6B1A]"
                        />
                        <h3 className="truncate font-neue text-xs sm:text-sm font-medium uppercase tracking-wider text-[#F1F1F1]">
                          {asset.title}
                        </h3>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-[#A3A3A3] tabular-data">
                        {asset.format} · Master
                      </span>
                    </div>

                    <div
                      className="relative flex h-72 sm:h-80 w-full items-center justify-center overflow-hidden rounded-[16px] border border-[rgba(241,241,241,0.18)] p-6"
                      style={{ backgroundColor: plateBg }}
                    >
                      <span
                        className={`absolute right-4 top-4 z-10 rounded-full px-2.5 py-0.5 font-mono text-[11px] tabular-data ${
                          darkGround
                            ? "bg-black/65 text-white/80"
                            : "text-[#111111]/70"
                        }`}
                      >
                        {asset.dimensions} · {asset.sizeLabel}
                      </span>

                      <Image
                        src={asset.src}
                        alt={asset.title}
                        width={280}
                        height={280}
                        unoptimized={asset.format === "SVG"}
                        className={`${
                          asset.fullBleedPreview
                            ? "h-60 w-60 sm:h-68 sm:w-68"
                            : "h-44 w-44 sm:h-48 sm:w-48"
                        } object-contain transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-105`}
                      />

                      <a
                        href={asset.src}
                        download={asset.filename}
                        className={`group/dl absolute bottom-4 left-4 z-10 inline-flex rounded-full border transition-colors duration-300 ${pillClass}`}
                      >
                        <Rounded className="py-1" backgroundColor={pillSweepBg}>
                          <span className="relative z-10 inline-flex items-center gap-1.5 px-4 py-0.5 font-neue text-xs uppercase tracking-wider font-medium">
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Download {asset.format}</span>
                          </span>
                        </Rounded>
                      </a>
                    </div>

                    <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                      {asset.usage}
                    </p>
                  </article>
                );
              })}
            </div>
          )}

          {/* Complete Archive Cobalt Strip */}
          <div className="relative mt-14 overflow-hidden rounded-[20px] border border-white/15 bg-[#13205C] p-6 sm:p-10">
            <div
              className="acm-prism-strip absolute top-0 inset-x-0 h-1.5"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <h3 className="font-founders uppercase text-3xl sm:text-5xl font-bold text-white leading-[0.9]">
                  Complete Official Brand Archive
                </h3>
                <p className="mt-3 text-sm sm:text-base text-white/80 leading-relaxed">
                  One bundle containing all{" "}
                  <span className="font-mono font-semibold text-white tabular-data">
                    {BRAND_ARCHIVE_DOWNLOAD.fileCount}
                  </span>{" "}
                  PNG lockups, monochrome stamps, the textured social avatar
                  plate, and the master SVG vector (
                  <span className="font-mono font-semibold text-white tabular-data">
                    {BRAND_ARCHIVE_DOWNLOAD.sizeLabel}
                  </span>
                  ).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <OchiButton
                  href={BRAND_ARCHIVE_DOWNLOAD.href}
                  download={BRAND_ARCHIVE_DOWNLOAD.filename}
                  title="Download Full Kit (.zip)"
                  variant="orange"
                  icon={<Download size={16} aria-hidden="true" />}
                />
                <CopyLinkButton path="/logo" label="Copy Kit Link" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 6: FULL-BLEED COLOR SYSTEM & PRISM GRADIENT */}
      <section
        id="colors"
        aria-labelledby="brand-palette-heading"
        className="w-full bg-[#111111] text-[#F1F1F1] ochi-py"
      >
        <div className="ochi-px">
          <div className="flex flex-col gap-6 border-b border-[rgba(241,241,241,0.22)] pb-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h2
                id="brand-palette-heading"
                className="ochi-subheading text-[#F1F1F1]"
              >
                Color system
              </h2>
              <p className="mt-4 ochi-paragraph text-[#A3A3A3] leading-relaxed">
                Extracted directly from the ACM UET-NC chevron vector and Dark
                Ochi chapter architecture. Click any monolith to copy its hex
                token.
              </p>
            </div>

            <button
              type="button"
              onClick={() => copyToClipboard(PRISM_GRADIENT_CSS, "prism-css")}
              className="inline-flex h-10 w-fit items-center gap-2 rounded-full border border-[rgba(241,241,241,0.3)] px-4 font-neue text-xs uppercase tracking-wider text-[#F1F1F1] transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A] cursor-pointer"
            >
              {copiedToken === "prism-css" ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#34d399]" aria-hidden="true" />
                  <span>CSS Gradient Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Prism CSS</span>
                </>
              )}
            </button>
          </div>

          {/* Full-Width 5-Stop Optical Prism Gradient Specimen */}
          <div className="mt-10">
            <div
              className="relative h-24 sm:h-28 w-full overflow-hidden rounded-[16px] border border-white/15 flex items-end justify-between p-4 sm:p-5"
              style={{ background: PRISM_GRADIENT_CSS }}
            >
              <span className="font-founders uppercase text-xl sm:text-2xl font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                Optical Prism Gradient · 5 Stops
              </span>
              <span className="hidden sm:inline font-mono text-xs font-semibold text-white/95 tabular-data drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                135deg · #F95700 → #9A46FF → #1850CD
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {PRISM_STOPS.map((stop) => (
                <button
                  key={stop.hex}
                  type="button"
                  onClick={() => copyToClipboard(stop.hex, `stop-${stop.hex}`)}
                  className="flex items-center justify-between gap-2 rounded-[10px] border border-[rgba(241,241,241,0.14)] bg-[#181818] px-3 py-2 text-left transition-colors hover:border-[#FF6B1A] cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: stop.hex }}
                      aria-hidden="true"
                    />
                    <span className="truncate font-mono text-xs text-[#F1F1F1] tabular-data">
                      {copiedToken === `stop-${stop.hex}` ? "Copied" : stop.hex}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-[#A3A3A3] tabular-data">
                    {stop.offset}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Primary Signature Monoliths (2 Wide Plates) */}
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {primarySwatches.map((swatch) => {
              const isCopied = copiedToken === swatch.hex;
              const inkText = swatch.darkTextOnSwatch
                ? "text-[#111111]"
                : "text-white";
              const inkSubtle = swatch.darkTextOnSwatch
                ? "text-[#111111]/80"
                : "text-white/80";
              const pillBorder = swatch.darkTextOnSwatch
                ? "border-[#111111]/40 text-[#111111]"
                : "border-white/35 text-white";

              return (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() => copyToClipboard(swatch.hex, swatch.hex)}
                  aria-label={`Copy ${swatch.name} hex ${swatch.hex}`}
                  className="group relative flex min-h-[240px] sm:min-h-[270px] w-full flex-col justify-between overflow-hidden rounded-[16px] border border-[rgba(241,241,241,0.16)] p-6 sm:p-8 text-left transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] hover:scale-[0.985] cursor-pointer"
                  style={{ backgroundColor: swatch.hex }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3
                        className={`font-founders uppercase text-3xl sm:text-4xl font-bold leading-none ${inkText}`}
                      >
                        {swatch.name}
                      </h3>
                      <p className={`mt-2 text-sm font-medium ${inkSubtle}`}>
                        {swatch.role}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 font-neue text-xs uppercase tracking-wider ${pillBorder}`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <span>Copy HEX</span>
                      )}
                    </span>
                  </div>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <p className={`max-w-sm text-xs sm:text-sm leading-relaxed ${inkSubtle}`}>
                      {swatch.usage}
                    </p>
                    <dl
                      className={`flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs tabular-data ${inkText}`}
                    >
                      <div>
                        <dt className="sr-only">HEX</dt>
                        <dd className="font-bold">{swatch.hex}</dd>
                      </div>
                      <div>
                        <dt className="sr-only">RGB</dt>
                        <dd>RGB {swatch.rgb}</dd>
                      </div>
                      <div>
                        <dt className="sr-only">CMYK</dt>
                        <dd>CMYK {swatch.cmyk}</dd>
                      </div>
                    </dl>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Spectrum & Neutral Canvas Monoliths (5 Columns) */}
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {secondarySwatches.map((swatch) => {
              const isCopied = copiedToken === swatch.hex;
              const badgeInk = swatch.darkTextOnSwatch
                ? "text-[#111111] border-[#111111]/35"
                : "text-white border-white/30";

              return (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() => copyToClipboard(swatch.hex, swatch.hex)}
                  aria-label={`Copy ${swatch.name} hex ${swatch.hex}`}
                  className="group flex flex-col gap-3 text-left cursor-pointer"
                >
                  <div
                    className="relative flex h-44 w-full flex-col justify-between overflow-hidden rounded-[14px] border border-[rgba(241,241,241,0.18)] p-4 transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-[0.98]"
                    style={{ backgroundColor: swatch.hex }}
                  >
                    <span
                      className={`font-mono text-xs font-bold tabular-data ${
                        swatch.darkTextOnSwatch ? "text-[#111111]" : "text-white"
                      }`}
                    >
                      {swatch.hex}
                    </span>

                    <span
                      className={`self-end inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-neue uppercase tracking-wider ${badgeInk}`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3 w-3" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <span>Copy</span>
                      )}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-founders uppercase text-xl font-bold text-[#F1F1F1] leading-none">
                      {swatch.name}
                    </h3>
                    <p className="text-xs font-medium text-[#FF6B1A]">
                      {swatch.role}
                    </p>
                    <p className="font-mono text-[11px] text-[#A3A3A3] tabular-data">
                      RGB {swatch.rgb}
                    </p>
                    <p className="font-mono text-[11px] text-[#787878] tabular-data">
                      CMYK {swatch.cmyk}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* BAND 7: INTERACTIVE EDITORIAL TYPOGRAPHY SPECIMEN */}
      <section
        id="typography"
        aria-labelledby="typography-heading"
        className="w-full bg-[#181818] text-[#F1F1F1] rounded-t-[20px] border-t border-[rgba(241,241,241,0.16)] ochi-py"
      >
        <div className="ochi-px">
          <div className="flex flex-col gap-6 border-b border-[rgba(241,241,241,0.2)] pb-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h2
                id="typography-heading"
                className="ochi-subheading text-[#F1F1F1]"
              >
                Typography system
              </h2>
              <p className="mt-4 ochi-paragraph text-[#A3A3A3] leading-relaxed">
                Three self-hosted typefaces separate monumental display
                authority, editorial UI legibility, and tabular technical
                precision. Select a family and type below to test real chapter
                copy.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Inspect chapter typefaces"
              className="flex flex-wrap gap-2"
            >
              {BRAND_TYPE_SPECIMENS.map((spec) => (
                <OchiFilterPill
                  key={spec.id}
                  role="tab"
                  label={spec.name}
                  active={activeTypeId === spec.id}
                  onClick={() => setActiveTypeId(spec.id)}
                />
              ))}
            </div>
          </div>

          {/* Live Interactive Specimen Stage */}
          <div className="mt-10 grid grid-cols-1 gap-8 border-b border-[rgba(241,241,241,0.18)] pb-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-4 flex flex-col justify-between gap-6">
              <div
                aria-hidden="true"
                className={`${activeType.fontClass} text-[128px] sm:text-[168px] leading-[0.82] font-bold tracking-[-0.025em] text-[#FF6B1A] select-none`}
              >
                Aa
              </div>

              <dl className="grid grid-cols-2 gap-4 border-t border-[rgba(241,241,241,0.16)] pt-5 text-xs">
                <div>
                  <dt className="font-neue uppercase tracking-wider text-[#A3A3A3]">
                    Weights
                  </dt>
                  <dd className="mt-1 font-mono text-[#F1F1F1]">
                    {activeType.weights}
                  </dd>
                </div>
                <div>
                  <dt className="font-neue uppercase tracking-wider text-[#A3A3A3]">
                    Tracking
                  </dt>
                  <dd className="mt-1 font-mono text-[#F1F1F1] tabular-data">
                    {activeType.tracking}
                  </dd>
                </div>
                <div>
                  <dt className="font-neue uppercase tracking-wider text-[#A3A3A3]">
                    Line Height
                  </dt>
                  <dd className="mt-1 font-mono text-[#F1F1F1] tabular-data">
                    {activeType.lineHeight}
                  </dd>
                </div>
                <div>
                  <dt className="font-neue uppercase tracking-wider text-[#A3A3A3]">
                    Role
                  </dt>
                  <dd className="mt-1 text-[#F1F1F1]">{activeType.role}</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-8 flex flex-col gap-5">
              <label
                htmlFor="type-tester-input"
                className="font-neue text-xs uppercase tracking-wider text-[#A3A3A3]"
              >
                Live Type Tester — Edit text to preview in {activeType.name}
              </label>

              <input
                id="type-tester-input"
                type="text"
                value={customSpecimenText}
                onChange={(e) => setCustomSpecimenText(e.target.value)}
                placeholder={activeType.defaultSample}
                className={`w-full rounded-[14px] border border-[rgba(241,241,241,0.2)] bg-[#111111] px-5 py-6 text-[#F1F1F1] placeholder:text-[#F1F1F1]/85 focus:border-[#FF6B1A] focus:outline-none ${
                  activeType.id === "founders"
                    ? "font-founders uppercase font-semibold text-4xl sm:text-6xl lg:text-7xl tracking-[-0.02em] leading-[0.88]"
                    : activeType.id === "neue"
                      ? "font-neue font-normal text-2xl sm:text-4xl tracking-[-0.015em] leading-snug"
                      : "font-mono font-semibold text-xl sm:text-3xl tabular-data"
                }`}
              />

              <p
                className={`${activeType.fontClass} text-sm sm:text-base text-[#A3A3A3] tracking-wide break-all`}
              >
                {activeType.alphabet}
              </p>
              <p className="text-sm text-[#D4D4D4] leading-relaxed max-w-2xl">
                {activeType.usage}
              </p>
            </div>
          </div>

          {/* Hairline Type Scale Waterfall */}
          <div className="mt-10 divide-y divide-[rgba(241,241,241,0.16)] border-b border-[rgba(241,241,241,0.16)]">
            {TYPE_SCALE_ROWS.map((row) => (
              <div
                key={row.token}
                className="grid grid-cols-1 gap-4 py-6 lg:grid-cols-12 lg:items-baseline"
              >
                <div className="lg:col-span-4 flex flex-col gap-1">
                  <span className="font-neue text-sm font-medium text-[#F1F1F1]">
                    {row.family}
                  </span>
                  <span className="font-mono text-xs text-[#A3A3A3] tabular-data">
                    {row.spec}
                  </span>
                </div>
                <div className="lg:col-span-8">
                  <p className={row.sampleClass}>{row.sample}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BAND 8: VISUAL USAGE STANDARDS + BRAND IN ACTION */}
      <section
        id="guidelines"
        aria-labelledby="usage-rules-heading"
        className="w-full bg-[#111111] text-[#F1F1F1] ochi-py"
      >
        <div className="ochi-px">
          <div className="border-b border-[rgba(241,241,241,0.22)] pb-10">
            <div className="max-w-3xl">
              <h2
                id="usage-rules-heading"
                className="ochi-subheading text-[#F1F1F1]"
              >
                Usage standards
              </h2>
              <p className="mt-4 ochi-paragraph text-[#A3A3A3] leading-relaxed">
                Consistent application protects the chapter mark across stage
                banners, sponsor decks, society merch, and social announcements.
              </p>
            </div>
          </div>

          {/* Visual Do & Don't Specimens */}
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* DO: Clean high-contrast pairing */}
            <figure className="flex flex-col gap-3">
              <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-[14px] border border-[var(--free-border)] bg-[#13205C] p-6">
                <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-[var(--free-bg)] border border-[var(--free-border)] px-2.5 py-0.5 font-neue text-[11px] font-semibold uppercase tracking-wider text-[var(--free-ink)]">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  Do
                </span>
                <AcmLogo
                  variant="color-light-text"
                  className="h-24 w-auto"
                  ariaLabel="Approved white wordmark on Deep Prism Cobalt"
                />
              </div>
              <figcaption className="text-xs sm:text-sm text-[#D4D4D4] leading-relaxed">
                Use high-contrast white ink over Deep Cobalt or Obsidian with
                generous clearspace.
              </figcaption>
            </figure>

            {/* DON'T: Stretch or distort */}
            <figure className="flex flex-col gap-3">
              <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-[14px] border border-[var(--error-border)] bg-[#181818] p-6">
                <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-[var(--error-bg)] border border-[var(--error-border)] px-2.5 py-0.5 font-neue text-[11px] font-semibold uppercase tracking-wider text-[var(--error-ink)]">
                  <X className="h-3 w-3" aria-hidden="true" />
                  Don&apos;t
                </span>
                <AcmLogo
                  variant="color-light-text"
                  className="h-24 w-auto scale-x-[1.35] scale-y-[0.68] opacity-90"
                  ariaLabel="Incorrect stretched logo example"
                />
              </div>
              <figcaption className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                Never stretch, squash, rotate, or alter the lockup aspect ratio.
              </figcaption>
            </figure>

            {/* DON'T: Low-contrast ink */}
            <figure className="flex flex-col gap-3">
              <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-[14px] border border-[var(--error-border)] bg-[#1B1B1B] p-6">
                <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-[var(--error-bg)] border border-[var(--error-border)] px-2.5 py-0.5 font-neue text-[11px] font-semibold uppercase tracking-wider text-[var(--error-ink)]">
                  <X className="h-3 w-3" aria-hidden="true" />
                  Don&apos;t
                </span>
                <AcmLogo
                  variant="color-dark-text"
                  className="h-24 w-auto"
                  ariaLabel="Incorrect dark wordmark on dark background example"
                />
              </div>
              <figcaption className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                Never place the dark wordmark on dark backgrounds or dark event
                photography.
              </figcaption>
            </figure>

            {/* DON'T: Recolor or add neon glow */}
            <figure className="flex flex-col gap-3">
              <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-[14px] border border-[var(--error-border)] bg-[#181818] p-6">
                <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-[var(--error-bg)] border border-[var(--error-border)] px-2.5 py-0.5 font-neue text-[11px] font-semibold uppercase tracking-wider text-[var(--error-ink)]">
                  <X className="h-3 w-3" aria-hidden="true" />
                  Don&apos;t
                </span>
                <AcmLogo
                  variant="color-light-text"
                  className="h-24 w-auto hue-rotate-90 drop-shadow-[0_0_16px_rgba(52,211,153,0.95)]"
                  ariaLabel="Incorrect recolored and glowing logo example"
                />
              </div>
              <figcaption className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                Never recolor the prism gradient or apply outer neon glows and
                drop shadows.
              </figcaption>
            </figure>
          </div>

          {/* Hairline Approved vs Avoid Checklist */}
          <div className="mt-12 grid grid-cols-1 gap-10 border-y border-[rgba(241,241,241,0.18)] py-10 md:grid-cols-2">
            <div>
              <h3 className="font-founders uppercase text-3xl font-bold text-[#F1F1F1]">
                Approved Usage
              </h3>
              <ul className="mt-5 space-y-3.5 text-sm sm:text-base text-[#D4D4D4] leading-relaxed">
                {LOGO_GUIDELINES.dos.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <Check
                      className="mt-1 h-4 w-4 shrink-0 text-[var(--free-ink)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-founders uppercase text-3xl font-bold text-[#F1F1F1]">
                Avoid
              </h3>
              <ul className="mt-5 space-y-3.5 text-sm sm:text-base text-[#A3A3A3] leading-relaxed">
                {LOGO_GUIDELINES.donts.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <X
                      className="mt-1 h-4 w-4 shrink-0 text-[var(--error-ink)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Brand In Action — Exact 3-Card Ochi Asymmetric Showcase matching Landing Page */}
          <div className="pt-16 md:pt-20">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-10">
              <h2 className="ochi-subheading text-[#F1F1F1]">
                Brand in action
              </h2>
              <RoundButton href="/gallery" title="view events gallery" variant="light" />
            </div>

            <div className="w-full flex flex-col lg:flex-row gap-4">
              {/* Card 1: 50% Signature Deep ACM Cobalt Crest Plate */}
              <div className="lg:w-1/2 h-[340px] sm:h-[400px] lg:h-[460px] rounded-[14px] bg-[#13205C] border border-white/15 relative flex items-center justify-center p-8 overflow-hidden">
                <div
                  className="acm-prism-strip absolute top-0 inset-x-0 h-1.5"
                  aria-hidden="true"
                />
                <AcmLogo
                  variant="color-light-text"
                  className="w-[200px] sm:w-[250px] h-auto"
                />
                <span className="absolute bottom-6 left-6 rounded-full border border-[#FF6B1A] px-3.5 py-1.5 text-xs sm:text-sm font-neue uppercase tracking-wider text-[#FF6B1A]">
                  Stage &amp; Crest Lockup · 2026–27
                </span>
              </div>

              {/* Right 50%: Two Real Application Cards */}
              <div className="lg:w-1/2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Social Media Avatar Plate */}
                <div className="h-[320px] sm:h-[400px] lg:h-[460px] rounded-[14px] bg-black border border-white/15 relative overflow-hidden flex items-center justify-center p-4 group">
                  <Image
                    src="/brand/social-media.png"
                    alt="ACM UET-NC official social media profile avatar plate"
                    width={420}
                    height={420}
                    className="h-full w-full object-contain transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-105"
                  />
                  <a
                    href="/brand/social-media.png"
                    download="social-media.png"
                    className="group/btn absolute left-5 bottom-6 z-10 rounded-full border border-white/55 bg-black/65 text-white hover:text-[#111111] transition-colors"
                  >
                    <Rounded className="py-1.5" backgroundColor="#F1F1F1">
                      <span className="relative z-10 px-4 py-0.5 text-xs font-neue uppercase tracking-wider">
                        Social Avatar Plate
                      </span>
                    </Rounded>
                  </a>
                </div>

                {/* Official Event Photography Watermark Application */}
                <div className="h-[320px] sm:h-[400px] lg:h-[460px] rounded-[14px] bg-[#181818] border border-white/15 relative overflow-hidden group">
                  <Image
                    src="/gallery/IndustryVisit_06.webp"
                    alt="Official ACM UET-NC event photograph demonstrating top-left monochrome watermark placement"
                    fill
                    sizes="(max-width: 640px) 100vw, 25vw"
                    className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/75"
                  />
                  {/* Live White Watermark Spec */}
                  <div className="absolute left-5 top-5 z-10">
                    <AcmLogo
                      variant="mono-white"
                      className="h-9 w-auto opacity-95"
                      ariaLabel="Monochrome white watermark placement example"
                    />
                  </div>
                  <Link
                    href="/gallery"
                    className="group/btn absolute left-5 bottom-6 z-10 rounded-full border border-[#FF6B1A]/85 bg-black/60 text-[#FF6B1A] hover:text-[#111111] transition-colors"
                  >
                    <Rounded className="py-1.5" backgroundColor="#FF6B1A">
                      <span className="relative z-10 px-4 py-0.5 text-xs font-neue uppercase tracking-wider">
                        Photo Watermark Spec
                      </span>
                    </Rounded>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
