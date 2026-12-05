"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  RotateCw,
  Search,
  Shuffle,
  X,
} from "lucide-react";
import { AcmLogo } from "./acm-logo";
import { InstagramIcon } from "./instagram-icon";
import Lanyard, { type LanyardMetal } from "./lanyard/Lanyard";
import { OchiButton, OchiFilterPill } from "./ochi/rounded-button";
import {
  generateAcmStrapTexture,
  generateOfficerLanyardTextures,
  type OfficerCardTextures,
} from "@/lib/lanyard-card-textures";
import {
  getChainOfCommand,
  getDirectReports,
  hierarchyData,
  positionsById,
  type HierarchyPosition,
  type WingId,
} from "@/data/hierarchy";

const WING_FILTERS: { id: "all" | WingId; label: string; count: number }[] = [
  { id: "all", label: "All", count: hierarchyData.positions.length },
  {
    id: "executive",
    label: "Exec",
    count: hierarchyData.positions.filter((p) => p.wing === "executive").length,
  },
  {
    id: "tech",
    label: "Tech",
    count: hierarchyData.positions.filter((p) => p.wing === "tech").length,
  },
  {
    id: "non-tech",
    label: "Non-Tech",
    count: hierarchyData.positions.filter((p) => p.wing === "non-tech").length,
  },
];

function getWingColor(wing: WingId): string {
  if (wing === "executive") return "#FF6B1A";
  if (wing === "non-tech") return "#9A46FF";
  return "#4C8DFF";
}

function getWingGlow(wing: WingId): string {
  if (wing === "executive") {
    return "radial-gradient(circle at 50% 48%, rgba(255, 107, 26, 0.16) 0%, rgba(58, 29, 92, 0.24) 38%, rgba(17, 17, 17, 0) 72%)";
  }
  if (wing === "non-tech") {
    return "radial-gradient(circle at 50% 48%, rgba(154, 70, 255, 0.18) 0%, rgba(58, 29, 92, 0.24) 38%, rgba(17, 17, 17, 0) 72%)";
  }
  return "radial-gradient(circle at 50% 48%, rgba(24, 80, 205, 0.22) 0%, rgba(58, 29, 92, 0.28) 38%, rgba(17, 17, 17, 0) 72%)";
}

function HierarchyContent() {
  const searchParams = useSearchParams();
  const officerParam = searchParams.get("officer");
  const validParamId =
    officerParam && positionsById[officerParam] ? officerParam : null;

  const [wingFilter, setWingFilter] = useState<"all" | WingId>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [manualSelection, setManualSelection] = useState<{
    id: string;
    forParam: string | null;
  } | null>(null);
  const [randomInitialId, setRandomInitialId] = useState<string | null>(null);

  // Drop a random position each time /hierarchy is visited (unless ?officer= is specified)
  useEffect(() => {
    if (validParamId) return;
    const pool = hierarchyData.positions;
    if (!pool.length) return;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) {
      setRandomInitialId(picked.id);
      setReplaySignal((prev) => prev + 1);
    }
  }, [validParamId]);

  const selectedId =
    manualSelection && manualSelection.forParam === officerParam
      ? manualSelection.id
      : validParamId ?? randomInitialId ?? hierarchyData.meta.rootId;

  const [flipSignal, setFlipSignal] = useState(0);
  const [replaySignal, setReplaySignal] = useState(0);
  const [webglFailed, setWebglFailed] = useState(false);
  const [strapUrl, setStrapUrl] = useState<string>("");
  const [textures, setTextures] = useState<OfficerCardTextures | null>(null);

  const selectedOfficer: HierarchyPosition =
    positionsById[selectedId] ?? hierarchyData.positions[0];

  const chainOfCommand = useMemo(
    () => getChainOfCommand(selectedOfficer.id),
    [selectedOfficer.id]
  );

  const directReports = useMemo(
    () => getDirectReports(selectedOfficer.id),
    [selectedOfficer.id]
  );

  const filteredPositions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return hierarchyData.positions.filter((pos) => {
      if (wingFilter !== "all" && pos.wing !== wingFilter) return false;
      if (!q) return true;
      return (
        pos.name.toLowerCase().includes(q) ||
        pos.title.toLowerCase().includes(q) ||
        (pos.department?.toLowerCase().includes(q) ?? false) ||
        pos.tier.toLowerCase().includes(q)
      );
    });
  }, [wingFilter, searchQuery]);

  const groupedByTier = useMemo(() => {
    return hierarchyData.tiers
      .map((tier) => ({
        tier,
        officers: filteredPositions.filter((p) => p.rank === tier.rank),
      }))
      .filter((group) => group.officers.length > 0);
  }, [filteredPositions]);

  useEffect(() => {
    let active = true;
    generateAcmStrapTexture().then((url) => {
      if (active) setStrapUrl(url);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const chainLabels = chainOfCommand.map((n) => n.shortTitle);
    const directReportLabels = directReports.map(
      (r) => `${r.name} (${r.shortTitle})`
    );
    generateOfficerLanyardTextures(
      selectedOfficer,
      chainLabels,
      directReportLabels,
      hierarchyData.meta.totalPositions
    ).then((result) => {
      if (active) setTextures(result);
    });
    return () => {
      active = false;
    };
  }, [selectedOfficer, chainOfCommand, directReports]);

  const selectOfficer = useCallback(
    (id: string) => {
      setManualSelection({ id, forParam: officerParam });
      setReplaySignal((prev) => prev + 1);
      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        document
          .getElementById("person-detail-stage")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [officerParam]
  );

  const selectRandomOfficer = useCallback(() => {
    const candidates = hierarchyData.positions.filter(
      (p) => p.id !== selectedOfficer.id
    );
    const pool = candidates.length ? candidates : hierarchyData.positions;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) selectOfficer(picked.id);
  }, [selectedOfficer.id, selectOfficer]);

  const handleWebGLError = useCallback(() => {
    setWebglFailed(true);
  }, []);

  const officerMetal: LanyardMetal =
    selectedOfficer.rank === 1
      ? "gold"
      : selectedOfficer.rank <= 3
        ? "silver"
        : "graphite";

  const prevOfficer = selectedOfficer.precededBy
    ? positionsById[selectedOfficer.precededBy]
    : null;
  const nextOfficer = selectedOfficer.precedes
    ? positionsById[selectedOfficer.precedes]
    : null;

  const formattedPrecedence = String(selectedOfficer.precedence).padStart(
    2,
    "0"
  );

  return (
    <section
      id="hierarchy"
      aria-label="Chapter Hierarchy Interactive 3D Credential Studio"
      className="w-full bg-[#111111] min-h-[calc(100vh-72px)] border-b border-[rgba(241,241,241,0.14)]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_370px] xl:grid-cols-[minmax(0,1fr)_410px] items-stretch">
        {/* Open Full-Space Holographic Lanyard Studio (No enclosing box around card info) */}
        <div
          id="person-detail-stage"
          className="relative h-[74vh] min-h-[560px] max-h-[760px] lg:max-h-none lg:h-[calc(100vh-72px)] lg:min-h-[680px] w-full overflow-hidden bg-[#111111] scroll-mt-20"
        >
          {/* Ambient Wing-Tinted Radial Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-all duration-700"
            style={{ background: getWingGlow(selectedOfficer.wing) }}
          />

          {/* Subtle Architectural Studio Crosshair Rules */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-25"
          >
            <div className="absolute inset-x-0 top-1/2 h-px bg-[rgba(241,241,241,0.08)]" />
            <div className="absolute inset-y-0 left-1/2 w-px bg-[rgba(241,241,241,0.08)]" />
          </div>

          {/* Monumental Crossfading Architectural Ghost Typography behind Lanyard */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedOfficer.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: [0.33, 1, 0.68, 1] }}
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-0 flex flex-col justify-between p-6 sm:p-10 lg:p-14 overflow-hidden"
            >
              <div className="flex items-start justify-between pt-10 sm:pt-12">
                <p className="font-founders uppercase font-bold text-[15vw] sm:text-[13vw] lg:text-[9.5vw] leading-[0.82] tracking-[-0.03em] text-white/[0.045] max-w-[78%] break-words">
                  {selectedOfficer.name}
                </p>
                <span className="font-founders font-bold text-[18vw] lg:text-[11vw] leading-[0.78] text-white/[0.04] tabular-data">
                  {formattedPrecedence}
                </span>
              </div>

              <div className="flex items-end justify-between pb-10 sm:pb-12">
                <p className="font-founders uppercase font-bold text-[10vw] lg:text-[6.2vw] leading-[0.86] tracking-[-0.02em] text-white/[0.035] max-w-[90%]">
                  {selectedOfficer.tier.toLowerCase() ===
                  selectedOfficer.shortTitle.toLowerCase()
                    ? "Executive Council"
                    : `${selectedOfficer.tier} · ${selectedOfficer.shortTitle}`}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Primary Interactive 3D Holographic Lanyard Canvas */}
          <div className="relative z-10 h-full w-full">
            {!webglFailed ? (
              <Lanyard
                frontImage={textures?.frontUrl || selectedOfficer.picture}
                backImage={textures?.backUrl}
                strapImage={strapUrl || undefined}
                cardColor="#12131A"
                strapColor="#1B0E2A"
                orientation="portrait"
                finish="holographic"
                metal={officerMetal}
                cornerRadius={0.28}
                size={0.64}
                anchor="center"
                strapLength={0.38}
                strapWidth={0.56}
                gravity={1}
                damping={0.5}
                elasticity={0.5}
                breeze={0.55}
                flipSignal={flipSignal}
                replaySignal={replaySignal}
                onWebGLError={handleWebGLError}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-8">
                <div className="relative aspect-[1.6/2.25] h-full max-h-[520px] overflow-hidden rounded-[22px] border border-white/25 bg-[#12131A] shadow-2xl">
                  <Image
                    src={textures?.frontUrl || selectedOfficer.picture}
                    alt={selectedOfficer.name}
                    fill
                    sizes="380px"
                    unoptimized={Boolean(textures?.frontUrl)}
                    className="object-cover object-top"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Whisper-Minimal Floating Corner HUD (never obscures the Lanyard card) */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-3 p-4 sm:p-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <AcmLogo
                  markOnly
                  variant="color-light-text"
                  className="h-4 w-auto"
                />
                <span className="font-mono text-[11px] uppercase tracking-widest text-[#A3A3A3]">
                  ACM UET-NC · Term {hierarchyData.meta.term}
                </span>
              </div>

              {/* Interactive Chain of Command Breadcrumbs */}
              <nav
                aria-label="Chain of command breadcrumbs"
                className="pointer-events-auto flex flex-wrap items-center gap-1"
              >
                {chainOfCommand.map((node, idx) => {
                  const active = node.id === selectedOfficer.id;
                  return (
                    <span
                      key={node.id}
                      className="inline-flex items-center gap-1"
                    >
                      <button
                        type="button"
                        onClick={() => selectOfficer(node.id)}
                        className={`rounded-full px-2.5 py-0.5 font-neue text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                          active
                            ? "bg-[#FF6B1A] font-semibold text-[#111111]"
                            : "border border-[rgba(241,241,241,0.18)] bg-[#111111]/75 text-[#D4D4D4] backdrop-blur-sm hover:border-[#FF6B1A] hover:text-[#F1F1F1]"
                        }`}
                      >
                        {node.shortTitle}
                      </button>
                      {idx < chainOfCommand.length - 1 && (
                        <ChevronRight
                          className="h-3 w-3 text-[#787878]"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  );
                })}
              </nav>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6">
            <span className="rounded-full border border-[rgba(241,241,241,0.14)] bg-[#111111]/70 px-3 py-1 font-neue text-[11px] uppercase tracking-wider text-[#A3A3A3] backdrop-blur-sm">
              Drag to swing · Click card to flip
            </span>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                disabled={!prevOfficer}
                onClick={() => prevOfficer && selectOfficer(prevOfficer.id)}
                aria-label={
                  prevOfficer
                    ? `Previous officer: ${prevOfficer.name}`
                    : "No previous officer"
                }
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(241,241,241,0.24)] bg-[#111111]/80 text-[#F1F1F1] backdrop-blur-sm transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                disabled={!nextOfficer}
                onClick={() => nextOfficer && selectOfficer(nextOfficer.id)}
                aria-label={
                  nextOfficer
                    ? `Next officer: ${nextOfficer.name}`
                    : "No next officer"
                }
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(241,241,241,0.24)] bg-[#111111]/80 text-[#F1F1F1] backdrop-blur-sm transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={selectRandomOfficer}
                aria-label="Drop random officer pass"
                title="Drop random officer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(241,241,241,0.24)] bg-[#111111]/80 text-[#F1F1F1] backdrop-blur-sm transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A] cursor-pointer"
              >
                <Shuffle className="h-4 w-4" aria-hidden="true" />
              </button>

              <OchiButton
                title="Flip Pass"
                variant="outline"
                size="sm"
                onClick={() => setFlipSignal((prev) => prev + 1)}
                icon={<RotateCw size={13} aria-hidden="true" />}
              />

              <a
                href={
                  selectedOfficer.contact.instagram ||
                  hierarchyData.meta.instagram
                }
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${selectedOfficer.name} Instagram`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(241,241,241,0.24)] bg-[#111111]/80 text-[#FF6B1A] backdrop-blur-sm transition-colors hover:border-[#FF6B1A] hover:bg-[#FF6B1A] hover:text-[#111111]"
              >
                <InstagramIcon className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Right Abstract Ochi Roster Index Rail */}
        <aside
          aria-label="Chapter hierarchy roster directory"
          className="lg:h-[calc(100vh-72px)] lg:min-h-[680px] lg:overflow-y-auto border-t lg:border-t-0 lg:border-l border-[rgba(241,241,241,0.16)] bg-[#111111]"
        >
          {/* Sticky Filter & Search Rail Header */}
          <div className="sticky top-0 z-20 border-b border-[rgba(241,241,241,0.16)] bg-[#111111]/95 px-5 py-4 backdrop-blur-md space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[#FF6B1A]"
                />
                <h1 className="font-neue text-xs font-medium uppercase tracking-widest text-[#F1F1F1]">
                  Chapter Roster · {hierarchyData.meta.totalPositions} Seats
                </h1>
              </div>
              <a
                href="https://acm-uet-nc.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[11px] text-[#787878] hover:text-[#FF6B1A] transition-colors"
              >
                synced
              </a>
            </div>

            {/* Wing Filter Pills using OchiFilterPill */}
            <div
              role="tablist"
              aria-label="Filter hierarchy by wing"
              className="flex flex-wrap gap-1.5"
            >
              {WING_FILTERS.map((item) => (
                <OchiFilterPill
                  key={item.id}
                  role="tab"
                  size="xs"
                  label={item.label}
                  count={item.count}
                  active={wingFilter === item.id}
                  onClick={() => setWingFilter(item.id)}
                />
              ))}
            </div>

            {/* Ochi Hairline Search Input */}
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#787878]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, role, or dept..."
                aria-label="Search ACM 2026-27 officers"
                className="h-9 w-full border-b border-[rgba(241,241,241,0.22)] bg-transparent pl-6 pr-7 text-xs font-neue text-[#F1F1F1] placeholder:text-[#787878] focus:border-[#FF6B1A] focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear officer search"
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-[#787878] hover:text-[#F1F1F1]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Tier-Grouped Abstract Ochi Rows */}
          <div className="divide-y divide-[rgba(241,241,241,0.1)]">
            {groupedByTier.length === 0 ? (
              <div className="p-8 text-center">
                <p className="font-founders uppercase text-2xl font-bold text-[#F1F1F1]">
                  No matching seats
                </p>
                <p className="mt-1.5 text-xs text-[#A3A3A3]">
                  Clear search or switch back to All officers.
                </p>
                <div className="mt-4 flex justify-center">
                  <OchiButton
                    title="Reset Filters"
                    variant="orange"
                    size="sm"
                    onClick={() => {
                      setWingFilter("all");
                      setSearchQuery("");
                    }}
                  />
                </div>
              </div>
            ) : (
              groupedByTier.map(({ tier, officers }) => (
                <div key={tier.key}>
                  <div className="flex items-center justify-between bg-[#151515] px-5 py-2.5 border-b border-[rgba(241,241,241,0.08)]">
                    <span className="font-mono text-[11px] uppercase tracking-widest text-[#A3A3A3]">
                      Tier {tier.rank} · {tier.label}
                    </span>
                    <span className="font-mono text-[11px] text-[#787878] tabular-data">
                      {officers.length}
                    </span>
                  </div>

                  <div className="divide-y divide-[rgba(241,241,241,0.08)]">
                    {officers.map((officer) => {
                      const isSelected = officer.id === selectedOfficer.id;
                      const wingColor = getWingColor(officer.wing);

                      return (
                        <button
                          key={officer.id}
                          type="button"
                          onClick={() => selectOfficer(officer.id)}
                          aria-pressed={isSelected}
                          className={`group relative w-full text-left px-5 py-3.5 flex items-center gap-3.5 transition-colors duration-200 cursor-pointer ${
                            isSelected
                              ? "bg-logo-ground"
                              : "bg-[#111111] hover:bg-[#181818]"
                          }`}
                        >
                          {/* Active Left Indicator Accent Bar */}
                          {isSelected && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-y-0 left-0 w-1 bg-[#FF6B1A]"
                            />
                          )}

                          <span
                            className={`font-mono text-xs tabular-data w-6 shrink-0 ${
                              isSelected
                                ? "font-bold text-[#FF6B1A]"
                                : "text-[#787878] group-hover:text-[#A3A3A3]"
                            }`}
                          >
                            {String(officer.precedence).padStart(2, "0")}
                          </span>

                          <div className="relative h-[54px] w-[44px] shrink-0 overflow-hidden rounded-[8px] border border-white/15 bg-[#181818]">
                            <Image
                              src={officer.picture}
                              alt={`${officer.name}, ${officer.title}`}
                              fill
                              sizes="56px"
                              className="object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-[1.09]"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="font-founders uppercase text-[21px] font-bold leading-[0.9] tracking-[-0.01em] text-[#F1F1F1] truncate">
                              {officer.name}
                            </p>
                            <div className="mt-1 flex items-center gap-1.5 min-w-0">
                              <span
                                className="h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: wingColor }}
                                aria-hidden="true"
                              />
                              <p
                                className={`truncate font-neue text-xs ${
                                  isSelected
                                    ? "text-[#F1F1F1]"
                                    : "text-[#A3A3A3] group-hover:text-[#D4D4D4]"
                                }`}
                              >
                                {officer.shortTitle}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`text-[11px] font-mono uppercase transition-opacity shrink-0 ${
                              isSelected
                                ? "text-[#FF6B1A] opacity-100"
                                : "text-[#787878] opacity-0 group-hover:opacity-100"
                            }`}
                          >
                            {isSelected ? "Active" : "View"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}

export function HierarchySection() {
  return (
    <Suspense
      fallback={
        <section className="w-full min-h-[calc(100vh-72px)] bg-[#111111] flex items-center justify-center p-10">
          <div className="h-[520px] w-full rounded-[20px] border border-[rgba(241,241,241,0.14)] bg-[#181818] animate-pulse" />
        </section>
      }
    >
      <HierarchyContent />
    </Suspense>
  );
}
