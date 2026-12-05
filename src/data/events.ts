export type RegistrationMode = "solo" | "duo" | "squad";
export type EventCategory = "gamathon" | "hackathon" | "octoberfest" | "workshops";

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
  interUniversity: boolean;
  eligibilityLabel: string;
  prizePoolOrPerks: string;
  spotsLabel: string;
  accentHex: string;
  image: string;
  highlights: string[];
  rules: string[];
  tracks?: RegistrationTrackOption[];
  requiresGameTag?: boolean;
  gameTagLabel?: string;
  gameTagPlaceholder?: string;
}

export const GAMATHON_EVENT_INFO = {
  targetIso: "2026-12-22T09:00:00+05:00",
  dateLabel: "22 December 2026 · 9:00 AM",
  shortDateLabel: "22 DEC · 9:00 AM",
  venue: "Dept. of Computer Science · UET New Campus",
  shortVenue: "Dept. of CS · UET-NC",
} as const;

export const PAYMENT_TREASURY: PaymentTreasuryConfig = {
  qrImagePath: "/payments/payment-qr.png",
  providerName: "NayaPay",
  accountTitle: "MUHAMMAD ABDULLAH FEROZ",
  accountNumber: "+92 321 870 8019",
  treasurerNote:
    "Scan the NayaPay QR or transfer to the number above, then upload a clear screenshot showing the Transaction ID (TID) and amount.",
  isPlaceholder: false,
};

/** @deprecated Use PAYMENT_TREASURY. Kept for backwards-compat imports. */
export const JAZZCASH_TREASURY = PAYMENT_TREASURY;

export const GAMATHON_TOURNAMENTS: ChapterEvent[] = [
  {
    id: "gamathon-pubg",
    slug: "pubg-mobile",
    category: "gamathon",
    name: "PUBG (Squad)",
    shortName: "PUBG (Squad)",
    subtitle: "Inter-University Battle Royale Squad Showdown",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "4-Player Squad · TPP · Erangel / Miramar / Sanhok",
    teamMode: "squad",
    minTeamSize: 4,
    maxTeamSize: 4,
    feePkr: 0,
    feeNote: "Free — Open Inter-University Entry (No payment required)",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "Open Inter-University",
    prizePoolOrPerks: "Up to $100 + Championship Trophy & Certificates",
    spotsLabel: "25 Squads / Lobby",
    accentHex: "#FF2E88",
    image: "/gamathon/covers/pubg-squad.jpg",
    highlights: [
      "Open to all HEC-recognized Pakistani universities with valid student IDs",
      "Squad registration pass locked immediately on submission",
      "Live spectator casting on main auditorium screen for finals",
    ],
    rules: [
      "4 active players per squad (all players must carry university ID cards on match day).",
      "Mobile devices only — emulators, triggers, and third-party plugins result in instant disqualification.",
      "Squad IGL will be added to the official room-ID dispatch group 24 hours prior.",
    ],
    requiresGameTag: true,
    gameTagLabel: "IGL In-Game Name & Character UID",
    gameTagPlaceholder: "e.g. KSK_Viper · 5148293012",
  },
  {
    id: "gamathon-tekken7",
    slug: "tekken-7",
    category: "gamathon",
    name: "Tekken 7",
    shortName: "Tekken 7",
    subtitle: "Double-Elimination 1v1 Console Arena on 120Hz Displays",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "1v1 Solo · Double Elimination · Best of 3 (Finals Bo5)",
    teamMode: "solo",
    minTeamSize: 1,
    maxTeamSize: 1,
    feePkr: 400,
    feeNote: "PKR 400 / player · NayaPay QR + screenshot proof",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "UET-NC & Visiting Students",
    prizePoolOrPerks: "PKR 5,000 + Champion Belt & Certificates",
    spotsLabel: "64 Player Bracket",
    accentHex: "#8B3DFF",
    image: "/gamathon/covers/tekken-7.jpg",
    highlights: [
      "Standard console controllers provided (BYO fightstick permitted)",
      "Double-elimination losers bracket so every contender gets multiple sets",
      "Finals played on stage under full lighting",
    ],
    rules: [
      "Standard tournament ruleset: 60-second rounds, 3 rounds per game.",
      "Pause during active round forfeits the round.",
      "Bring NayaPay confirmation pass + student ID for desk check-in.",
    ],
    requiresGameTag: true,
    gameTagLabel: "Main Fighter / Gamer Tag",
    gameTagPlaceholder: "e.g. Kazuya · LahoreFGC_Zain",
  },
  {
    id: "gamathon-fifa",
    slug: "fifa",
    category: "gamathon",
    name: "FIFA",
    shortName: "FIFA",
    subtitle: "Head-to-Head Football Pitch Showdown — Fast Knockout Format",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "1v1 Solo · 5-Min Halves · Kick-Off Standard Clubs",
    teamMode: "solo",
    minTeamSize: 1,
    maxTeamSize: 1,
    feePkr: 400,
    feeNote: "PKR 400 / player · NayaPay QR + screenshot proof",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "UET-NC & Visiting Students",
    prizePoolOrPerks: "PKR 4,000 + Golden Boot Trophy",
    spotsLabel: "64 Player Bracket",
    accentHex: "#1452D6",
    image: "/gamathon/covers/fifa.jpg",
    highlights: [
      "Authentic club squads with standardized tactical defending settings",
      "Direct penalty shootout on tied knockout fixtures (Extra Time from Quarterfinals)",
      "Multiple parallel console stations for fast bracket progression",
    ],
    rules: [
      "Standard 5-minute halves, Tactical Defending enabled, custom formations allowed within 90s setup.",
      "No legacy defending or custom boosted player rosters.",
      "Payment screenshot verification required before bracket seeding.",
    ],
    requiresGameTag: true,
    gameTagLabel: "Preferred Club & Gamer Tag",
    gameTagPlaceholder: "e.g. Real Madrid · HamzaFC",
  },
  {
    id: "gamathon-blur",
    slug: "blur",
    category: "gamathon",
    name: "BLUR",
    shortName: "BLUR",
    subtitle: "High-Octane Arcade Combat Racing on LAN Rigs",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "Solo · LAN Split/Lobby Knockout Heats",
    teamMode: "solo",
    minTeamSize: 1,
    maxTeamSize: 1,
    feePkr: 350,
    feeNote: "PKR 350 / player · NayaPay QR + screenshot proof",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "UET-NC & Visiting Students",
    prizePoolOrPerks: "PKR 4,000 + Merit Certificates",
    spotsLabel: "48 Racers",
    accentHex: "#E11D48",
    image: "/gamathon/covers/blur.jpg",
    highlights: [
      "Multi-car power-up combat heats with top racers advancing each round",
      "Dedicated LAN stations with controllers or keyboard support",
      "Grand final showdown across classic city & canyon circuits",
    ],
    rules: [
      "Standard stock car classes per heat as announced at race briefing.",
      "No external saves, mods, or third-party input macros permitted.",
      "Payment screenshot verification required before heat seeding.",
    ],
    requiresGameTag: true,
    gameTagLabel: "Racer Tag",
    gameTagPlaceholder: "e.g. DriftKing_KSK",
  },
  {
    id: "gamathon-table-tennis",
    slug: "table-tennis",
    category: "gamathon",
    name: "Table Tennis",
    shortName: "Table Tennis",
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
    prizePoolOrPerks: "PKR 2,000 + Merit Certificates",
    spotsLabel: "48 Players",
    accentHex: "#0EA5E9",
    image: "https://playheemskerk.com/wp-content/uploads/2021/02/outdoor-tafeltennistafel-2300-met-batjes-1024x683.jpg",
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
  },
  {
    id: "gamathon-chess",
    slug: "chess",
    category: "gamathon",
    name: "Chess",
    shortName: "Chess",
    subtitle: "Over-the-Board Rapid Swiss Arena — Pure Strategy & Speed",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "1v1 Solo · 5-Round Swiss · 10+0 Clock",
    teamMode: "solo",
    minTeamSize: 1,
    maxTeamSize: 1,
    feePkr: 250,
    feeNote: "PKR 250 / player · NayaPay QR + screenshot proof",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "All Universities & Campus",
    prizePoolOrPerks: "PKR 1,500 + Champion Trophy & Merit Certificates",
    spotsLabel: "48 Boards",
    accentHex: "#D97706",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSLyXeu0bnj0jvpeuoR9DNA3uLCWjyXo0idod4WOdSkhUb6OquTqCG1iU&s=10",
    highlights: [
      "FIDE-style touch-move and digital tournament clocks on every board",
      "Buchholz tie-breaks determine podium standings cleanly",
      "Quiet dedicated hall away from main console stage",
    ],
    rules: [
      "10 minutes per player, no increment; two illegal moves forfeit the game.",
      "Zero electronics or smartwatches permitted at the board.",
      "Upload NayaPay payment screenshot to confirm board pairing.",
    ],
    requiresGameTag: true,
    gameTagLabel: "Chess.com / Lichess Handle (Optional Rating)",
    gameTagPlaceholder: "e.g. Bilal_1650 or Unrated",
  },
  {
    id: "gamathon-ludo-solo",
    slug: "ludo-solo",
    category: "gamathon",
    name: "Ludo (Solo)",
    shortName: "Ludo (Solo)",
    subtitle: "Classic 4-Player Board Knockouts — Every Roll Counts",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "1v1v1v1 Solo · 4-Player Table Knockouts",
    teamMode: "solo",
    minTeamSize: 1,
    maxTeamSize: 1,
    feePkr: 250,
    feeNote: "PKR 250 / player · NayaPay QR + screenshot proof",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "UET-NC & Visiting Students",
    prizePoolOrPerks: "PKR 1,500 + Merit Certificates",
    spotsLabel: "64 Players",
    accentHex: "#10B981",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Ludo-3.jpg/1280px-Ludo-3.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
    highlights: [
      "Fast-paced 4-player tables with table winners advancing to finals",
      "Official physical boards & dice supervised by table marshals",
      "Zero setup barrier — jump straight into knockout rounds",
    ],
    rules: [
      "Standard Ludo ruleset as briefed by the table marshal before the first roll.",
      "Three consecutive sixes forfeit the turn; safe stars apply.",
      "Upload NayaPay payment screenshot to confirm table assignment.",
    ],
  },
  {
    id: "gamathon-ludo-duo",
    slug: "ludo-duo",
    category: "gamathon",
    name: "Ludo (Duo)",
    shortName: "Ludo (Duo)",
    subtitle: "2v2 Partner Strategy Board Showdown",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "2-Player Duo · Team Knockout Tables",
    teamMode: "duo",
    minTeamSize: 2,
    maxTeamSize: 2,
    feePkr: 400,
    feeNote: "PKR 400 / duo · NayaPay QR + screenshot proof",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "UET-NC & Visiting Students",
    prizePoolOrPerks: "PKR 2,500 + Merit Certificates",
    spotsLabel: "32 Duos",
    accentHex: "#F59E0B",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Ludo-3.jpg/1280px-Ludo-3.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
    highlights: [
      "Partner up for coordinated captures, blocks, and home-run finishes",
      "Official boards & dice supervised by table marshals",
      "Single NayaPay payment covers both duo partners",
    ],
    rules: [
      "2 registered players per duo; both must present student IDs at check-in.",
      "Standard Ludo Duo ruleset announced prior to round start.",
      "Upload NayaPay payment screenshot to confirm duo entry.",
    ],
  },
  {
    id: "gamathon-scavenger-hunt",
    slug: "scavenger-hunt",
    category: "gamathon",
    name: "Scavenger Hunt",
    shortName: "Scavenger Hunt",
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
    prizePoolOrPerks: "PKR 5,000 + Winner Certificates",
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
  },
  {
    id: "gamathon-human-ludo",
    slug: "human-ludo",
    category: "gamathon",
    name: "Human Ludo",
    shortName: "Human Ludo",
    subtitle: "Life-Sized Outdoor Ludo Arena — Details & Fee TBD",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "Format & Team Size: TBD",
    teamMode: "solo",
    minTeamSize: 1,
    maxTeamSize: 1,
    feePkr: 0,
    feeNote: "Entry Fee: TBD — Details will be announced soon",
    feeIsConfigurablePlaceholder: false,
    feeIsTbd: true,
    interUniversity: true,
    eligibilityLabel: "UET-NC & Visiting Students",
    prizePoolOrPerks: "TBD",
    spotsLabel: "Registration Open (TBD)",
    accentHex: "#EC4899",
    image: "/gamathon/covers/human-ludo.jpg",
    highlights: [
      "Life-sized outdoor board game experience on campus",
      "Entry fee, team format, and prize pool to be announced soon",
      "Register your interest now to receive updates when slots lock",
    ],
    rules: [
      "Official rules, team size, and entry fee are currently TBD.",
      "Registered participants will be notified ahead of event day.",
    ],
  },
  {
    id: "gamathon-dart",
    slug: "dart",
    category: "gamathon",
    name: "Dart",
    shortName: "Dart",
    subtitle: "Precision Target Challenge — Details & Fee TBD",
    dateLabel: "22 December · 9:00 AM",
    venue: "Dept. of Computer Science · UET New Campus",
    formatLabel: "1v1 / High-Score Target Format · TBD",
    teamMode: "solo",
    minTeamSize: 1,
    maxTeamSize: 1,
    feePkr: 0,
    feeNote: "Entry Fee: TBD — Details will be announced soon",
    feeIsConfigurablePlaceholder: false,
    feeIsTbd: true,
    interUniversity: true,
    eligibilityLabel: "UET-NC & Visiting Students",
    prizePoolOrPerks: "TBD",
    spotsLabel: "Registration Open (TBD)",
    accentHex: "#F43F5E",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Darts_in_a_dartboard.jpg/1280px-Darts_in_a_dartboard.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
    highlights: [
      "Precision dartboard challenge at the Gamathon indoor arena",
      "Entry fee and prize pool to be announced soon",
      "Register your interest now to receive updates when slots lock",
    ],
    rules: [
      "Official rules, scoring format, and entry fee are currently TBD.",
      "Registered participants will be notified ahead of event day.",
    ],
  },
];

export const UPCOMING_CHAPTER_EVENTS: ChapterEvent[] = [
  {
    id: "event-hackathon-26",
    slug: "spring-hackathon",
    category: "hackathon",
    name: "ACM UET-NC Flagship Hackathon",
    shortName: "Flagship Hackathon",
    subtitle: "24-Hour Engineering Build Sprint — AI Systems, FinTech & Campus Infra",
    dateLabel: "Upcoming · Spring Term 2026-27",
    venue: "CS & SE Innovation Labs · UET New Campus",
    formatLabel: "Teams of 2–4 · Overnight Sprint · Live Jury Demo",
    teamMode: "squad",
    minTeamSize: 2,
    maxTeamSize: 4,
    feePkr: 1500,
    feeNote: "PKR 1,500 / team (provisional fee) · NayaPay QR + screenshot proof",
    feeIsConfigurablePlaceholder: true,
    interUniversity: true,
    eligibilityLabel: "Open Inter-University",
    prizePoolOrPerks: "Cash Prizes, Cloud Credits, Industry Mentorship & Swag",
    spotsLabel: "35 Teams Max",
    accentHex: "#1452D6",
    image: "/gallery/Codek_07.webp",
    highlights: [
      "Problem statements released at kickoff with industry engineers on mentor rotation",
      "Dedicated overnight workspace, high-speed lab uplink, and midnight fuel",
      "Final 5-minute live technical pitch to senior engineering judges",
    ],
    rules: [
      "All production code must be committed inside the 24-hour window on GitHub.",
      "Open-source libraries and model APIs permitted with clear attribution.",
      "Single NayaPay payment per team secures all 2–4 member passes.",
    ],
    tracks: [
      { id: "ai-agents", label: "Applied AI & Agentic Systems", feePkr: 1500 },
      { id: "fullstack-fintech", label: "Full-Stack & FinTech Rails", feePkr: 1500 },
      { id: "campus-civic", label: "Smart Campus & Civic Tech", feePkr: 1500 },
    ],
    requiresGameTag: true,
    gameTagLabel: "Team Lead GitHub Username",
    gameTagPlaceholder: "e.g. github.com/usman-dev",
  },
  {
    id: "event-octoberfest-26",
    slug: "octoberfest-open-source",
    category: "octoberfest",
    name: "ACM Octoberfest · Open-Source Day",
    shortName: "Octoberfest",
    subtitle: "Annual Hacktoberfest & Open-Source Contribution Marathon at UET-NC",
    dateLabel: "Annual Edition · October Season",
    venue: "Main Auditorium · UET New Campus",
    formatLabel: "Solo · Live PR Sprints · Maintainer Clinics",
    teamMode: "solo",
    minTeamSize: 1,
    maxTeamSize: 1,
    feePkr: 0,
    feeNote: "PKR 0 — Free Community Registration (Open to all students)",
    feeIsConfigurablePlaceholder: false,
    interUniversity: true,
    eligibilityLabel: "Free Community Admission",
    prizePoolOrPerks: "Merged PR Badges, Limited Sticker Packs & Contributor Certificates",
    spotsLabel: "180 Seats",
    accentHex: "#F95700",
    image: "/gallery/Hacktoberfest_03.webp",
    highlights: [
      "Hands-on Git branching, pull-request etiquette, and issue triage clinics",
      "Curated beginner-to-advanced open-source repos led by ACM Tech Wing heads",
      "Live merge board celebrating every student's first accepted contribution",
    ],
    rules: [
      "Bring your own laptop with Git and a GitHub account configured.",
      "Spam PRs are rejected — mentors verify meaningful code or docs commits.",
      "Completely free admission; reserve your seat to receive prep starter repos.",
    ],
    tracks: [
      { id: "first-pr", label: "First Open-Source PR Track (Beginner)", feePkr: 0 },
      { id: "maintainers", label: "Maintainer & AI Tooling Track", feePkr: 0 },
    ],
    requiresGameTag: true,
    gameTagLabel: "GitHub Handle",
    gameTagPlaceholder: "e.g. @ayan-codes",
  },
  {
    id: "event-workshops-26",
    slug: "tech-workshops-series",
    category: "workshops",
    name: "Tech Wing Hands-On Workshops",
    shortName: "Workshops Series",
    subtitle: "Weekly Lab Bootcamps — AI/ML, Robotics Hardware, Cybersecurity & CP/DSA",
    dateLabel: "Bi-Weekly · 2026-27 Academic Term",
    venue: "Robotics & CS Labs · UET New Campus",
    formatLabel: "Solo · Guided Lab Build · Certificate of Completion",
    teamMode: "solo",
    minTeamSize: 1,
    maxTeamSize: 1,
    feePkr: 0,
    feeNote: "Free for UET-NC ACM Members · PKR 300 provisional Visiting Student Pass",
    feeIsConfigurablePlaceholder: true,
    interUniversity: true,
    eligibilityLabel: "UET-NC Members Free · Guests PKR 300",
    prizePoolOrPerks: "Starter Hardware/Code Kits, GitHub Portfolio Project & Certificate",
    spotsLabel: "60 Seats / Track",
    accentHex: "#8B3DFF",
    image: "/gallery/Inauguration_02.webp",
    highlights: [
      "Taught directly by ACM UET-NC Tech Wing Heads (AI, Cybersecurity, Robotics, Dev, CP/DSA)",
      "Zero slide-deck fatigue — build and deploy a working artifact in every session",
      "Direct path into ACM chapter project cohorts and competition teams",
    ],
    rules: [
      "Bring a laptop; Robotics track hardware boards are supplied in-lab.",
      "Select UET-NC Member pass (PKR 0) or External Guest pass (PKR 300 via NayaPay).",
      "Attendance check-in required for verified completion certificates.",
    ],
    tracks: [
      {
        id: "member-ai-dev",
        label: "AI, Full-Stack & CP/DSA — UET-NC Member Pass",
        feePkr: 0,
        note: "Free with UET-NC Student Roll No.",
      },
      {
        id: "member-robotics-sec",
        label: "Robotics & Cybersecurity Lab — UET-NC Member Pass",
        feePkr: 0,
        note: "Free with UET-NC Student Roll No.",
      },
      {
        id: "guest-full-access",
        label: "Visiting Student Workshop Pass (All Tracks)",
        feePkr: 300,
        note: "Includes lab pass & certificate · JazzCash proof required",
      },
    ],
    requiresGameTag: false,
  },
];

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
