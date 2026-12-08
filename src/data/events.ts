export type RegistrationMode = "solo" | "duo" | "squad";
export type EventCategory =
  | "gamathon"
  | "hackathon"
  | "octoberfest"
  | "workshops"
  | (string & {});

export interface PaymentTreasuryConfig {
  /** Official payment QR PNG */
  qrImagePath: string;
  providerName: string;
  accountTitle: string;
  accountNumber: string;
  treasurerNote: string;
  isPlaceholder: boolean;
}

export interface RegistrationTrackOption {
  id: string;
  label: string;
  feePkr: number;
  note?: string;
}

export interface EventRuleBook {
  pdfHref: string;
  pdfFilename: string;
}

export interface ChapterEvent {
  id: string;
  slug: string;
  category: EventCategory;
  name: string;
  shortName: string;
  subtitle: string;
  dateLabel: string;
  venue: string;
  formatLabel: string;
  teamMode: RegistrationMode;
  minTeamSize: number;
  maxTeamSize: number;
  feePkr: number;
  feeNote: string;
  feeIsConfigurablePlaceholder: boolean;
  feeIsTbd?: boolean;
  sponsored?: boolean;
  interUniversity: boolean;
  eligibilityLabel: string;
  prizePoolOrPerks: string;
  spotsLabel: string;
  accentHex: string;
  image: string;
  highlights: string[];
  rules: string[];
  ruleBook?: EventRuleBook;
  tracks?: RegistrationTrackOption[];
  whatsappGroupUrl?: string;
  requiresGameTag?: boolean;
  gameTagLabel?: string;
  gameTagPlaceholder?: string;
}

export const UET_NEW_CAMPUS_LABEL =
  "University of Engineering and Technology, New Campus (KSK)";

export interface GamathonEventInfo {
  targetIso: string;
  dateLabel: string;
  shortDateLabel: string;
  registrationDeadlineIso?: string;
  registrationDeadlineLabel: string;
  shortDeadlineLabel: string;
  venue: string;
  shortVenue: string;
  whatsappGroupUrl: string;
  stallsAllowed: boolean;
  stallsContactPhone: string;
  stallsHeadline: string;
  stallsDescription: string;
}

export const GAMATHON_EVENT_INFO: GamathonEventInfo = {
  targetIso: "2026-12-22T09:00:00+05:00",
  dateLabel: "22 December 2026 · 9:00 AM",
  shortDateLabel: "22 DEC · 9:00 AM",
  registrationDeadlineIso: "2026-12-19",
  registrationDeadlineLabel: "19 December 2026",
  shortDeadlineLabel: "Last Date: 19 Dec",
  venue: "Dept. of Computer Science · UET New Campus",
  shortVenue: "Dept. of CS · UET-NC",
  whatsappGroupUrl: "https://chat.whatsapp.com/Blap6WMqrlrACwQ04UlSzB",
  stallsAllowed: true,
  stallsContactPhone: "+92 329 8519169",
  stallsHeadline: "Stalls Are Welcome at Gamathon 4.0",
  stallsDescription:
    "Want to set up a food, snacks, gaming merch, art, or tech stall on 22 December at Dept. of Computer Science · UET New Campus? Student businesses and external vendors are welcome — reach out directly to reserve your stall space.",
};

export const PAYMENT_TREASURY: PaymentTreasuryConfig = {
  qrImagePath: "/payments/payment-qr.png",
  providerName: "NayaPay",
  accountTitle: "MUHAMMAD ABDULLAH FEROZ",
  accountNumber: "+92 321 870 8019",
  treasurerNote:
    "Scan the NayaPay QR or transfer to the number above, then upload a clear screenshot showing the Transaction ID (TID) and amount.",
  isPlaceholder: false,
};



export function slugifyGameSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

type GamathonTournamentInput = Omit<
  ChapterEvent,
  "id" | "slug" | "category" | "shortName"
>;

function defineGamathonTournament(input: GamathonTournamentInput): ChapterEvent {
  const slug = slugifyGameSlug(input.name);
  return {
    ...input,
    id: `gamathon-${slug}`,
    slug,
    category: "gamathon",
    shortName: input.name,
  };
}

export const GAMATHON_TOURNAMENTS: ChapterEvent[] = [
  defineGamathonTournament({
    name: "PUBG Mobile",
    subtitle: "PUBG Mobile Campus Clash · 4-Player Squad TPP Showdown",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "4-Player Squad · TPP · Mobile Phones Only",
    teamMode: "squad",
    minTeamSize: 4,
    maxTeamSize: 4,
    feePkr: 0,
    feeNote: "Free — Active UET New Campus (KSK) Students (No payment required)",
    feeIsConfigurablePlaceholder: false,
    sponsored: true,
    interUniversity: false,
    eligibilityLabel: "UET-NC Active Students",
    prizePoolOrPerks: "Up to $100",
    spotsLabel: "16–22+ Squads",
    accentHex: "#FF2E88",
    image: "/gamathon/covers/pubg-squad.jpg",
    highlights: [
      "Official PUBG Mobile Campus Clash for active UET New Campus (KSK) students",
      "Squad registration pass locked immediately on submission — mobile phones only (Android/iOS)",
      "Combined placement (10–1 pts) and elimination (1 pt/kill) scoring across qualifiers and Grand Finals",
    ],
    rules: [
      "Registration & Eligibility: Active UET New Campus (KSK) students only (alumni not eligible). Submit a valid UET registration number and PUBG Mobile UID (locked after registration) and play personally.",
      "In-Game Rules: 4-player Squad TPP on mobile phones only (Android/iOS) — emulators, tablets/iPads, hacks, exploits, teaming, account sharing, and modified files are strictly prohibited.",
      "Scoring: Placement points (1st = 10, 2nd = 6, 3rd = 5, 4th = 4, 5th = 3, 6th = 2, 7th–8th = 1, 9th–16th = 0) + 1 point per elimination.",
      "Disconnections do not automatically entitle a team to a rematch; admin decisions are final. For PUBG queries contact Ali Zohaib (PUBG Mobile Ambassador): +92 323 7563977.",
    ],
    ruleBook: {
      pdfHref: "/gamathon/rulebooks/gamathon-4-pubg-rulebook.pdf",
      pdfFilename: "Gamathon-4.0-PUBG-Campus-Clash-Rule-Book.pdf",
    },
    requiresGameTag: true,
    gameTagLabel: "PUBG Character UID",
    gameTagPlaceholder: "e.g. 5148293012 (digits only)",
  }),
  defineGamathonTournament({
    name: "Tekken 7",
    subtitle: "1v1 Single-Elimination Console Arena on 120Hz Displays",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "1v1 · Single Elimination · 1 Game (First to 3 Rounds)",
    teamMode: "solo",
    minTeamSize: 1,
    maxTeamSize: 1,
    feePkr: 400,
    feeNote: "PKR 400 / player · NayaPay QR + screenshot proof",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "UET-NC & Visiting Students",
    prizePoolOrPerks: "PKR 5,000",
    spotsLabel: "64 Player Bracket",
    accentHex: "#8B3DFF",
    image: "/gamathon/covers/tekken-7.jpg",
    highlights: [
      "1v1 single-elimination bracket — every match (including final) is one game, first to 3 rounds",
      "Organizers provide consoles, 120Hz displays, and controllers (approved BYO fightstick/controller permitted)",
      "Blind character pick available on request before the selection screen",
    ],
    rules: [
      "1v1 single elimination: every match (final included) is 1 game, Best of 5 rounds (first to 3 rounds), 60-second timer, random stage.",
      "Any character available on the event console is allowed; character is locked for the full game and blind pick may be requested.",
      "Turbo, macro, and programmable-button functions are banned; pausing during a round forfeits that round.",
      "Report to the Tekken 7 desk 30 minutes before your match with student ID (CNIC for visitors) and pass; 10-min lateness forfeits by walkover.",
    ],
    ruleBook: {
      pdfHref: "/gamathon/rulebooks/gamathon-4-tekken-7-rulebook.pdf",
      pdfFilename: "Gamathon-4.0-Tekken-7-Rule-Book.pdf",
    },
    requiresGameTag: true,
    gameTagLabel: "Main Fighter / Gamer Tag",
    gameTagPlaceholder: "e.g. Kazuya · LahoreFGC_Zain",
  }),
  defineGamathonTournament({
    name: "FIFA",
    subtitle: "1v1 Head-to-Head Knockout · Kick-Off Mode",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "1v1 · Knockout · Kick-Off (5-Min Halves)",
    teamMode: "solo",
    minTeamSize: 1,
    maxTeamSize: 1,
    feePkr: 400,
    feeNote: "PKR 400 / player · NayaPay QR + screenshot proof",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "UET-NC & Visiting Students",
    prizePoolOrPerks: "PKR 4,000",
    spotsLabel: "64 Player Bracket",
    accentHex: "#1452D6",
    image: "/gamathon/covers/fifa.jpg",
    highlights: [
      "1v1 knockout played in Kick-Off mode with standard club teams and 5-minute halves",
      "Level at full time goes straight to extra time and then penalties",
      "Both players may pick the same club; home and away decided by coin toss",
    ],
    rules: [
      "1v1 knockout in Kick-Off mode: 5-minute halves, Normal speed, latest console squads, injuries/offsides/bookings ON; extra time then penalties if tied.",
      "Standard club teams only — national teams, custom/created squads, Icons, and classic/all-star teams are not allowed.",
      "Max 3 pauses per player (1 minute total), only when the ball is out of play or after a goal; pausing during an opponent's attack gives a free kick or match forfeit.",
      "Personal controllers require referee approval; turbo and macro functions are banned.",
    ],
    ruleBook: {
      pdfHref: "/gamathon/rulebooks/gamathon-4-fifa-rulebook.pdf",
      pdfFilename: "Gamathon-4.0-FIFA-Rule-Book.pdf",
    },
    requiresGameTag: true,
    gameTagLabel: "Preferred Club & Gamer Tag",
    gameTagPlaceholder: "e.g. Real Madrid · HamzaFC",
  }),
  defineGamathonTournament({
    name: "BLUR",
    subtitle: "Solo Arcade Combat Racing on LAN Rigs",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "Solo · Groups of 5 · 2 Rounds (3 Races / Round)",
    teamMode: "solo",
    minTeamSize: 1,
    maxTeamSize: 1,
    feePkr: 350,
    feeNote: "PKR 350 / player · NayaPay QR + screenshot proof",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "UET-NC & Visiting Students",
    prizePoolOrPerks: "PKR 4,000",
    spotsLabel: "48 Racers",
    accentHex: "#E11D48",
    image: "/gamathon/covers/blur.jpg",
    highlights: [
      "2 rounds: Round 1 group stage (groups of 5) followed by Round 2 championship final",
      "3 races per round across 3 different car categories and 3 tracks — same settings for every racer",
      "Points per race (5 / 4 / 3 / 2 / 1 / DNF 0) with full power-ups and combat racing enabled",
    ],
    rules: [
      "2 rounds (Group Stage → Final): players race in groups of 5 (random draw), 3 races per round across 3 organizer-chosen car categories and tracks; only group winners advance.",
      "Points per race: 1st = 5, 2nd = 4, 3rd = 3, 4th = 2, 5th = 1, DNF = 0. Ties broken by better finish in the round's final race.",
      "Power-ups are ON — shunting, ramming, and firing power-ups are allowed; pick any rig car within the set category.",
      "1-minute control check before first race; restarts only for hardware/game faults before Lap 1 completes; leaving early scores 0.",
    ],
    ruleBook: {
      pdfHref: "/gamathon/rulebooks/gamathon-4-blur-rulebook.pdf",
      pdfFilename: "Gamathon-4.0-BLUR-Rule-Book.pdf",
    },
    requiresGameTag: true,
    gameTagLabel: "Racer Tag",
    gameTagPlaceholder: "e.g. DriftKing_KSK",
  }),
  defineGamathonTournament({
    name: "Table Tennis",
    subtitle: "Singles Knockout Tournament — Fast-Paced Campus Rally Action",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "1v1 Singles · Best of 3 Sets (11 Points)",
    teamMode: "solo",
    minTeamSize: 1,
    maxTeamSize: 1,
    feePkr: 250,
    feeNote: "PKR 250 / player · NayaPay QR + screenshot proof",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "UET-NC & Visiting Students",
    prizePoolOrPerks: "PKR 2,000",
    spotsLabel: "48 Players",
    accentHex: "#0EA5E9",
    image: "/gamathon/covers/table-tennis.jpg",
    highlights: [
      "Regulation tables, ITTF-standard 3-star balls, and referee-officiated matches",
      "Best-of-3 sets in knockouts, Best-of-5 in semifinals and finals",
      "Paddles provided at the desk (BYO approved rackets welcome)",
    ],
    rules: [
      "Standard 11-point sets with 2-point deuce margin; alternate serves every 2 points.",
      "Players must report within 10 minutes of match call or forfeit.",
      "Upload NayaPay payment screenshot to confirm bracket slot.",
    ],
  }),
  defineGamathonTournament({
    name: "Chess",
    subtitle: "Over-the-Board Rapid · FIDE Laws of Chess",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "1v1 · 5-Round Swiss · 10+0 Rapid Clock",
    teamMode: "solo",
    minTeamSize: 1,
    maxTeamSize: 1,
    feePkr: 250,
    feeNote: "PKR 250 / player · NayaPay QR + screenshot proof",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "All Universities & Campus",
    prizePoolOrPerks: "PKR 1,500",
    spotsLabel: "48 Boards",
    accentHex: "#D97706",
    image: "/gamathon/covers/chess.jpg",
    highlights: [
      "5-round Swiss format — everyone plays all 5 rounds, nobody is knocked out",
      "10+0 rapid over-the-board play under FIDE Laws of Chess with boards & clocks provided",
      "Tie-breaks: Buchholz Cut 1, Buchholz, Sonneborn-Berger, then Direct Encounter",
    ],
    rules: [
      "5-round Swiss at 10+0 rapid (no increment); Win = 1, Draw = ½, Loss = 0, Bye = 1. Tie-breaks: Buchholz Cut 1 → Buchholz → Sonneborn-Berger → Direct encounter.",
      "FIDE touch-move applies (say \"I adjust\" before adjusting); press the clock with the same hand that moved.",
      "1st completed illegal move gives opponent +2 minutes; 2nd illegal move in the same game loses immediately.",
      "Phones and electronic devices must be switched off and kept away from the board; arriving 10+ minutes late forfeits the round.",
    ],
    ruleBook: {
      pdfHref: "/gamathon/rulebooks/gamathon-4-chess-rulebook.pdf",
      pdfFilename: "Gamathon-4.0-Chess-Rule-Book.pdf",
    },
    requiresGameTag: true,
    gameTagLabel: "Chess.com / Lichess Handle (Optional Rating)",
    gameTagPlaceholder: "e.g. Bilal_1650 or Unrated",
  }),
  defineGamathonTournament({
    name: "Ludo (Solo)",
    subtitle: "4-Player Knockout Tables · Gamathon House Rules",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "1v1v1v1 Solo · Knockout Tables · 25-Min Limit",
    teamMode: "solo",
    minTeamSize: 1,
    maxTeamSize: 1,
    feePkr: 250,
    feeNote: "PKR 250 / player · NayaPay QR + screenshot proof",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "UET-NC & Visiting Students",
    prizePoolOrPerks: "PKR 1,500",
    spotsLabel: "64 Players",
    accentHex: "#10B981",
    image: "/gamathon/covers/ludo.jpg",
    highlights: [
      "Gamathon house rules: 6 to start, compulsory killing, no kill no home, and no jora",
      "1v1v1v1 knockout tables (25-minute limit) — only the table winner advances",
      "Official boards, tokens & dice supervised by table referees",
    ],
    rules: [
      "Gamathon House Rules: A 6 to start; killing is compulsory whenever a rolled number allows a kill; no kill, no home (must kill at least 1 opponent token before entering home column); no jora (stacked tokens do not block and are all killed together).",
      "Three 6s in a row cancel the whole turn; kills and reaching home (exact count) earn an extra roll; starting squares and star squares are safe.",
      "1v1v1v1 knockout tables (25-min limit): first to bring all 4 tokens home wins. At time, most tokens home wins (tie-break: furthest leading token, then single high-roll).",
      "A move is final once your hand leaves the token; leaving the table forfeits; table referee's call is final.",
    ],
    ruleBook: {
      pdfHref: "/gamathon/rulebooks/gamathon-4-ludo-rulebook.pdf",
      pdfFilename: "Gamathon-4.0-Ludo-Rule-Book.pdf",
    },
  }),
  defineGamathonTournament({
    name: "Ludo (Duo)",
    subtitle: "2v2 Partner Knockout Tables · Gamathon House Rules",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "2v2 Duo · Knockout Tables · 30-Min Limit",
    teamMode: "duo",
    minTeamSize: 2,
    maxTeamSize: 2,
    feePkr: 400,
    feeNote: "PKR 400 / duo · NayaPay QR + screenshot proof",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "UET-NC & Visiting Students",
    prizePoolOrPerks: "PKR 2,500",
    spotsLabel: "32 Duos",
    accentHex: "#F59E0B",
    image: "/gamathon/covers/ludo.jpg",
    highlights: [
      "2v2 partner knockout tables (30-min limit) — first team to get all 8 tokens home wins",
      "Gamathon house rules: 6 to start, compulsory kill, no kill no home (per player), and no jora",
      "Once one partner finishes all 4 tokens, they roll on their turn to move their partner's tokens",
    ],
    rules: [
      "Gamathon House Rules: A 6 to start; compulsory killing (applies to opposing team only — partners cannot kill each other); no kill, no home applies to each player separately; no jora (partner tokens on the same square do not block and can all be killed).",
      "2v2 knockout tables (30-min limit): partners sit opposite each other; first team to bring all 8 tokens home advances.",
      "Once a player gets all 4 tokens home, they keep rolling on their turn to move their partner's remaining tokens. Partners may talk and plan openly (no outside help).",
      "At time limit, most team tokens home wins (tie-break: furthest leading token, then single roll by one player per team).",
    ],
    ruleBook: {
      pdfHref: "/gamathon/rulebooks/gamathon-4-ludo-rulebook.pdf",
      pdfFilename: "Gamathon-4.0-Ludo-Rule-Book.pdf",
    },
  }),
  defineGamathonTournament({
    name: "Scavenger Hunt",
    subtitle: "Campus-Wide Clue Trail, Logic Puzzles & Timed Checkpoints",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "Team of up to 5 · Timed Campus Clue Race",
    teamMode: "squad",
    minTeamSize: 1,
    maxTeamSize: 5,
    feePkr: 1000,
    feeNote: "PKR 1,000 / team · NayaPay QR + screenshot proof",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "UET-NC & Visiting Students",
    prizePoolOrPerks: "PKR 5,000",
    spotsLabel: "30 Teams",
    accentHex: "#8B5CF6",
    image: "/gamathon/covers/scavenger-hunt.jpg",
    highlights: [
      "Multi-stage riddles, campus landmarks, and checkpoint challenges",
      "Teams of up to 5 members — single flat fee per team",
      "Fastest team to complete all checkpoints wins the PKR 5,000 prize",
    ],
    rules: [
      "Maximum 5 members per team; teams must stay together at checkpoints.",
      "No tampering with clues or interfering with rival teams.",
      "Single NayaPay payment per team with TID screenshot proof.",
    ],
  }),
  defineGamathonTournament({
    name: "Human Ludo",
    subtitle: "Life-Sized Outdoor Ludo Arena",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "Format & Team Size: Solo",
    teamMode: "solo",
    minTeamSize: 1,
    maxTeamSize: 1,
    feePkr: 100,
    feeNote: "PKR 100 / player · NayaPay QR + screenshot proof",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "UET-NC & Visiting Students",
    prizePoolOrPerks: "",
    spotsLabel: "Registration Open",
    accentHex: "#EC4899",
    image: "/gamathon/covers/human-ludo.jpg",
    highlights: [
      "Life-sized outdoor board game experience on campus",
      "Solo entry — one ticket per player",
      "Register now to lock your slot for event day",
    ],
    rules: [
      "Official rules and team format will be briefed on event day.",
      "Bring your NayaPay confirmation pass and student ID for desk check-in.",
    ],
  }),
  defineGamathonTournament({
    name: "Dart",
    subtitle: "Precision Target Challenge",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "1v1 / High-Score Target Format",
    teamMode: "solo",
    minTeamSize: 1,
    maxTeamSize: 1,
    feePkr: 100,
    feeNote: "PKR 100 / player · NayaPay QR + screenshot proof",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "UET-NC & Visiting Students",
    prizePoolOrPerks: "",
    spotsLabel: "Registration Open",
    accentHex: "#F43F5E",
    image: "/gamathon/covers/dart.jpg",
    highlights: [
      "Precision dartboard challenge at the Gamathon indoor arena",
      "Solo entry — one ticket per player",
      "Register now to lock your slot for event day",
    ],
    rules: [
      "Official rules and scoring format will be briefed on event day.",
      "Bring your NayaPay confirmation pass and student ID for desk check-in.",
    ],
  }),
];

// Chapter events (hackathon/octoberfest/workshops/future events) are announced
// when registrations open. Any event added here automatically appears in /admin.
export const UPCOMING_CHAPTER_EVENTS: ChapterEvent[] = [];

export const ALL_REGISTERABLE_EVENTS: ChapterEvent[] = [
  ...GAMATHON_TOURNAMENTS,
  ...UPCOMING_CHAPTER_EVENTS,
];

export function getEventRegistrationHref(event: ChapterEvent): string {
  return event.category === "gamathon"
    ? `/gamathon/${event.slug}`
    : `/events/${event.slug}`;
}

export function getGamathonBySlug(slug: string): ChapterEvent | undefined {
  return GAMATHON_TOURNAMENTS.find((item) => item.slug === slug);
}

export function getChapterEventBySlug(slug: string): ChapterEvent | undefined {
  return UPCOMING_CHAPTER_EVENTS.find((item) => item.slug === slug);
}
