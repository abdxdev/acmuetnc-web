import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Calendar, Gamepad2, MapPin, Trophy } from "lucide-react";
import { getEventRegistrationHref } from "@/data/events";
import { getGamathonConfig } from "@/lib/gamathon-config";
import { PAST_EVENTS } from "@/data/past-events";
import { CopyLinkButton } from "@/components/copy-link-button";
import { GamathonCountdown } from "@/components/gamathon/gamathon-countdown";
import { OchiNavbar } from "@/components/ochi/navbar";
import { OchiMarquee } from "@/components/ochi/marquee";
import { OchiParallax } from "@/components/ochi/parallax";
import { OchiReady } from "@/components/ochi/ready";
import { OchiFooter } from "@/components/ochi/footer";

import { MAIN_ORIGIN } from "@/lib/domains";

export async function generateMetadata(): Promise<Metadata> {
  const { eventInfo, tournaments } = await getGamathonConfig();
  const count = tournaments.length;
  const description = `Gamathon 4.0 is live now at ACM Student Chapter — UET New Campus. Register across ${count} competitive gaming and campus brackets (${eventInfo.dateLabel}).`;
  return {
    title: "Events & Registrations | ACM Student Chapter — UET NC",
    description,
    alternates: {
      canonical: `${MAIN_ORIGIN}/events`,
    },
    openGraph: {
      title: "Events & Registrations | ACM Student Chapter — UET NC",
      description: `Register for Gamathon 4.0 (${count} brackets) and explore past ACM Student Chapter events at UET New Campus.`,
      url: `${MAIN_ORIGIN}/events`,
    },
  };
}

export default async function EventsDirectoryPage() {
  const { eventInfo, tournaments } = await getGamathonConfig();
  const tiles = tournaments.slice(0, 4);
  const remainingCount = Math.max(0, tournaments.length - tiles.length);

  return (
    <div className="min-h-screen flex flex-col bg-[#111111] text-[#F1F1F1]">
      <OchiNavbar />

      <main className="flex-1 pt-28 md:pt-36">
        <OchiParallax
          from="0%"
          to="18%"
          offset={["start start", "end start"]}
          className="ochi-px pb-10 overflow-hidden"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="ochi-heading text-[#F1F1F1]">Events</h1>
              <p className="mt-4 max-w-lg ochi-paragraph text-[#A3A3A3]">
                Gamathon 4.0 is open for registration now. More chapter events
                announce next semester.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#FF2E88]/45 bg-[#24196B]/60 px-4 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#FFC2A9]">
              <span className="h-2 w-2 rounded-full bg-[#34d399]" aria-hidden="true" />
              1 Live Event
            </span>
          </div>
        </OchiParallax>

        {/* Custom Full-Width Gamathon 4.0 Feature Card */}
        <section
          aria-label="Gamathon 4.0 featured event"
          className="ochi-px pb-20"
        >
          <article className="group relative overflow-hidden rounded-[24px] border border-white/20 bg-[linear-gradient(140deg,#342494_0%,#1D1554_52%,#110B33_100%)] shadow-2xl">
            {/* Top Sunset-to-Violet Accent Ribbon */}
            <div
              aria-hidden="true"
              className="h-1.5 w-full bg-gradient-to-r from-[#FFC2A9] via-[#FF2E88] to-[#7938B9]"
            />

            {/* Subtle Perspective Grid Backdrop */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 560"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
            >
              <g stroke="#ffffff" strokeWidth="1" fill="none">
                <line x1="0" y1="110" x2="1200" y2="70" />
                <line x1="0" y1="240" x2="1200" y2="210" />
                <line x1="0" y1="380" x2="1200" y2="360" />
                <line x1="200" y1="0" x2="140" y2="560" />
                <line x1="480" y1="0" x2="450" y2="560" />
                <line x1="760" y1="0" x2="770" y2="560" />
                <line x1="1040" y1="0" x2="1080" y2="560" />
              </g>
            </svg>

            <div className="relative z-10 grid grid-cols-1 gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:p-12">
              {/* Left 7 Cols: Title, Countdown, Quick Specs, Game Preview Strip & CTA */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF2E88] px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-white">
                    <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Registration Open · {eventInfo.shortDeadlineLabel}
                  </span>
                  <GamathonCountdown variant="compact" eventInfo={eventInfo} />
                </div>

                <div>
                  <h2 className="font-founders uppercase font-bold text-6xl sm:text-7xl xl:text-[96px] leading-[0.84] tracking-[-0.025em] text-white">
                    GAMATHON <span className="text-[#FF2E88]">4.0</span>
                  </h2>
                  <p className="mt-4 max-w-xl text-sm sm:text-base text-white/80 leading-relaxed">
                    ACM UET NC&apos;s flagship inter-university gaming arena —{" "}
                    {tournaments.length} tournaments across mobile,
                    console, racing, and campus games.
                  </p>
                </div>

                {/* Tight 3-Item Spec Row */}
                <div className="flex flex-wrap gap-x-6 gap-y-2.5 text-xs sm:text-sm text-white/85">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-[#FFC2A9]" aria-hidden="true" />
                    {eventInfo.dateLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#FF8B9A]" aria-hidden="true" />
                    {eventInfo.shortVenue}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Trophy className="h-4 w-4 text-[#FF2E88]" aria-hidden="true" />
                    {tournaments.length} Competitive Brackets
                  </span>
                </div>

                {/* Quick Game Cover Preview Strip */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {tiles.map((game) => (
                    <Link
                      key={game.id}
                      href={getEventRegistrationHref(game)}
                      className="group/tile relative aspect-[16/10] overflow-hidden rounded-[10px] border border-white/15 bg-[#120B33] transition-transform duration-300 hover:-translate-y-0.5 hover:border-[#FF2E88]"
                    >
                      <Image
                        src={game.image}
                        alt={game.name}
                        fill
                        sizes="(max-width: 640px) 45vw, 140px"
                        className="object-cover transition-transform duration-500 group-hover/tile:scale-108"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent"
                      />
                      {game.sponsored && (
                        <span className="absolute top-1.5 right-1.5 rounded-full bg-gradient-to-r from-[#FDB913] to-[#FF8B3D] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-[#18104a]">
                          Sponsored
                        </span>
                      )}
                      <span className="absolute bottom-1.5 left-2 right-2 truncate font-neue text-[11px] font-semibold uppercase tracking-wide text-white">
                        {game.shortName}
                      </span>
                    </Link>
                  ))}

                  <Link
                    href="/gamathon#brackets"
                    className="col-span-2 sm:col-span-1 flex flex-col items-center justify-center rounded-[10px] border border-dashed border-[#FFC2A9]/45 bg-white/5 px-3 py-3 text-center transition-colors hover:border-[#FF2E88] hover:bg-[#FF2E88]/15"
                  >
                    <span className="font-founders text-2xl font-bold text-[#FFC2A9] leading-none">
                      +{remainingCount}
                    </span>
                    <span className="mt-1 font-neue text-[10px] font-semibold uppercase tracking-wider text-white/80">
                      All Brackets
                    </span>
                  </Link>
                </div>

                {/* Primary Actions */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/gamathon"
                    className="inline-flex h-12 items-center gap-2.5 rounded-full bg-gradient-to-r from-[#FF2E88] to-[#9A46FF] px-7 font-neue text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-[0_8px_28px_rgba(255,46,136,0.38)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(255,46,136,0.52)]"
                  >
                    <span>Enter Gamathon 4.0 Arena</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <CopyLinkButton
                    path="/gamathon"
                    label="Copy Arena Link"
                    variant="arena"
                  />
                </div>
              </div>

              {/* Right 5 Cols: Custom Gamathon Hardware & Stage Visual Composition */}
              <div className="lg:col-span-5 relative flex flex-col items-center justify-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(255,46,136,0.35)_0%,rgba(121,56,185,0.18)_45%,transparent_72%)] blur-2xl"
                />
                <OchiParallax
                  from="-10%"
                  to="10%"
                  offset={["start end", "end start"]}
                  className="relative w-full max-w-[480px]"
                  innerClassName="relative w-full aspect-[4/3] flex items-center justify-center"
                >
                  <Image
                    src="/gamathon/hero-hardware.png"
                    alt="Gamathon 4.0 gaming console and controller arena artwork"
                    fill
                    priority
                    sizes="(max-width: 1024px) 92vw, 460px"
                    className="object-contain drop-shadow-[0_24px_40px_rgba(10,5,35,0.8)] transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-[1.04]"
                  />
                </OchiParallax>
              </div>
            </div>
          </article>
        </section>

        {/* Past Events */}
        <section aria-labelledby="past-events-heading" className="ochi-px pb-24">
          <div className="mb-8 flex items-end justify-between gap-4 border-b border-white/10 pb-5">
            <h2
              id="past-events-heading"
              className="font-founders uppercase font-bold text-4xl sm:text-5xl leading-[0.9] tracking-[-0.02em] text-[#F1F1F1]"
            >
              Past Events
            </h2>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
              {PAST_EVENTS.length} completed
            </span>
          </div>

          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PAST_EVENTS.map((event) => (
              <li key={event.id}>
                <article className="group flex h-full flex-col overflow-hidden rounded-[16px] border border-white/10 bg-[#181818] transition-colors duration-300 hover:border-white/25">
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#0d0d0d]">
                    <Image
                      src={event.image}
                      alt={event.title}
                      fill
                      sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 31vw"
                      className="object-cover grayscale-[35%] transition-all duration-500 group-hover:scale-105 group-hover:grayscale-0"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F1F1F1] backdrop-blur">
                      {event.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <h3 className="font-neue text-lg font-semibold leading-snug text-[#F1F1F1]">
                      {event.title}
                    </h3>
                    <p className="line-clamp-3 text-sm leading-relaxed text-[#A3A3A3]">
                      {event.description}
                    </p>
                    <div className="mt-auto flex flex-col gap-1.5 pt-2 text-xs text-[#A3A3A3]">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {event.date ? (
                          <time dateTime={event.date}>{event.dateLabel}</time>
                        ) : (
                          event.dateLabel
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {event.venue}
                      </span>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>

        <OchiMarquee title="gamathon 4.0 · 22 dec" />
        <OchiReady
          phrases={["Ready", "to", "compete?"]}
          primaryCta={{ href: "/gamathon", title: "enter gamathon arena", variant: "dark" }}
          secondaryCta={{ href: "/contact", title: "ask the chapter", variant: "outline-dark" }}
        />
      </main>

      <OchiFooter />
    </div>
  );
}
