"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Banknote,
  Calendar,
  FileText,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Sparkles,
  Store,
} from "lucide-react";
import {
  getEventRegistrationHref,
  type ChapterEvent,
  type GamathonEventInfo,
} from "@/data/events";
import { emptyGamathonEventInfo } from "@/lib/gamathon-config-types";
import { formatPkr } from "@/lib/utils";
import { CHAPTER_CONTACT_EMAIL } from "@/data/contact";
import { formatPhoneHref, hierarchyData } from "@/data/hierarchy";
import { CopyLinkButton } from "@/components/copy-link-button";
import { InstagramIcon } from "@/components/instagram-icon";
import { GamathonCountdown } from "./gamathon-countdown";

function BracketsExplorer({
  eventInfo,
  tournaments,
}: {
  eventInfo: GamathonEventInfo;
  tournaments: ChapterEvent[];
}) {
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const [localFilter, setLocalFilter] = useState("");
  const activeQuery = (localFilter || urlQuery).trim().toLowerCase();

  const visibleTournaments = useMemo(() => {
    if (!activeQuery) return tournaments;
    return tournaments.filter(
      (t) =>
        t.name.toLowerCase().includes(activeQuery) ||
        t.shortName.toLowerCase().includes(activeQuery) ||
        t.subtitle.toLowerCase().includes(activeQuery) ||
        t.formatLabel.toLowerCase().includes(activeQuery)
    );
  }, [activeQuery, tournaments]);

  return (
    <section
      id="brackets"
      aria-labelledby="brackets-heading"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10 mx-auto max-w-7xl w-full"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/20 pb-8">
        <div>
          <h2
            id="brackets-heading"
            className="gamathon-climate gamathon-sunset-text text-3xl sm:text-5xl uppercase tracking-tight leading-none"
          >
            Select Your Bracket
          </h2>
          <p className="mt-4 text-sm sm:text-base text-white/80 max-w-2xl">
            Every Gamathon 4.0 tournament opens on its own standalone
            registration link. Pick your title below to reserve your solo slot or
            squad roster.
          </p>
          <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#FF2E88]/45 bg-[#FF2E88]/15 px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#FFC2A9]">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Last date to register · {eventInfo.registrationDeadlineLabel}
          </span>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-white/25 bg-[#18104a] px-4 py-2 w-full md:w-72">
          <Search className="h-4 w-4 text-[#FF8B9A] shrink-0" aria-hidden="true" />
          <input
            type="search"
            value={localFilter}
            onChange={(e) => setLocalFilter(e.target.value)}
            placeholder={
              tournaments.length > 0
                ? `Filter games (${tournaments.slice(0, 3).map((t) => t.shortName).join(", ")}...)`
                : "Filter games..."
            }
            aria-label="Filter tournament brackets"
            className="w-full bg-transparent text-xs sm:text-sm text-white placeholder:text-white/50 focus:outline-none"
          />
        </div>
      </div>

      {/* Tournament Cards Grid */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleTournaments.map((game) => {
          const href = getEventRegistrationHref(game);
          const feeBadge = game.feeIsTbd
            ? "TBD"
            : game.feePkr === 0
              ? "Free"
              : formatPkr(game.feePkr);
          return (
            <article
              key={game.id}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-[#18104a]/90 transition-all ${game.feeIsTbd
                  ? "border-white/10 opacity-60 grayscale-[0.35]"
                  : "border-white/20 hover:border-[#FF2E88] hover:-translate-y-1"
                }`}
            >
              <div className="relative h-48 w-full overflow-hidden bg-[#120b38]">
                <Image
                  src={game.image}
                  alt={game.name}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#18104a] via-[#18104a]/30 to-transparent" />
                <span className="absolute top-3 left-3 rounded-full bg-[#24196b]/90 border border-white/20 px-3 py-1 text-xs font-semibold text-[#FFD6B8]">
                  {game.eligibilityLabel}
                </span>
                <span className="absolute top-3 right-3 rounded-full bg-[#18104a]/95 border border-white/25 px-3 py-1 font-mono text-xs font-bold text-white tabular-data">
                  {feeBadge}
                </span>
                {game.sponsored && (
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FDB913] to-[#FF8B3D] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#18104a] shadow-[0_2px_12px_rgba(253,185,19,0.35)]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Sponsored
                  </span>
                )}
                {game.feeIsTbd && (
                  <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-[#18104a]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white/55">
                    Details coming soon
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                <div>
                  <h3 className="gamathon-climate text-xl sm:text-2xl uppercase text-white leading-tight">
                    {game.name}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-white/75 leading-relaxed">
                    {game.subtitle}
                  </p>

                  <div className="mt-4 space-y-1.5 text-xs text-white/80">
                    <p className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[#FF2E88]" aria-hidden="true" />
                      <span>{game.dateLabel}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-[#FF8B9A]" aria-hidden="true" />
                      <span>{game.formatLabel}</span>
                    </p>
                    {game.prizePoolOrPerks && (
                      <p className="flex items-center gap-2">
                        <Banknote className="h-3.5 w-3.5 text-[#FFD6B8]" aria-hidden="true" />
                        <span className="font-semibold text-[#FFD6B8]">Cash Prize: {game.prizePoolOrPerks}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {game.feeIsTbd ? (
                      <span
                        aria-disabled="true"
                        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-5 text-xs font-bold uppercase tracking-wider text-white/45 cursor-not-allowed"
                      >
                        <span>Opens Soon</span>
                      </span>
                    ) : (
                      <Link
                        href={href}
                        className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#FF2E88] px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#ff4997] transition-colors"
                      >
                        <span>Register</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    )}
                    {game.ruleBook?.pdfHref && (
                      <a
                        href={game.ruleBook.pdfHref}
                        download={game.ruleBook.pdfFilename}
                        target={game.ruleBook.pdfHref.startsWith("http") ? "_blank" : undefined}
                        rel={game.ruleBook.pdfHref.startsWith("http") ? "noopener noreferrer" : undefined}
                        title={`Download ${game.name} Official Rule Book (PDF)`}
                        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/25 bg-[#24196b]/80 px-3.5 text-xs font-bold uppercase tracking-wider text-[#FFD6B8] hover:border-[#FFD6B8] hover:text-white transition-colors"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Rules PDF</span>
                      </a>
                    )}
                  </div>
                  <CopyLinkButton
                    path={href}
                    label="Copy Link"
                    variant="arena"
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Stalls Welcome Banner (toggled & configured from /admin) */}
      {eventInfo.stallsAllowed && (
        <div className="mt-12 rounded-2xl border border-[#FFC2A9]/35 bg-gradient-to-r from-[#18104a] via-[#2b1d7a] to-[#18104a] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFC2A9]/40 bg-[#FF2E88]/20 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#FFC2A9]">
              <Store className="h-3.5 w-3.5 text-[#FF2E88]" aria-hidden="true" />
              Food · Merch · Gaming &amp; Campus Stalls
            </span>
            <h3 className="mt-3 gamathon-climate text-2xl sm:text-3xl uppercase text-white leading-tight">
              {eventInfo.stallsHeadline}
            </h3>
            <p className="mt-2.5 text-xs sm:text-sm text-white/80 leading-relaxed">
              {eventInfo.stallsDescription}
            </p>
          </div>

          {eventInfo.stallsContactPhone && (
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={formatPhoneHref(eventInfo.stallsContactPhone)}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#FF2E88] px-5 font-mono text-xs sm:text-sm font-bold tabular-data text-white shadow-[0_6px_20px_rgba(255,46,136,0.35)] transition-colors hover:bg-[#ff4997]"
              >
                <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{eventInfo.stallsContactPhone}</span>
              </a>
              <a
                href={`https://wa.me/${eventInfo.stallsContactPhone.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#25D366]/55 bg-[#25D366]/15 px-5 text-xs font-bold uppercase tracking-wider text-[#86efac] transition-colors hover:bg-[#25D366] hover:text-[#07200f]"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp for Stalls</span>
              </a>
            </div>
          )}
        </div>
      )}

      {/* Secondary Hardware Banner featuring PSD Cutouts */}
      <div className="mt-6 rounded-2xl border border-white/20 bg-gradient-to-r from-[#312188] via-[#4633B0] to-[#24196b] p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="max-w-xl">
          <p className="gamathon-script text-2xl text-[#FFD6B8]">
            Console, PC &amp; Mobile Arenas
          </p>
          <h3 className="mt-1 gamathon-climate text-2xl sm:text-3xl uppercase text-white">
            BYO Controller or Arena Rigs
          </h3>
          <p className="mt-2 text-xs sm:text-sm text-white/80 leading-relaxed">
            Questions about bracket rules, college squads, or payment
            verification? Reach the Event Operations team directly at{" "}
            <a
              href={`mailto:${CHAPTER_CONTACT_EMAIL}`}
              className="underline text-[#FFD6B8]"
            >
              {CHAPTER_CONTACT_EMAIL}
            </a>
            .
          </p>
        </div>
        <Image
          src="/gamathon/dual-controllers.png"
          alt="Neon dual gaming controllers"
          width={320}
          height={180}
          className="h-32 sm:h-40 w-auto object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)]"
        />
      </div>
    </section>
  );
}

export function GamathonHub({
  eventInfo = emptyGamathonEventInfo(),
  tournaments = [],
}: {
  eventInfo?: GamathonEventInfo;
  tournaments?: ChapterEvent[];
}) {
  return (
    <>
      {/* Game Night / gamathon.psd Inspired Cosmic Indigo Hero */}
      <section className="relative overflow-hidden">
        {/* Decorative Shards & Glowing Star Dots from PSD */}
        <Image
          src="/gamathon/shard-left.png"
          alt=""
          width={140}
          height={140}
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute top-10 left-[54%] w-24 lg:w-28 h-auto opacity-95 rotate-12"
        />
        <Image
          src="/gamathon/shard-left.png"
          alt=""
          width={90}
          height={90}
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute bottom-28 -left-4 w-16 h-auto opacity-90"
        />
        <Image
          src="/gamathon/shard-right.png"
          alt=""
          width={140}
          height={140}
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute bottom-10 right-6 w-24 lg:w-28 h-auto opacity-95"
        />

        <span
          aria-hidden="true"
          className="hidden sm:block absolute top-16 left-12 w-2.5 h-2.5 rounded-full bg-white"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute top-24 right-14 w-2 h-2 rounded-full bg-white"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute bottom-20 left-[72%] w-2 h-2 rounded-full bg-white"
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Column: Climate Crisis Wordmark + Starburst Sticker + Bottom Info */}
          <div className="lg:col-span-6 relative z-10">
            <p className="italic font-semibold text-sm sm:text-base text-[#FFD6B8] tracking-wide mb-2">
              ACM UET NC Presents
            </p>

            <div className="relative inline-block">
              <h1 className="gamathon-climate gamathon-sunset-text uppercase text-[64px] leading-[58px] sm:text-[92px] sm:leading-[84px] xl:text-[116px] xl:leading-[104px] tracking-tight">
                <span className="block">PLAY</span>
                <span className="block">&amp; WIN</span>
              </h1>

              {/* Authentic Peeled Scalloped Sticker from gamathon.psd */}
              <div
                aria-hidden="true"
                className="hidden sm:flex absolute -top-2 -right-8 md:-right-14 w-28 h-28 md:w-32 md:h-32 items-center justify-center rotate-[-8deg] drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)]"
              >
                <Image
                  src="/gamathon/sticker-burst.png"
                  alt=""
                  fill
                  sizes="128px"
                  className="object-contain"
                />
                <span className="relative z-10 gamathon-script text-[#24196b] text-lg md:text-xl leading-tight text-center -mt-1">
                  Gamathon
                  <br />
                  4.0
                </span>
              </div>
            </div>

            {/* Live Gamathon 4.0 Countdown & Venue Card */}
            <GamathonCountdown variant="hero" eventInfo={eventInfo} />

            {/* Bottom Metadata Strip */}
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <div>
                <p className="font-extrabold text-base sm:text-lg text-white leading-tight">
                  Fun Mode,{" "}
                  <span className="italic font-semibold text-white/85">
                    All Day!
                  </span>
                </p>
              </div>

              <p className="text-xs sm:text-sm text-white/75 leading-relaxed max-w-md">
                {tournaments.length} competitive gaming brackets hosted
                at {eventInfo.venue}. Lock your slot now.
              </p>
            </div>
          </div>

          {/* Right Hero Column: Authentic Console + VR + Controller Cutout */}
          <div className="lg:col-span-6 relative flex items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#FF2E88]/30 blur-3xl"
            />
            <Image
              src="/gamathon/hero-hardware.png"
              alt="Gaming console, VR headset, and wireless controller"
              width={680}
              height={560}
              priority
              className="relative z-10 w-full max-w-[520px] h-auto object-contain drop-shadow-[0_24px_38px_rgba(12,6,48,0.65)]"
            />
          </div>
        </div>

        {/* Bottom Hero Ribbon — dark glass strip with sunset accent line */}
        <div className="relative border-t border-white/15 bg-[#120b38]/85 backdrop-blur-sm text-white">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FF2E88] to-transparent"
          />
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <a
                href={hierarchyData.meta.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ACM UET NC Instagram"
                className="w-9 h-9 rounded-full border border-white/25 bg-[#24196b]/80 text-white flex items-center justify-center hover:bg-[#FF2E88] hover:border-[#FF2E88] transition-colors"
              >
                <InstagramIcon className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={`mailto:${CHAPTER_CONTACT_EMAIL}`}
                aria-label="Email ACM UET NC"
                className="w-9 h-9 rounded-full border border-white/25 bg-[#24196b]/80 text-white flex items-center justify-center hover:bg-[#FF2E88] hover:border-[#FF2E88] transition-colors"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/events"
                aria-label="Chapter Events Directory"
                className="w-9 h-9 rounded-full border border-white/25 bg-[#24196b]/80 text-white flex items-center justify-center hover:bg-[#FF2E88] hover:border-[#FF2E88] transition-colors"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
              </Link>
              <span className="ml-2 hidden md:inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#FFC2A9]">
                {eventInfo.shortDateLabel}
                <span className="text-white/30" aria-hidden="true">/</span>
                {eventInfo.shortDeadlineLabel}
                <span className="text-white/30" aria-hidden="true">/</span>
                {eventInfo.venue}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/gamathon/status"
                className="rounded-full border border-white/30 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-widest text-white hover:border-[#FF2E88] hover:text-[#FFC2A9] transition-colors"
              >
                Check Pass Status
              </Link>
              <a
                href="#brackets"
                className="gamathon-climate inline-flex items-center gap-2 rounded-full bg-[#FF2E88] px-6 py-2 uppercase text-lg sm:text-xl text-white shadow-[0_6px_22px_rgba(255,46,136,0.4)] hover:-translate-y-0.5 hover:bg-[#ff4a9a] transition-all"
              >
                Register Here <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="py-20 text-center text-sm text-white/70">
            Loading Gamathon 4.0 brackets...
          </div>
        }
      >
        <BracketsExplorer eventInfo={eventInfo} tournaments={tournaments} />
      </Suspense>
    </>
  );
}
