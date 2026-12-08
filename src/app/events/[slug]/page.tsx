import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Check, MapPin, Trophy, Users } from "lucide-react";
import { getEventRegistrationHref, type ChapterEvent } from "@/data/events";
import { getGamathonConfig } from "@/lib/gamathon-config";
import { formatPkr } from "@/lib/utils";
import { EventRegistrationForm } from "@/components/event-registration-form";
import { CopyLinkButton } from "@/components/copy-link-button";
import { OchiNavbar } from "@/components/ochi/navbar";
import { OchiFooter } from "@/components/ochi/footer";
import { Rounded } from "@/components/ochi/rounded-button";
import { MAIN_ORIGIN } from "@/lib/domains";
import {
  buildBreadcrumbJsonLd,
  buildTournamentEventJsonLd,
  serializeJsonLd,
} from "@/lib/seo";

const PLACEHOLDER_SLUG = "__placeholder__";
const CHAPTER_EVENTS: ChapterEvent[] = [];

export function generateStaticParams() {
  if (CHAPTER_EVENTS.length === 0) {
    return [{ slug: PLACEHOLDER_SLUG }];
  }
  return CHAPTER_EVENTS.map((ev) => ({ slug: ev.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (slug === PLACEHOLDER_SLUG) {
    return { title: "Event Not Found | ACM UET NC" };
  }
  const ev = CHAPTER_EVENTS.find((item) => item.slug === slug);
  if (!ev) return { title: "Event Not Found | ACM UET NC" };

  const canonical = `${MAIN_ORIGIN}/events/${ev.slug}`;
  return {
    title: `${ev.name} Registration | ACM Student Chapter — UET NC`,
    description: `${ev.subtitle}. ${ev.feeNote}`,
    alternates: { canonical },
    openGraph: {
      title: `${ev.name} Registration | ACM UET NC`,
      description: `${ev.subtitle}. ${ev.feeNote}`,
      url: canonical,
      images: ev.image ? [{ url: ev.image, alt: ev.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${ev.name} Registration | ACM UET NC`,
      description: `${ev.subtitle}. ${ev.feeNote}`,
      images: ev.image ? [ev.image] : undefined,
    },
  };
}

export default async function EventRegistrationPage({
  params,
}: PageProps<"/events/[slug]">) {
  const { slug } = await params;
  if (slug === PLACEHOLDER_SLUG) notFound();
  const ev = CHAPTER_EVENTS.find((item) => item.slug === slug);
  if (!ev) notFound();
  const { payment } = await getGamathonConfig();

  const currentHref = getEventRegistrationHref(ev);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", url: `${MAIN_ORIGIN}/` },
    { name: "Events", url: `${MAIN_ORIGIN}/events` },
    { name: ev.name, url: `${MAIN_ORIGIN}/events/${ev.slug}` },
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#111111] text-[#F1F1F1]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildTournamentEventJsonLd(ev)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(breadcrumbJsonLd),
        }}
      />
      <OchiNavbar />

      <main className="flex-1 pt-28 pb-24">
        <div className="ochi-px">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/events"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#A3A3A3] transition-colors hover:text-[#FF6B1A]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>All Chapter Events</span>
            </Link>

            <CopyLinkButton path={currentHref} label="Copy Event Form Link" />
          </div>

          {/* Quick Program Switcher in Ochi Rounded Pills */}
          <nav
            aria-label="Chapter event registration links"
            className="mt-6 flex flex-wrap gap-2"
          >
            {CHAPTER_EVENTS.map((item) => {
              const active = item.slug === ev.slug;
              return (
                <Link
                  key={item.id}
                  href={getEventRegistrationHref(item)}
                  aria-current={active ? "page" : undefined}
                  className={`group inline-flex rounded-full border transition-colors duration-300 ${active
                      ? "border-[#FF6B1A] bg-[#FF6B1A] text-[#111111]"
                      : "border-[rgba(241,241,241,0.28)] bg-transparent text-[#D4D4D4] hover:border-[#F1F1F1] hover:text-[#111111]"
                    }`}
                >
                  <Rounded
                    className="py-1.5"
                    backgroundColor={active ? "#FF6B1A" : "#F1F1F1"}
                  >
                    <span className="relative z-10 px-4 py-0.5 font-neue text-xs font-medium uppercase tracking-wider">
                      {item.shortName}
                    </span>
                  </Rounded>
                </Link>
              );
            })}
          </nav>

          {/* Dedicated Event Banner & Registration Form */}
          <div className="mt-8 overflow-hidden rounded-[20px] border border-[rgba(241,241,241,0.2)] bg-[#181818]">
            <div className="grid grid-cols-1 lg:grid-cols-[420px_minmax(0,1fr)] border-b border-[rgba(241,241,241,0.18)]">
              <div className="relative min-h-[240px] lg:min-h-[320px] bg-[#111111]">
                <Image
                  src={ev.image}
                  alt={ev.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 420px"
                  className="object-cover"
                />
              </div>

              <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div>
                  <h1 className="font-founders uppercase text-4xl sm:text-6xl text-[#F1F1F1] leading-[0.95] tracking-[-0.015em]">
                    {ev.name}
                  </h1>
                  <p className="mt-3 ochi-small text-[#A3A3A3] leading-relaxed">
                    {ev.subtitle}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5 text-xs text-[#D4D4D4]">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-[#FF6B1A]" aria-hidden="true" />
                      {ev.dateLabel}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-[#FF6B1A]" aria-hidden="true" />
                      {ev.venue}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-[#FF6B1A]" aria-hidden="true" />
                      {ev.formatLabel}
                    </span>
                    {ev.prizePoolOrPerks && (
                      <span className="inline-flex items-center gap-1.5">
                        <Trophy className="h-4 w-4 text-[#FF6B1A]" aria-hidden="true" />
                        {ev.prizePoolOrPerks}
                      </span>
                    )}
                  </div>
                </div>

                <div className="border-t border-[rgba(241,241,241,0.16)] pt-4">
                  <div className="flex items-center gap-2 mb-2.5">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#FF6B1A]"
                    />
                    <p className="font-neue text-xs uppercase tracking-wider text-[#F1F1F1]">
                      Program Rules &amp; Admission
                    </p>
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#A3A3A3] leading-relaxed">
                    {ev.rules.map((rule) => (
                      <li key={rule} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF6B1A]"
                          aria-hidden="true"
                        />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 lg:p-10">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-founders uppercase text-3xl text-[#F1F1F1] leading-none">
                  Official Registration Form
                </h2>
                <span className="font-mono text-xs font-semibold text-[#FF6B1A] tabular-data">
                  {ev.feePkr === 0 ? "FREE TRACKS AVAILABLE" : formatPkr(ev.feePkr)}
                </span>
              </div>

              <EventRegistrationForm
                key={ev.id}
                event={ev}
                payment={payment}
                showPassPreview
                variant="ochi"
              />
            </div>
          </div>
        </div>
      </main>

      <OchiFooter />
    </div>
  );
}
