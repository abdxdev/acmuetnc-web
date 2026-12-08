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

export interface EventRuleSection {
  title: string;
  items: string[];
}

export interface EventRuleBook {
  pdfHref: string;
  pdfFilename: string;
  summary: string;
  quickFacts?: { label: string; value: string }[];
  sections: EventRuleSection[];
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

export const GAMATHON_EVENT_INFO = {
  targetIso: "2026-12-22T09:00:00+05:00",
  dateLabel: "22 December 2026 · 9:00 AM",
  shortDateLabel: "22 DEC · 9:00 AM",
  venue: "Dept. of Computer Science · UET New Campus",
  shortVenue: "Dept. of CS · UET-NC",
  whatsappGroupUrl: "https://chat.whatsapp.com/Blap6WMqrlrACwQ04UlSzB",
  stallsContactPhone: "+92 329 8519169",
} as const;

export const GAMATHON_GENERAL_RULES: string[] = [
  "Registration: Only players registered at gamathon.acmuetnc.tech with a confirmed pass may compete. A registration cannot be transferred without organizers' approval.",
  "Identity: Bring your student ID card (CNIC for visiting students) and your Gamathon pass. Organizers may check them at any time.",
  "Check-in: Report to your game desk at least 30 minutes before your scheduled match. Match times are shared on event day.",
  "Lateness: A player or team not present 10 minutes after being called loses that match by walkover.",
  "Equipment: Organizers provide event rigs, consoles, boards, and accessories. Players are responsible for intentional or careless damage.",
  "Fair play: Cheating, macros, hacks, collusion, deliberately losing, or receiving outside help during a match leads to immediate disqualification and forfeiture of entry fee.",
  "Conduct: Abusive language, harassment, threats, or aggressive behaviour towards anyone at the venue leads to disqualification and may be reported to the university.",
  "Disputes: Only the player (or team captain) involved may raise a dispute immediately and before the next match starts. The game referee decides on the spot.",
  "Final decision: Decisions of the Gamathon organizing committee are final. Organizers may adjust schedules, formats, or rules on the day to keep the event fair and on time.",
  "Prizes: Prizes are awarded as announced on the registration site. A disqualified player or team forfeits any prize.",
  "Campus rules: All university rules apply throughout the event — no smoking, no guests without a pass, and no damage to university property.",
];

export const PAYMENT_TREASURY: PaymentTreasuryConfig = {
  qrImagePath: "/payments/payment-qr.png",
  providerName: "NayaPay",
  accountTitle: "MUHAMMAD ABDULLAH FEROZ",
  accountNumber: "+92 321 870 8019",
  treasurerNote:
    "Scan the NayaPay QR or transfer to the number above, then upload a clear screenshot showing the Transaction ID (TID) and amount.",
  isPlaceholder: false,
};



export const GAMATHON_TOURNAMENTS: ChapterEvent[] = [
  {
    id: "gamathon-pubg",
    slug: "pubg-mobile",
    category: "gamathon",
    name: "PUBG (Squad)",
    shortName: "PUBG (Squad)",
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
    prizePoolOrPerks: "Up to $100 + Championship Trophy & Certificates",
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
      summary:
        "PUBG Mobile Campus Clash at UET New Campus is a 4-player Squad TPP tournament on mobile phones only, combining placement points and elimination points across group stages and Grand Finals.",
      quickFacts: [
        { label: "Mode & Team", value: "4-Player Squad · TPP" },
        { label: "Platform", value: "Mobile only (No Emulators / Tablets / iPads)" },
        { label: "Scoring", value: "1st 10 · 2nd 6 · 3rd 5 · 4th 4 · 5th 3 · 6th 2 · 7–8th 1 + 1/elim" },
        { label: "PUBG Queries", value: "Ali Zohaib (Ambassador) · +92 323 7563977" },
      ],
      sections: [
        {
          title: "Registration & Eligibility",
          items: [
            "UID Submission: Every student must submit their accurate PUBG Mobile UID during registration.",
            "University Registration Number: Every student must provide a valid UET university registration number.",
            "UID Lock: A registered UID cannot be changed after registration; unauthorized changes may lead to disqualification.",
            "Active Student Status: Open to currently enrolled, active students of UET New Campus (KSK) only; alumni are not eligible.",
            "Personal Participation: Registered students must play personally — no one else may play on a registered student's behalf.",
          ],
        },
        {
          title: "In-Game Rules & Fair Play",
          items: [
            "Mode & Roster: Squad TPP with 4 players per team. Only registered team members using their own registered accounts may participate.",
            "Platform: Mobile phones only (Android/iOS). Emulators and tablets/iPads are strictly prohibited.",
            "Zero Cheating: Hacks, scripts, third-party tools, bug/glitch exploits, teaming with opposing squads, modified game files, and unauthorized apps are strictly banned.",
            "Disconnections & Conduct: Players must reconnect immediately — disconnections do not automatically grant a rematch. Do not disturb other players; administration has final authority on all disputes.",
          ],
        },
        {
          title: "Scoring & Expected Format",
          items: [
            "Placement Points: 1st = 10, 2nd = 6, 3rd = 5, 4th = 4, 5th = 3, 6th = 2, 7th–8th = 1, 9th–16th = 0, plus 1 point per elimination.",
            "Format A (16 Teams): Day 01 — 6 matches; Grand Finals — 4 matches (10 matches total).",
            "Format B (22+ Teams): Groups A, B, and C (8 teams each); Day 01 — A & B and A & C combined matches; Day 02 — B & C combined matches; Top 16 qualify for Grand Finals and Top 3 win.",
            "Schedule Note: Match format is tentative and may adjust based on final team count. For queries contact Ali Zohaib (PUBG Mobile Ambassador) at +92 323 7563977.",
          ],
        },
      ],
    },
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
    prizePoolOrPerks: "PKR 5,000 + Certificates",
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
      summary:
        "Tekken 7 at Gamathon 4.0 is a 1v1 single-elimination bracket. Every match, including the final, is one game and the first player to win 3 rounds wins it.",
      quickFacts: [
        { label: "Format", value: "1v1 · Single elimination" },
        { label: "Match", value: "1 game · First to 3 rounds (Bo5)" },
        { label: "Round Timer", value: "60 seconds · Random stage" },
        { label: "Prize", value: "PKR 5,000 + certificates" },
      ],
      sections: [
        {
          title: "Bracket & Settings",
          items: [
            "Players are seeded by random draw; first-round byes are assigned randomly if the bracket is not a power of two.",
            "Single elimination with no losers' bracket — lose one game and you are out.",
            "Every match, including the final, is 1 game, Best of 5 rounds (first to 3 rounds) on 120Hz consoles with a 60-second timer and random stage.",
            "Drawn rounds (double KO or equal health at timeout) follow the game's built-in rules until one player reaches 3 round wins.",
          ],
        },
        {
          title: "Characters",
          items: [
            "Any character available on the event console may be used.",
            "Customised costumes are permitted only if they do not obscure or alter character animations; the referee may require a default costume.",
            "Either player may request a blind pick: both players tell the referee their character privately before selection.",
            "Your chosen character is locked for the entire game and cannot be changed between rounds.",
          ],
        },
        {
          title: "Controllers & Play",
          items: [
            "Organizers provide controllers; personal controllers or arcade sticks are allowed if compatible and pre-approved by the referee.",
            "Turbo, macro, and programmable-button functions are strictly banned and result in disqualification.",
            "You get 1 minute before the game to configure your button layout.",
            "Pausing mid-round forfeits that round unless ruled a hardware fault. Hardware faults replay only the round in progress.",
            "Do not touch your opponent's controller or screen, and do not take outside advice during a match.",
          ],
        },
      ],
    },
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
    prizePoolOrPerks: "PKR 4,000 + Certificates",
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
      summary:
        "FIFA at Gamathon 4.0 is a 1v1 knockout played in Kick-Off mode with standard club teams and 5-minute halves. Win to move on; lose and you are out.",
      quickFacts: [
        { label: "Format", value: "1v1 · Knockout" },
        { label: "Match", value: "Kick-Off · 5-min halves · Normal speed" },
        { label: "Tie-Breaker", value: "Extra time, then penalties" },
        { label: "Prize", value: "PKR 4,000 + certificates" },
      ],
      sections: [
        {
          title: "Bracket & Match Settings",
          items: [
            "Players are placed in a single-elimination bracket by random draw (with random first-round byes if needed). The final uses the exact same rules.",
            "Kick-Off 1v1 on event consoles: 5-minute halves, Normal game speed, latest squads installed on the console.",
            "Injuries, offsides, and bookings are all ON.",
            "If level at full time, the match proceeds to extra time and then penalties as set in-game.",
          ],
        },
        {
          title: "Teams & Settings",
          items: [
            "Players may choose any standard club team; both players are allowed to pick the same club.",
            "National teams, custom/created teams, Icons, and all-star or classic squads are prohibited.",
            "Home and away sides are decided by coin toss.",
            "Controller and camera settings (including assisted passing) are each player's personal choice.",
          ],
        },
        {
          title: "Pausing, Controllers & Technical Faults",
          items: [
            "Pause only when the ball is out of play or after a goal (for subs, tactics, or controller issues) — max 3 pauses per match, 1 minute total.",
            "Pausing while your opponent has the ball or is attacking awards them a free kick; repeating it may forfeit the match.",
            "If the console/game crashes, the match is replayed for the remaining time with the same score and red cards. On-screen final result stands.",
            "Organizers provide controllers; personal controllers need referee approval before the match. Turbo and macro functions are banned.",
          ],
        },
      ],
    },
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
    prizePoolOrPerks: "PKR 4,000 + Certificates",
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
      summary:
        "BLUR at Gamathon 4.0 is solo arcade combat racing on LAN rigs played over 2 rounds. Racers compete in groups of 5, and each group winner advances to the final.",
      quickFacts: [
        { label: "Format", value: "Solo · Groups of 5 · 2 rounds" },
        { label: "Each Round", value: "3 races · 3 categories · 3 tracks" },
        { label: "Points", value: "1st 5 · 2nd 4 · 3rd 3 · 4th 2 · 5th 1 · DNF 0" },
        { label: "Prize", value: "PKR 4,000 + certificates" },
      ],
      sections: [
        {
          title: "Round 1 (Group Stage) & Round 2 (Final)",
          items: [
            "Players are divided into groups of 5 by random draw (some groups may have 4 if total players isn't divisible by 5).",
            "Each group races 3 races using 3 different car categories on 3 different tracks announced before the round.",
            "Only the top points scorer in each group advances to Round 2 (Final); all other group players are eliminated.",
            "All group winners compete in the 3-race Final (using 3 categories & 3 tracks). Highest total points wins the BLUR championship.",
          ],
        },
        {
          title: "Points & Tie-Breakers",
          items: [
            "Points awarded every race: 1st = 5 pts, 2nd = 4 pts, 3rd = 3 pts, 4th = 2 pts, 5th = 1 pt, Did Not Finish = 0 pts.",
            "If players finish level on points at the end of a round, the player with the better finish in the last race of that round wins.",
          ],
        },
        {
          title: "Cars, Power-Ups & Play",
          items: [
            "Organizers set the 3 car categories, 3 tracks, and lap counts per round so everyone races identical conditions; pick any rig car within the set category.",
            "Standard power-ups are ON — shunting, ramming, and attacking rivals are part of BLUR and fully allowed.",
            "You get 1 minute before your first race to verify controls.",
            "A race is restarted only if a rig, controller, or game fault occurs before Lap 1 completes. Leaving a race early scores 0 points.",
          ],
        },
      ],
    },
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
  },
  {
    id: "gamathon-chess",
    slug: "chess",
    category: "gamathon",
    name: "Chess",
    shortName: "Chess",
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
    prizePoolOrPerks: "PKR 1,500 + Certificates",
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
      summary:
        "Chess at Gamathon 4.0 is an over-the-board rapid tournament: 5 Swiss rounds at 10 minutes per player (10+0), played under the FIDE Laws of Chess.",
      quickFacts: [
        { label: "Format", value: "1v1 · 5-round Swiss (no knockouts)" },
        { label: "Time Control", value: "10 minutes each (10+0)" },
        { label: "Scoring", value: "Win 1 · Draw ½ · Loss 0 · Bye 1" },
        { label: "Prize", value: "PKR 1,500 + certificates" },
      ],
      sections: [
        {
          title: "Swiss System & Tie-Breaks",
          items: [
            "Every player competes in all 5 rounds, paired against opponents with equal or similar scores; you never face the same opponent twice and colours are balanced.",
            "With an odd number of players, one player receives a bye worth 1 point (max 1 bye per player).",
            "Tie-break order: (1) Buchholz Cut 1, (2) Buchholz, (3) Sonneborn-Berger, (4) Direct encounter.",
          ],
        },
        {
          title: "Playing Rules",
          items: [
            "Touch-move: deliberately touching your piece obliges you to move it; touching an opponent's piece obliges capture if legal. Say \"I adjust\" first to straighten a piece.",
            "A move is completed when you press the clock using the same hand that moved the piece.",
            "Illegal moves: 1st completed illegal move corrects the position and awards your opponent +2 extra minutes; a 2nd illegal move in the same game loses immediately.",
            "Flag fall loses unless your opponent has insufficient mating material (draw). Standard draws apply (agreement, stalemate, threefold repetition, 50-move rule, insufficient material).",
            "Pawn promotion must exchange for a queen, rook, bishop, or knight of the same colour; ask the arbiter if a piece is missing. Late arrival of 10+ minutes loses the game.",
          ],
        },
        {
          title: "Conduct at the Board",
          items: [
            "Mobile phones and all electronic devices must be switched off and kept away from the board during play.",
            "No talking during games except to offer a draw or summon the arbiter; notes, books, and outside advice are prohibited.",
            "When finished, both players report the result to the arbiter and leave the playing area quietly. The arbiter's decision is final.",
          ],
        },
      ],
    },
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
    prizePoolOrPerks: "PKR 1,500 + Certificates",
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
      summary:
        "Ludo (Solo) runs 4-player knockout tables under standard Ludo rules plus Gamathon 4.0's four house rules (6 to start, compulsory kill, no kill no home, no jora).",
      quickFacts: [
        { label: "Format", value: "1v1v1v1 · 4 players per knockout table" },
        { label: "Time Limit", value: "25 minutes per table" },
        { label: "Winner", value: "First to bring all 4 tokens home" },
        { label: "Prize", value: "PKR 1,500 + certificates" },
      ],
      sections: [
        {
          title: "Gamathon House Rules",
          items: [
            "A 6 to start: A token leaves its base and enters the board only on rolling a 6.",
            "Killing is compulsory: If any number you rolled lets one of your tokens land on an opponent's token, you must make that kill.",
            "No kill, no home: Your tokens cannot enter the home column until you have killed at least one opponent token in that game.",
            "No jora: Two or more tokens on the same square do not block opponents — rivals may pass over them, or land there to kill all tokens on that square.",
          ],
        },
        {
          title: "Turns, Dice & Movement",
          items: [
            "Each player rolls once to start (highest roll goes first); play passes clockwise. A die falling off the board or landing tilted is re-rolled.",
            "Rolling a 6 earns another roll, but three 6s in a row cancel the entire turn. Multiple rolls in one turn may be split across tokens, using each number whole.",
            "Tokens move clockwise by exact count. Killing an opponent sends it back to base and grants a bonus roll; starting squares and star squares are safe.",
            "Tokens must enter the home triangle by exact count; bringing a token home earns an extra roll.",
          ],
        },
        {
          title: "Solo Table Rules & Conduct",
          items: [
            "First player to bring all 4 tokens home wins and advances (25-minute table limit).",
            "When time is called: most tokens home wins; ties break by furthest leading token not yet home, then a single high-roll.",
            "Move only your own tokens, count squares aloud if asked, and note that a move is final once your hand leaves the token. Leaving the table or refusing to move forfeits.",
          ],
        },
      ],
    },
  },
  {
    id: "gamathon-ludo-duo",
    slug: "ludo-duo",
    category: "gamathon",
    name: "Ludo (Duo)",
    shortName: "Ludo (Duo)",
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
    prizePoolOrPerks: "PKR 2,500 + Certificates",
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
      summary:
        "Ludo (Duo) pits two teams of two against each other in knockout tables using standard Ludo rules plus Gamathon 4.0's house rules and partner rules.",
      quickFacts: [
        { label: "Format", value: "2v2 · Two teams of two per table" },
        { label: "Time Limit", value: "30 minutes per table" },
        { label: "Winner", value: "First team to bring all 8 tokens home" },
        { label: "Prize", value: "PKR 2,500 + certificates" },
      ],
      sections: [
        {
          title: "Gamathon House Rules",
          items: [
            "A 6 to start: A token leaves its base only on a roll of 6.",
            "Killing is compulsory: Must kill an opposing team's token whenever a rolled number allows it (partners cannot kill each other).",
            "No kill, no home (per player): Each player must personally make at least one kill before their own tokens can enter their home column.",
            "No jora: Even partner tokens sharing a square do not form a block — an opponent landing there kills every token on that square.",
          ],
        },
        {
          title: "Duo Partner Rules",
          items: [
            "Partners sit opposite each other so turns alternate between the two teams.",
            "Each player moves only their own tokens until they bring all 4 home; after that, they continue rolling on their turn to move their partner's tokens.",
            "Partners may talk openly and strategize together at the table, but outside advice is forbidden.",
            "30-minute time limit: team with the most tokens home wins; ties break by furthest leading token not yet home, then a single roll by one player from each team.",
          ],
        },
        {
          title: "Turns, Dice & Table Conduct",
          items: [
            "Highest initial roll starts; play passes clockwise. Three 6s in a row cancel the turn; starting squares and star squares are safe; exact count required for home.",
            "Kills and reaching home earn an extra roll. A die falling off the board or landing tilted is re-rolled.",
            "A move is final once your hand leaves the token; leaving the table forfeits; table referee's decision is final.",
          ],
        },
      ],
    },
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
  },
  {
    id: "gamathon-dart",
    slug: "dart",
    category: "gamathon",
    name: "Dart",
    shortName: "Dart",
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
  },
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
