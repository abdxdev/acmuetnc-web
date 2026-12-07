import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  Download,
  FileText,
  MapPin,
  Trophy,
  Users,
} from "lucide-react";
import {
  GAMATHON_GENERAL_RULES,
  GAMATHON_TOURNAMENTS,
  getEventRegistrationHref,
  getGamathonBySlug,
} from "@/data/events";
import { formatPkr } from "@/lib/utils";
import { GamathonRegistrationForm } from "@/components/gamathon/gamathon-registration-form";
import { CopyLinkButton } from "@/components/copy-link-button";
import { GamathonCountdown } from "@/components/gamathon/gamathon-countdown";
import { GAMATHON_ORIGIN } from "@/lib/domains";
import {
  buildBreadcrumbJsonLd,
  buildTournamentEventJsonLd,
  serializeJsonLd,
} from "@/lib/seo";

export function generateStaticParams() {
  return GAMATHON_TOURNAMENTS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/gamathon/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const game = getGamathonBySlug(slug);
  if (!game) {
    return { title: "Tournament Not Found | ACM UET NC" };
  }
  const canonical = `${GAMATHON_ORIGIN}/${game.slug}`;
  const title = `${game.name} Registration | Gamathon 4.0 — ACM UET NC`;
  const description = `${game.subtitle}. ${game.formatLabel}. ${game.feeNote} Official Gamathon 4.0 tournament registration at UET New Campus.`;
  const imageUrl = `${GAMATHON_ORIGIN}${game.image}`;
  return {
    title,
    description,
    keywords: [
      game.name,
      game.shortName,
      `${game.shortName} tournament UET`,
      `${game.shortName} Gamathon 4.0`,
      "Gamathon 4.0",
      "ACM UET New Campus",
    ],
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      images: [{ url: imageUrl, alt: `${game.name} — Gamathon 4.0` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function GamathonBracketPage({
  params,
}: PageProps<"/gamathon/[slug]">) {
  const { slug } = await params;
  const game = getGamathonBySlug(slug);
  if (!game) notFound();

  const currentHref = getEventRegistrationHref(game);
  const isTbd = Boolean(game.feeIsTbd);
  const isFree = !isTbd && game.feePkr === 0;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Gamathon 4.0", url: `${GAMATHON_ORIGIN}/` },
    { name: game.name, url: `${GAMATHON_ORIGIN}/${game.slug}` },
  ]);

  return (
    <main className="flex-1 pt-8 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildTournamentEventJsonLd(game)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(breadcrumbJsonLd),
        }}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Top Utility Row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/gamathon"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/80 transition-colors hover:text-[#FFD6B8]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Gamathon 4.0 Arena</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <GamathonCountdown variant="compact" />
            <CopyLinkButton
              path={currentHref}
              label="Copy Form Link"
              variant="arena"
            />
          </div>
        </div>

        {/* Sleek Single-Row Scrollable Bracket Switcher */}
        <nav
          aria-label="Gamathon tournament registration links"
          className="mt-5 flex items-center gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {GAMATHON_TOURNAMENTS.map((item) => {
            const active = item.slug === game.slug;
            return (
              <Link
                key={item.id}
                href={getEventRegistrationHref(item)}
                aria-current={active ? "page" : undefined}
                className={`inline-flex h-9 shrink-0 items-center rounded-full border px-4 text-xs font-bold uppercase tracking-wide transition-all ${active
                    ? "border-[#FF2E88] bg-[#FF2E88] text-white shadow-[0_4px_16px_rgba(255,46,136,0.4)]"
                    : "border-white/18 bg-[#160f42]/80 text-white/75 hover:border-[#FF8B9A] hover:text-white"
                  }`}
              >
                {item.shortName}
              </Link>
            );
          })}
        </nav>

        {/* Cinematic Cover Art Hero Banner */}
        <div className="mt-5 overflow-hidden rounded-[22px] border border-white/20 bg-[#140d3b]/95 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-[420px_minmax(0,1fr)]">
            {/* Game Cover Visual Plate */}
            <div className="relative min-h-[220px] sm:min-h-[260px] lg:min-h-full bg-[#0d0829] overflow-hidden">
              <Image
                src={game.image}
                alt={game.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 420px"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#140d3b] via-[#140d3b]/20 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-[#140d3b]/25 lg:to-[#140d3b]"
              />
              <span
                className="absolute left-4 top-4 rounded-full border border-white/25 bg-[#140d3b]/85 px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md tabular-data"
                style={{ borderColor: `${game.accentHex}88` }}
              >
                {isTbd
                  ? "Entry: TBD"
                  : isFree
                    ? "Entry: Free"
                    : `Entry: ${formatPkr(game.feePkr)}`}
              </span>
            </div>

            {/* Clean Bracket Spec Header */}
            <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
              <div>
                <h1 className="gamathon-climate gamathon-sunset-text text-3xl sm:text-5xl uppercase leading-tight">
                  {game.name}
                </h1>
                <p className="mt-2 text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl">
                  {game.subtitle}
                </p>

                {/* Compact Spec Strip */}
                <div className={`mt-5 grid grid-cols-2 gap-3 border-y border-white/12 py-4 ${game.prizePoolOrPerks ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}>
                  {game.prizePoolOrPerks && (
                    <div>
                      <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                        <Trophy className="h-3.5 w-3.5 text-[#FFD6B8]" aria-hidden="true" />
                        Prize
                      </span>
                      <p className="mt-1 text-xs font-bold text-white leading-snug">
                        {game.prizePoolOrPerks.split(" + ")[0]}
                      </p>
                    </div>
                  )}
                  <div>
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                      <Users className="h-3.5 w-3.5 text-[#FF2E88]" aria-hidden="true" />
                      Format
                    </span>
                    <p className="mt-1 text-xs font-bold text-white leading-snug">
                      {game.formatLabel.split(" · ")[0]}
                    </p>
                  </div>
                  <div>
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                      <Calendar className="h-3.5 w-3.5 text-[#FF8B9A]" aria-hidden="true" />
                      Schedule
                    </span>
                    <p className="mt-1 text-xs font-bold text-white leading-snug">
                      {game.dateLabel.replace("Gamathon 4.0 · ", "")}
                    </p>
                  </div>
                  <div>
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                      <MapPin className="h-3.5 w-3.5 text-[#FFC2A9]" aria-hidden="true" />
                      Venue
                    </span>
                    <p className="mt-1 text-xs font-bold text-white leading-snug truncate">
                      {game.venue.split(" · ")[0]}
                    </p>
                  </div>
                </div>
              </div>

              {/* Clean Collapsible Rules Toggle + Official Rule Book PDF */}
              <div className="space-y-3">
                <details className="group rounded-xl border border-white/14 bg-[#1b1252]/65 px-4 py-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-bold uppercase tracking-wider text-[#FFD6B8] [&::-webkit-details-marker]:hidden">
                    <span>Bracket Rules &amp; Check-In ({game.rules.length})</span>
                    <ChevronDown
                      className="h-4 w-4 text-white/70 transition-transform duration-200 group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <ul className="mt-3 space-y-2 border-t border-white/10 pt-3 text-xs text-white/80 leading-relaxed">
                    {game.rules.map((rule) => (
                      <li key={rule} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF2E88]"
                          aria-hidden="true"
                        />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </details>

                {game.ruleBook && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={game.ruleBook.pdfHref}
                      download={game.ruleBook.pdfFilename}
                      className="inline-flex items-center gap-2 rounded-full bg-[#FF2E88] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#ff4997]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download Rule Book (PDF)</span>
                    </a>
                    <a
                      href="#official-rules"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#1b1252]/80 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#FFD6B8] transition-colors hover:border-[#FFD6B8] hover:text-white"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Read Full Rules</span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Registration surface: conversational header + form */}
        <div className="mt-6 rounded-[22px] border border-white/18 bg-[#120b38]/92 p-6 sm:p-8 lg:p-10 shadow-2xl">
          <div className="mb-10 flex flex-col justify-between gap-6 border-b border-white/20 pb-8 lg:flex-row lg:items-end">
            <div>
              <h2 className="gamathon-climate text-3xl uppercase leading-[1.05] sm:text-5xl">
                <span className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex shrink-0 overflow-hidden rounded-[10px] border border-white/25">
                    <Image
                      src={game.image}
                      alt=""
                      width={160}
                      height={100}
                      className="h-[40px] w-[64px] object-cover sm:h-[58px] sm:w-[92px]"
                    />
                  </span>
                  <span className="gamathon-sunset-text">let&apos;s lock</span>
                </span>
                <span className="gamathon-sunset-text block">your slot</span>
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                Fill the form like a quick chat — we&apos;ll issue your{" "}
                {game.shortName} pass the moment you submit.
              </p>
            </div>

            <span
              className={`inline-flex w-fit shrink-0 items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider ${isTbd
                  ? "border-white/15 bg-white/[0.04] text-white/45"
                  : "border-[#FF2E88]/45 bg-[#1b0e2a] text-[#FFC2A9]"
                }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${isTbd ? "bg-white/30" : "bg-[#34d399]"}`}
                aria-hidden="true"
              />
              {isTbd ? "Registration Opens Soon" : "Registration Open"}
            </span>
          </div>

          <GamathonRegistrationForm key={game.id} event={game} showPassPreview />
        </div>

        {/* Full Official Rule Book Section */}
        {game.ruleBook && (
          <section
            id="official-rules"
            aria-labelledby="official-rules-heading"
            className="mt-8 scroll-mt-24 rounded-[22px] border border-white/18 bg-[#140d3b]/95 p-6 sm:p-8 lg:p-10 shadow-2xl"
          >
            <div className="flex flex-col justify-between gap-6 border-b border-white/15 pb-7 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF2E88]/45 bg-[#FF2E88]/15 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#FFC2A9]">
                  <FileText className="h-3.5 w-3.5 text-[#FF2E88]" aria-hidden="true" />
                  Official Rule Book
                </span>
                <h2
                  id="official-rules-heading"
                  className="mt-3 gamathon-climate gamathon-sunset-text text-2xl sm:text-4xl uppercase leading-tight"
                >
                  {game.name} Rules &amp; Format
                </h2>
                <p className="mt-3 text-sm sm:text-base text-white/80 leading-relaxed">
                  {game.ruleBook.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href={game.ruleBook.pdfHref}
                  download={game.ruleBook.pdfFilename}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#FF2E88] px-5 text-xs font-bold uppercase tracking-wider text-white shadow-[0_6px_20px_rgba(255,46,136,0.35)] transition-colors hover:bg-[#ff4997]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download PDF Rule Book</span>
                </a>
                <a
                  href={game.ruleBook.pdfHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 bg-[#1b1252]/80 px-5 text-xs font-bold uppercase tracking-wider text-white/90 transition-colors hover:border-[#FFD6B8] hover:text-[#FFD6B8]"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Open in Browser</span>
                </a>
              </div>
            </div>

            {/* Quick Facts Strip */}
            {game.ruleBook.quickFacts && game.ruleBook.quickFacts.length > 0 && (
              <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {game.ruleBook.quickFacts.map((fact) => (
                  <div
                    key={fact.label}
                    className="rounded-xl border border-white/12 bg-[#1b1252]/75 px-4 py-3.5"
                  >
                    <dt className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#FFC2A9]">
                      {fact.label}
                    </dt>
                    <dd className="mt-1.5 text-xs sm:text-sm font-bold text-white leading-snug">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {/* Game-Specific Rule Sections */}
            <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-3">
              {game.ruleBook.sections.map((section, idx) => (
                <article
                  key={section.title}
                  className="rounded-2xl border border-white/14 bg-[#18104a]/80 p-5 sm:p-6"
                >
                  <div className="flex items-center gap-2.5 border-b border-white/12 pb-3">
                    <span className="font-mono text-xs font-bold text-[#FF2E88] tabular-data">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h3 className="text-sm sm:text-base font-extrabold uppercase tracking-wide text-white">
                      {section.title}
                    </h3>
                  </div>
                  <ul className="mt-4 space-y-2.5 text-xs sm:text-sm text-white/80 leading-relaxed">
                    {section.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check
                          className="mt-1 h-3.5 w-3.5 shrink-0 text-[#FF2E88]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            {/* Collapsible General Gamathon 4.0 Rules */}
            <details className="group mt-6 rounded-2xl border border-white/14 bg-[#1b1252]/60 px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#FFD6B8] [&::-webkit-details-marker]:hidden">
                <span>
                  General Gamathon 4.0 Rules — Applies to All Competitions (
                  {GAMATHON_GENERAL_RULES.length})
                </span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-white/75 transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <ol className="mt-4 grid grid-cols-1 gap-3 border-t border-white/10 pt-4 text-xs sm:text-sm text-white/80 leading-relaxed md:grid-cols-2">
                {GAMATHON_GENERAL_RULES.map((rule, idx) => (
                  <li key={rule} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-bold text-[#FF2E88] tabular-data shrink-0 pt-0.5">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>
            </details>
          </section>
        )}
      </div>
    </main>
  );
}
