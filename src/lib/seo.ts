import { CHAPTER_CONTACT_EMAIL } from "@/data/contact";
import type { ChapterEvent, GamathonEventInfo } from "@/data/events";
import { emptyGamathonEventInfo } from "@/lib/gamathon-config-types";
import { hierarchyData } from "@/data/hierarchy";
import { GAMATHON_ORIGIN, MAIN_ORIGIN } from "@/lib/domains";

export const SITE_NAME = "ACM Student Chapter — UET New Campus";
export const SITE_SHORT_NAME = "ACM UET NC";
export const SITE_TAGLINE =
  "Official ACM Student Chapter at UET Lahore — New Campus (KSK), Term 2026–27.";

export const DEFAULT_KEYWORDS = [
  "ACM UET New Campus",
  "ACM UET NC",
  "ACM Student Chapter UET Lahore",
  "UET New Campus KSK",
  "UET Lahore Kala Shah Kaku",
  "Gamathon 4.0",
  "Gamathon UET New Campus",
  "UET gaming tournament",
  "PUBG Mobile Campus Clash UET",
  "Tekken 7 tournament Lahore",
  "FIFA tournament UET",
  "computer science society UET",
  "student tech society Pakistan",
  "acmuetnc",
];

export const GAMATHON_KEYWORDS = [
  "Gamathon 4.0",
  "Gamathon UET New Campus",
  "ACM UET NC Gamathon",
  "PUBG Mobile tournament UET",
  "Tekken 7 tournament UET Lahore",
  "FIFA tournament Lahore",
  "BLUR LAN racing tournament",
  "Table Tennis tournament UET",
  "Chess tournament UET New Campus",
  "Ludo tournament UET",
  "Scavenger Hunt UET New Campus",
  "university esports Pakistan",
];

/** Safe JSON-LD serializer that escapes `<` so script tags can never be closed prematurely. */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    alternateName: ["ACM UET NC", "ACM UET New Campus", "ACM Student Chapter UET NC"],
    url: MAIN_ORIGIN,
    logo: `${MAIN_ORIGIN}/brand/color-transparent-bg-white-text.png`,
    email: CHAPTER_CONTACT_EMAIL,
    description:
      "Official Association for Computing Machinery (ACM) Student Chapter at University of Engineering and Technology (UET) Lahore — New Campus (Kala Shah Kaku). Hosting Gamathon 4.0, hackathons, workshops, and computing initiatives.",
    sameAs: [
      hierarchyData.meta.instagram,
      "https://github.com/acmuetnc/acmuetnc-website",
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: "Department of Computer Science, UET Lahore — New Campus (KSK)",
      addressLocality: "Kala Shah Kaku, Sheikhupura",
      addressRegion: "Punjab",
      addressCountry: "PK",
    },
    parentOrganization: {
      "@type": "CollegeOrUniversity",
      name: "University of Engineering and Technology, Lahore — New Campus",
    },
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: SITE_SHORT_NAME,
    url: MAIN_ORIGIN,
    inLanguage: "en",
  };
}

export function buildGamathonEventJsonLd(config?: {
  eventInfo: GamathonEventInfo;
  tournaments: ChapterEvent[];
}) {
  const eventInfo = config?.eventInfo ?? emptyGamathonEventInfo();
  const tournaments = config?.tournaments ?? [];

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: "Gamathon 4.0 — ACM Student Chapter UET New Campus",
    description: `Annual competitive gaming and esports festival hosted by ACM Student Chapter — UET New Campus featuring ${tournaments.map((t) => t.name).join(", ")}.`,
    startDate: eventInfo.targetIso,
    endDate: eventInfo.targetIso
      ? eventInfo.targetIso.replace(/T\d{2}:\d{2}:\d{2}/, "T18:00:00")
      : undefined,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    url: `${GAMATHON_ORIGIN}/`,
    image: [`${GAMATHON_ORIGIN}/gamathon/opengraph-image`],
    location: {
      "@type": "Place",
      name: eventInfo.venue,
      address: {
        "@type": "PostalAddress",
        streetAddress: "UET Lahore New Campus, Kala Shah Kaku",
        addressLocality: "Sheikhupura",
        addressRegion: "Punjab",
        addressCountry: "PK",
      },
    },
    organizer: {
      "@type": "Organization",
      name: SITE_NAME,
      url: MAIN_ORIGIN,
    },
    subEvent: tournaments.map((game) => ({
      "@type": "Event",
      name: `${game.name} — Gamathon 4.0`,
      url: `${GAMATHON_ORIGIN}/${game.slug}`,
      startDate: eventInfo.targetIso,
      offers: {
        "@type": "Offer",
        price: game.feePkr,
        priceCurrency: "PKR",
        availability: game.feeIsTbd
          ? "https://schema.org/PreOrder"
          : "https://schema.org/InStock",
        url: `${GAMATHON_ORIGIN}/${game.slug}`,
      },
    })),
  };
}

export function buildTournamentEventJsonLd(
  game: ChapterEvent,
  eventInfo: GamathonEventInfo = emptyGamathonEventInfo()
) {
  const isGamathon = game.category === "gamathon";
  const url = isGamathon
    ? `${GAMATHON_ORIGIN}/${game.slug}`
    : `${MAIN_ORIGIN}/events/${game.slug}`;
  const imageUrl = game.image.startsWith("http")
    ? game.image
    : `${isGamathon ? GAMATHON_ORIGIN : MAIN_ORIGIN}${game.image}`;

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: isGamathon ? `${game.name} — Gamathon 4.0` : game.name,
    description: `${game.subtitle}. ${game.formatLabel}. ${game.feeNote}`,
    startDate: eventInfo.targetIso,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    url,
    image: [imageUrl],
    location: {
      "@type": "Place",
      name: game.venue,
      address: {
        "@type": "PostalAddress",
        streetAddress: "UET Lahore New Campus, Kala Shah Kaku",
        addressLocality: "Sheikhupura",
        addressRegion: "Punjab",
        addressCountry: "PK",
      },
    },
    organizer: {
      "@type": "Organization",
      name: SITE_NAME,
      url: MAIN_ORIGIN,
    },
    offers: {
      "@type": "Offer",
      price: game.feePkr,
      priceCurrency: "PKR",
      availability: game.feeIsTbd
        ? "https://schema.org/PreOrder"
        : "https://schema.org/InStock",
      url,
    },
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
