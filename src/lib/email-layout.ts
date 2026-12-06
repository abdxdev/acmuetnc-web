import { hierarchyData } from "@/data/hierarchy";
import { GAMATHON_ORIGIN, MAIN_ORIGIN } from "@/lib/domains";
import { EMAIL_LOGO_SRC } from "@/lib/email-logo";
import { CHAPTER_INFO_EMAIL } from "@/lib/mailer";

/* ──────────────────────────────────────────────────────────────────────────
 * Shared building blocks for every ACM UET-NC email.
 *
 * Mirrors the site (globals.css / src/components/ochi):
 *   - #111 ground, #181818 surfaces, hairline borders, ACM Signal Orange.
 *   - Plum (#1b0e2a) logo ground for the header band and the "we are acm
 *     uet-nc" marquee band that closes every email, like the site footer.
 *   - Uppercase condensed display headings (Founders Grotesk on the site;
 *     Arial Narrow → Helvetica Neue in email clients that can't load it).
 *   - Uppercase pill buttons with the arrow orb, 20px radii, mono only for
 *     machine data (pass codes, fees, TIDs, ticket IDs).
 *   - Gamathon registrations switch to the arena palette (indigo / pink /
 *     peach), the same way /gamathon does.
 *
 * Everything is table-based with inline styles so it survives email clients.
 * The small <style> block only adds mobile tweaks; the inline defaults are
 * already correct without it.
 * ────────────────────────────────────────────────────────────────────────── */

export const FONT_SANS = "'Neue Montreal','Helvetica Neue',Helvetica,Arial,sans-serif";
export const FONT_DISPLAY =
  "'Founders Grotesk','Arial Narrow','Helvetica Neue Condensed','Helvetica Neue',Helvetica,Arial,sans-serif";
export const FONT_MONO =
  "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

const SPECTRUM = "linear-gradient(90deg,#ff6b1a,#9a46ff,#1850cd)";
const INSTAGRAM_URL = hierarchyData.meta.instagram;
const INSTAGRAM_HANDLE = "@acmuetnewcampus";
const CAMPUS_LINE = "UET Lahore — New Campus (KSK), Sheikhupura, Punjab";

export interface BuiltEmail {
  subject: string;
  text: string;
  html: string;
}

export interface EmailTheme {
  key: "ochi" | "arena";
  /** Card ground. */
  ground: string;
  /** Panels / ticket cards sitting on the ground. */
  surface: string;
  /** Callouts one step above the surface. */
  subtle: string;
  ink: string;
  muted: string;
  /** Card edge + ticket border. */
  line: string;
  /** Row hairlines. */
  lineSoft: string;
  /** Outline buttons. */
  lineStrong: string;
  /** Header + marquee band (the site's logo ground). */
  band: string;
  /** Accent as a fill (primary button, status dot, sticker). */
  accent: string;
  /** Accent as small text (links, pass code), tuned for contrast on ground. */
  accentInk: string;
  /** Text on an accent fill. */
  onAccent: string;
  /** Arrow orb inside the primary button. */
  orb: string;
  onOrb: string;
  marquee: string;
}

const OCHI: EmailTheme = {
  key: "ochi",
  ground: "#111111",
  surface: "#181818",
  subtle: "#212121",
  ink: "#f1f1f1",
  muted: "#a3a3a3",
  line: "#3b3b3b",
  lineSoft: "#2a2a2a",
  lineStrong: "#5d5d5d",
  band: "#1b0e2a",
  accent: "#ff6b1a",
  accentInk: "#ff6b1a",
  onAccent: "#111111",
  orb: "#111111",
  onOrb: "#f1f1f1",
  marquee: "we are acm uet-nc",
};

const ARENA: EmailTheme = {
  key: "arena",
  ground: "#24196b",
  surface: "#18104a",
  subtle: "#312388",
  ink: "#ffffff",
  muted: "#d4cdf4",
  line: "#4b4586",
  lineSoft: "#3a307a",
  lineStrong: "#71699f",
  band: "#18104a",
  accent: "#ff2e88",
  accentInk: "#ffc2a9",
  onAccent: "#ffffff",
  orb: "#24196b",
  onOrb: "#ffffff",
  marquee: "gamathon 4.0",
};

export function themeForCategory(category: string): EmailTheme {
  return category === "gamathon" ? ARENA : OCHI;
}

export function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Escapes and keeps the sender's line breaks. */
export function nl2br(value: string): string {
  return esc(value).replace(/\r?\n/g, "<br>");
}

export function firstName(full: string): string {
  return full.trim().split(/\s+/)[0] || full;
}

/** "6 Dec 2026, 5:14 PM PKT" */
export function formatPkt(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const label = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
  return `${label.replace(/\b(am|pm)\b/, (m) => m.toUpperCase())} PKT`;
}

/* ── Atoms ───────────────────────────────────────────────────────────────── */

export type Tone = "accent" | "green" | "red" | "amber" | "neutral";

/** Status pill with a leading dot. */
export function pill(label: string, tone: Tone, t: EmailTheme): string {
  const tones = {
    accent: { fg: t.accentInk, bg: "rgba(255,255,255,0.06)", bd: t.accent },
    green: { fg: "#34d399", bg: "rgba(16,185,129,0.14)", bd: "rgba(16,185,129,0.42)" },
    red: { fg: "#fca5a5", bg: "rgba(239,68,68,0.14)", bd: "rgba(239,68,68,0.45)" },
    amber: { fg: "#fdb913", bg: "rgba(253,185,19,0.12)", bd: "rgba(253,185,19,0.4)" },
    neutral: { fg: t.muted, bg: "rgba(255,255,255,0.05)", bd: t.lineStrong },
  }[tone];
  return `<span style="display:inline-block;padding:6px 14px 6px 12px;border-radius:999px;background:${tones.bg};border:1px solid ${tones.bd};color:${tones.fg};font-family:${FONT_SANS};font-size:11px;font-weight:700;letter-spacing:1.2px;line-height:14px;text-transform:uppercase;white-space:nowrap;"><span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:${tones.fg};margin-right:8px;vertical-align:middle;font-size:0;line-height:0;">&nbsp;</span><span style="vertical-align:middle;">${esc(label)}</span></span>`;
}

export type ButtonVariant =
  | "primary"
  | "light"
  | "outline"
  | "success"
  | "danger"
  | "whatsapp";

/** The site's pill button: uppercase label + arrow orb (OchiButton). */
export function button(
  href: string,
  label: string,
  variant: ButtonVariant,
  t: EmailTheme
): string {
  const v = {
    primary: { bg: t.accent, fg: t.onAccent, bd: t.accent, orb: t.orb, orbFg: t.onOrb },
    light: { bg: "#f1f1f1", fg: "#111111", bd: "#f1f1f1", orb: "#111111", orbFg: "#f1f1f1" },
    outline: { bg: "transparent", fg: t.ink, bd: t.lineStrong, orb: t.ink, orbFg: t.ground },
    success: { bg: "#34d399", fg: "#06281d", bd: "#34d399", orb: "#06281d", orbFg: "#34d399" },
    danger: {
      bg: "transparent",
      fg: "#fca5a5",
      bd: "rgba(239,68,68,0.6)",
      orb: "rgba(239,68,68,0.22)",
      orbFg: "#fca5a5",
    },
    whatsapp: { bg: "#25d366", fg: "#07200f", bd: "#25d366", orb: "#07200f", orbFg: "#25d366" },
  }[variant];
  return `<a href="${esc(href)}" style="display:inline-block;margin:0 10px 10px 0;padding:6px 7px 6px 24px;border-radius:999px;background:${v.bg};border:1px solid ${v.bd};color:${v.fg};font-family:${FONT_SANS};font-size:13px;font-weight:600;letter-spacing:1.1px;line-height:30px;text-transform:uppercase;text-decoration:none;white-space:nowrap;"><span style="vertical-align:middle;color:${v.fg};">${esc(label)}</span><span style="display:inline-block;vertical-align:middle;width:30px;height:30px;margin-left:16px;border-radius:50%;background:${v.orb};color:${v.orbFg};font-size:15px;line-height:30px;text-align:center;">&#8599;</span></a>`;
}

/** Inline text link in the accent colour. */
export function link(href: string, label: string, t: EmailTheme): string {
  return `<a href="${esc(href)}" style="color:${t.accentInk};text-decoration:underline;">${esc(label)}</a>`;
}

export function paragraph(
  html: string,
  t: EmailTheme,
  opts: { size?: number; color?: string; marginTop?: number } = {}
): string {
  const size = opts.size ?? 15;
  return `<p style="margin:${opts.marginTop ?? 18}px 0 0;font-family:${FONT_SANS};font-size:${size}px;line-height:${Math.round(size * 1.6)}px;color:${opts.color ?? t.muted};">${html}</p>`;
}

/** Display-type heading used inside panels. */
export function panelHeading(text: string, color: string, size = 26): string {
  return `<h2 style="margin:0;font-family:${FONT_DISPLAY};font-size:${size}px;line-height:${size - 2}px;font-weight:700;letter-spacing:-0.6px;text-transform:uppercase;color:${color};">${esc(text)}</h2>`;
}

/* ── Data ────────────────────────────────────────────────────────────────── */

export type Row = {
  label: string;
  value: string;
  mono?: boolean;
  strong?: boolean;
  /** Pre-escaped HTML that replaces `value` (links etc.). */
  html?: string;
};

/** Label / value rows separated by hairlines. Mono is for machine data only. */
export function detailRows(rows: Row[], t: EmailTheme): string {
  if (rows.length === 0) return "";
  const last = rows.length - 1;
  const body = rows
    .map((r, i) => {
      const edge = `border-top:1px solid ${t.lineSoft};${i === last ? `border-bottom:1px solid ${t.lineSoft};` : ""}`;
      const valueFont = r.mono
        ? `font-family:${FONT_MONO};font-size:13px;`
        : `font-family:${FONT_SANS};font-size:15px;`;
      return `<tr>
        <td style="padding:13px 16px 13px 0;${edge}width:34%;vertical-align:top;font-family:${FONT_SANS};font-size:13px;line-height:21px;color:${t.muted};">${esc(r.label)}</td>
        <td style="padding:13px 0;${edge}vertical-align:top;${valueFont}line-height:21px;color:${t.ink};${r.strong ? "font-weight:700;" : ""}word-break:break-word;">${r.html ?? esc(r.value)}</td>
      </tr>`;
    })
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:26px 0 0;">${body}</table>`;
}

export interface TicketStub {
  label: string;
  value: string;
  /** Mono + accent colour, e.g. the pass code. */
  highlight?: boolean;
  mono?: boolean;
}

/**
 * The credential pass: spectrum foil strip, display-type title, perforated
 * rule, then the machine data (pass code, fee, ticket id) on the stub.
 */
export function ticketCard(
  opts: { title: string; lines?: string[]; stubs: TicketStub[] },
  t: EmailTheme
): string {
  const lines = (opts.lines ?? [])
    .filter(Boolean)
    .map(
      (l) =>
        `<div style="margin-top:7px;font-family:${FONT_SANS};font-size:14px;line-height:20px;color:${t.muted};">${esc(l)}</div>`
    )
    .join("");
  const width = Math.floor(100 / Math.max(opts.stubs.length, 1));
  const stubs = opts.stubs
    .map((s) => {
      const mono = s.highlight || s.mono;
      return `<td valign="top" style="width:${width}%;padding-right:10px;">
        <div style="font-family:${FONT_SANS};font-size:12px;line-height:16px;color:${t.muted};">${esc(s.label)}</div>
        <div style="margin-top:5px;font-family:${mono ? FONT_MONO : FONT_SANS};font-size:${mono ? 19 : 17}px;line-height:24px;font-weight:700;color:${s.highlight ? t.accentInk : t.ink};">${esc(s.value)}</div>
      </td>`;
    })
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;border-collapse:separate;background:${t.surface};border:1px solid ${t.line};border-radius:16px;">
    <tr><td style="padding:20px 22px 0;"><div style="height:4px;border-radius:999px;background:#9a46ff;background:${SPECTRUM};font-size:0;line-height:0;">&nbsp;</div></td></tr>
    <tr><td style="padding:20px 22px 0;">
      <div class="ticket-title" style="font-family:${FONT_DISPLAY};font-size:34px;line-height:32px;font-weight:700;letter-spacing:-0.9px;text-transform:uppercase;color:${t.ink};">${esc(opts.title)}</div>
      ${lines}
    </td></tr>
    <tr><td style="padding:20px 22px 22px;">
      <div style="border-top:1px dashed ${t.lineStrong};font-size:0;line-height:0;height:0;">&nbsp;</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;"><tr>${stubs}</tr></table>
    </td></tr>
  </table>`;
}

/** Message / statement quoted from a visitor. */
export function quotePanel(label: string, text: string, t: EmailTheme): string {
  return `<div style="margin-top:26px;font-family:${FONT_SANS};font-size:13px;line-height:18px;color:${t.muted};">${esc(label)}</div>
  <div style="margin-top:8px;padding:18px 20px;border-radius:14px;background:${t.surface};border:1px solid ${t.lineSoft};border-left:3px solid ${t.accent};font-family:${FONT_SANS};font-size:15px;line-height:24px;color:${t.ink};word-break:break-word;">${nl2br(text)}</div>`;
}

/* ── Shell ───────────────────────────────────────────────────────────────── */

function gamathonBadge(): string {
  return `<span style="display:inline-block;padding:1.5px;border-radius:999px;background:#ff2e88;background:linear-gradient(90deg,#ffc2a9,#ff2e88,#7938b9);"><span style="display:inline-block;padding:7px 14px;border-radius:999px;background:#24196b;font-family:${FONT_SANS};font-size:13px;line-height:16px;font-weight:700;font-style:italic;letter-spacing:-0.2px;color:#ffffff;white-space:nowrap;">Gamathon&nbsp;<span style="display:inline-block;padding:2px 6px;border-radius:999px;background:#ff2e88;font-family:${FONT_MONO};font-size:10px;line-height:12px;font-style:normal;font-weight:600;color:#ffffff;">4.0</span></span></span>`;
}

function headerBand(t: EmailTheme): string {
  const right =
    t.key === "arena"
      ? gamathonBadge()
      : `<span style="font-family:${FONT_SANS};font-size:12px;line-height:16px;color:${t.muted};white-space:nowrap;">UET New Campus</span>`;
  return `<tr><td class="px" bgcolor="${t.band}" style="background:${t.band};padding:18px 32px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td align="left" valign="middle"><img src="${EMAIL_LOGO_SRC}" width="116" alt="ACM Student Chapter — UET-NC" style="display:block;width:116px;max-width:116px;height:auto;border:0;outline:none;font-family:'Arial Black',Helvetica,Arial,sans-serif;font-size:20px;font-weight:900;color:#ffffff;"></td>
      <td align="right" valign="middle">${right}</td>
    </tr></table>
  </td></tr>`;
}

/** The site's marquee band, clamped to one phrase so it never overflows. */
function marqueeBand(t: EmailTheme): string {
  return `<tr><td class="px" bgcolor="${t.band}" style="background:${t.band};padding:30px 32px 26px;">
    <div style="border-top:1px solid rgba(255,255,255,0.3);border-bottom:1px solid rgba(255,255,255,0.3);padding:12px 0 8px;">
      <div class="band" style="font-family:${FONT_DISPLAY};font-size:42px;line-height:38px;font-weight:700;letter-spacing:-1.1px;text-transform:uppercase;color:#ffffff;">${esc(t.marquee)} &bull;</div>
    </div>
  </td></tr>`;
}

function footerLink(href: string, label: string, t: EmailTheme): string {
  return `<div style="margin-top:8px;font-family:${FONT_SANS};font-size:15px;line-height:20px;"><a href="${esc(href)}" style="color:${t.ink};text-decoration:none;">${esc(label)}</a></div>`;
}

function footer(t: EmailTheme): string {
  const label = (text: string) =>
    `<div style="font-family:${FONT_SANS};font-size:13px;line-height:18px;font-weight:500;color:${t.muted};">${text}</div>`;
  return `<tr><td class="px" style="padding:34px 32px 0;background:${t.ground};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td class="stack" valign="top" style="width:55%;padding-right:16px;">
        ${label("Write to us")}
        <div style="margin-top:8px;font-family:${FONT_SANS};font-size:16px;line-height:22px;font-weight:500;"><a href="mailto:${CHAPTER_INFO_EMAIL}" style="color:${t.accentInk};text-decoration:none;">${CHAPTER_INFO_EMAIL}</a></div>
        <div style="margin-top:8px;font-family:${FONT_SANS};font-size:13px;line-height:20px;color:${t.muted};">${esc(CAMPUS_LINE)}</div>
      </td>
      <td class="stack stack-gap" valign="top" style="width:45%;">
        ${label("Explore")}
        ${footerLink(`${MAIN_ORIGIN}/events`, "Events & Forms", t)}
        ${footerLink(`${GAMATHON_ORIGIN}/`, "Gamathon 4.0", t)}
        ${footerLink(`${MAIN_ORIGIN}/join`, "Join Society", t)}
      </td>
    </tr></table>
  </td></tr>
  <tr><td class="px" style="padding:26px 32px 30px;background:${t.ground};">
    <div style="border-top:1px solid ${t.lineSoft};padding-top:18px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td class="stack" valign="middle" style="font-family:${FONT_SANS};font-size:12px;line-height:18px;color:${t.muted};">&copy; 2026&ndash;27 ACM Student Chapter &mdash; UET New Campus.</td>
        <td class="stack stack-gap" align="right" valign="middle" style="font-family:${FONT_SANS};font-size:13px;line-height:18px;"><a href="${esc(INSTAGRAM_URL)}" style="color:${t.accentInk};text-decoration:none;font-weight:500;">${INSTAGRAM_HANDLE} &#8599;</a></td>
      </tr></table>
    </div>
  </td></tr>`;
}

export function emailShell(opts: {
  theme: EmailTheme;
  preheader: string;
  title: string;
  /** Status pill HTML shown under the heading. */
  statusPill?: string;
  /** Short muted label beside the pill ("Event pass", "Contact form"). */
  context?: string;
  bodyHtml: string;
}): string {
  const t = opts.theme;
  const context = opts.context
    ? `<span style="display:inline-block;margin:0 0 8px 12px;vertical-align:middle;font-family:${FONT_SANS};font-size:13px;line-height:18px;color:${t.muted};">${esc(opts.context)}</span>`
    : "";
  const status = opts.statusPill
    ? `<div style="margin-top:22px;"><span style="display:inline-block;margin:0 0 8px 0;vertical-align:middle;">${opts.statusPill}</span>${context}</div>`
    : "";
  const padding = "&zwnj;&nbsp;".repeat(40);

  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<meta name="format-detection" content="telephone=no,date=no,address=no">
<title>${esc(opts.title)}</title>
<style>
  @media only screen and (max-width:520px) {
    .px { padding-left:22px !important; padding-right:22px !important; }
    .hero { font-size:40px !important; line-height:38px !important; letter-spacing:-1.1px !important; }
    .band { font-size:30px !important; line-height:28px !important; }
    .ticket-title { font-size:28px !important; line-height:27px !important; }
    .stack { display:block !important; width:100% !important; padding-right:0 !important; text-align:left !important; }
    .stack-gap { padding-top:18px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:#ffffff;">${esc(opts.preheader)}${padding}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td align="center" style="padding:28px 12px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" bgcolor="${t.ground}" style="width:100%;max-width:600px;background:${t.ground};border:1px solid ${t.line};border-radius:20px;overflow:hidden;">
    <tr><td bgcolor="#9a46ff" style="height:4px;font-size:0;line-height:0;background:${SPECTRUM};">&nbsp;</td></tr>
    ${headerBand(t)}
    <tr><td class="px" style="padding:46px 32px 0;background:${t.ground};">
      <h1 class="hero" style="margin:0;font-family:${FONT_DISPLAY};font-size:58px;line-height:54px;font-weight:700;letter-spacing:-1.7px;text-transform:uppercase;color:${t.ink};">${esc(opts.title.toUpperCase())}</h1>
      ${status}
    </td></tr>
    <tr><td class="px" style="padding:6px 32px 40px;background:${t.ground};">
      ${opts.bodyHtml}
    </td></tr>
    ${marqueeBand(t)}
    ${footer(t)}
  </table>
</td></tr>
</table>
</body></html>`;
}
