import { ALL_REGISTERABLE_EVENTS, GAMATHON_EVENT_INFO } from "@/data/events";

/**
 * Event-wise structure for the admin console.
 *
 *  Program (Event) = the umbrella chapter event a registration belongs to
 *                    (`category` in the database: "gamathon", "hackathon", ...).
 *                    Shown as the top-level event switcher.
 *  Bracket / Game  = one sub-category inside an event (e.g. PUBG, Tekken 7,
 *                    FIFA inside Gamathon 4.0, or tracks/sessions inside
 *                    future events). Shown in the left rail and as grouped lists.
 *
 * To add a new event later, add it to `UPCOMING_CHAPTER_EVENTS` (included in
 * `ALL_REGISTERABLE_EVENTS`) in `src/data/events.ts` with its `category`. It
 * appears in the top-level Events switcher automatically; add a
 * `KNOWN_PROGRAMS` entry below only if you want custom naming/colour.
 */

export interface ProgramMeta {
  id: string;
  label: string;
  shortLabel: string;
  /** Plural label for the sub-categories inside this event (e.g. "Games", "Tracks"). */
  subLabel: string;
  /** Singular label for grouping controls (e.g. "game", "track"). */
  subSingular: string;
  accent: string;
  tagline: string;
  statusHref: (passCode: string) => string;
}

const genericStatusHref = (passCode: string) =>
  `/status?code=${encodeURIComponent(passCode)}`;

const KNOWN_PROGRAMS: Record<string, Omit<ProgramMeta, "id">> = {
  gamathon: {
    label: "Gamathon 4.0",
    shortLabel: "Gamathon",
    subLabel: "Games",
    subSingular: "game",
    accent: "#FF2E88",
    tagline: `${GAMATHON_EVENT_INFO.shortDateLabel} · ${GAMATHON_EVENT_INFO.shortVenue}`,
    statusHref: (passCode) =>
      `/gamathon/status?code=${encodeURIComponent(passCode)}`,
  },
  hackathon: {
    label: "Hackathon",
    shortLabel: "Hackathon",
    subLabel: "Tracks",
    subSingular: "track",
    accent: "#9A46FF",
    tagline: "Chapter hackathon",
    statusHref: genericStatusHref,
  },
  octoberfest: {
    label: "Octoberfest",
    shortLabel: "Octoberfest",
    subLabel: "Tracks",
    subSingular: "track",
    accent: "#FF6B1A",
    tagline: "Open-source hack day",
    statusHref: genericStatusHref,
  },
  workshops: {
    label: "Workshops",
    shortLabel: "Workshops",
    subLabel: "Sessions",
    subSingular: "session",
    accent: "#6F8FFF",
    tagline: "Hands-on chapter workshops",
    statusHref: genericStatusHref,
  },
};

function titleCase(raw: string): string {
  const cleaned = raw.replace(/[-_]+/g, " ").trim();
  if (!cleaned) return "Event";
  return cleaned.replace(/\b\w/g, (c) => c.toUpperCase());
}

export function getProgramMeta(category: string): ProgramMeta {
  const known = KNOWN_PROGRAMS[category];
  if (known) return { id: category, ...known };

  const label = titleCase(category);
  return {
    id: category,
    label,
    shortLabel: label,
    subLabel: "Categories",
    subSingular: "category",
    accent: "#FF6B1A",
    tagline: "",
    statusHref: genericStatusHref,
  };
}

export interface BracketMeta {
  id: string;
  programId: string;
  name: string;
  accent: string;
  detail: string;
  order: number;
}

export const CATALOG_BRACKETS: BracketMeta[] = ALL_REGISTERABLE_EVENTS.map(
  (event, order) => ({
    id: event.id,
    programId: event.category,
    name: event.shortName,
    accent: event.accentHex,
    detail: event.formatLabel,
    order,
  })
);

const BRACKET_BY_ID = new Map(CATALOG_BRACKETS.map((b) => [b.id, b]));

/** Program ids in catalog order, so empty-but-planned events still get a tab. */
export const CATALOG_PROGRAM_IDS: string[] = Array.from(
  new Set(CATALOG_BRACKETS.map((b) => b.programId))
);

/**
 * Resolves display data for a registration's event. Falls back to what the
 * registration itself carries so retired / renamed events never disappear.
 */
export function getBracketMeta(reg: {
  eventId: string;
  eventName: string;
  category: string;
}): BracketMeta {
  const fromCatalog = BRACKET_BY_ID.get(reg.eventId);
  if (fromCatalog) return fromCatalog;

  return {
    id: reg.eventId,
    programId: reg.category,
    name: reg.eventName,
    accent: getProgramMeta(reg.category).accent,
    detail: "",
    order: 1000,
  };
}
