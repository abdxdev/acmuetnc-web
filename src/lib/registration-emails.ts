import { ALL_REGISTERABLE_EVENTS } from "@/data/events";
import { EMAIL_LOGO_SRC } from "@/lib/email-logo";
import { CHAPTER_INFO_EMAIL } from "@/lib/mailer";
import type { RegistrationView, ReviewDecision } from "@/lib/registration-store";

/* ──────────────────────────────────────────────────────────────────────────
 * Email templates for the registration flow.
 * Styling mirrors the site (DESIGN.md): #111 ground, #181818 surface, ACM
 * Signal Orange accent, prism-gradient top bar, mono data labels. Gamathon
 * registrations switch to the Gamathon indigo / electric-pink palette.
 * Everything is table-based with inline styles so it survives email clients.
 * ────────────────────────────────────────────────────────────────────────── */

const FONT_SANS = "'Helvetica Neue',Helvetica,Arial,sans-serif";
const FONT_MONO = "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

const C = {
  bg: "#111111",
  surface: "#181818",
  subtle: "#212121",
  line: "#2c2c2c",
  ink: "#f1f1f1",
  muted: "#a3a3a3",
  green: "#34d399",
  red: "#fca5a5",
  redStrong: "#ef4444",
} as const;

interface Theme {
  headerBg: string;
  accent: string;
}

function themeFor(category: string): Theme {
  return category === "gamathon"
    ? { headerBg: "#24196b", accent: "#ff2e88" }
    : { headerBg: "#1b0e2a", accent: "#ff6b1a" };
}

export function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function feeLabelFor(reg: RegistrationView): string {
  return reg.feePkr === 0 ? "Free / TBD" : `PKR ${reg.feePkr}`;
}

function eventLabel(reg: RegistrationView): string {
  return reg.trackLabel ? `${reg.eventName} — ${reg.trackLabel}` : reg.eventName;
}

function findEvent(reg: RegistrationView) {
  return ALL_REGISTERABLE_EVENTS.find((e) => e.id === reg.eventId) ?? null;
}

type Row = { label: string; value: string; mono?: boolean; strong?: boolean };

function rowsHtml(rows: Row[]): string {
  const body = rows
    .map(
      (r) => `<tr>
        <td style="padding:10px 0;border-top:1px solid ${C.line};width:36%;vertical-align:top;font-family:${FONT_MONO};font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${C.muted};">${esc(r.label)}</td>
        <td style="padding:10px 0;border-top:1px solid ${C.line};vertical-align:top;font-family:${r.mono ? FONT_MONO : FONT_SANS};font-size:14px;line-height:1.5;color:${C.ink};${r.strong ? "font-weight:700;" : ""}">${esc(r.value)}</td>
      </tr>`
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:24px 0 0;">${body}</table>`;
}

function pillHtml(label: string, tone: "accent" | "green" | "red" | "amber", theme: Theme): string {
  const tones = {
    accent: { fg: theme.accent, bg: "rgba(255,255,255,0.06)", bd: theme.accent },
    green: { fg: C.green, bg: "rgba(16,185,129,0.14)", bd: "rgba(16,185,129,0.42)" },
    red: { fg: C.red, bg: "rgba(239,68,68,0.14)", bd: "rgba(239,68,68,0.45)" },
    amber: { fg: "#fdb913", bg: "rgba(253,185,19,0.12)", bd: "rgba(253,185,19,0.4)" },
  }[tone];
  return `<span style="display:inline-block;padding:5px 14px;border-radius:999px;background:${tones.bg};border:1px solid ${tones.bd};color:${tones.fg};font-family:${FONT_MONO};font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;">${esc(label)}</span>`;
}

function buttonHtml(
  href: string,
  label: string,
  style: { bg: string; fg: string; border?: string }
): string {
  return `<a href="${esc(href)}" style="display:inline-block;padding:13px 26px;border-radius:999px;background:${style.bg};color:${style.fg};border:1px solid ${style.border ?? style.bg};font-family:${FONT_SANS};font-size:14px;font-weight:700;text-decoration:none;">${esc(label)}</a>`;
}

function paragraph(html: string, color: string = C.muted): string {
  return `<p style="margin:16px 0 0;font-family:${FONT_SANS};font-size:15px;line-height:1.6;color:${color};">${html}</p>`;
}

function shell(opts: {
  origin: string;
  category: string;
  preheader: string;
  eyebrow: string;
  title: string;
  statusPill?: string;
  bodyHtml: string;
}): string {
  const theme = themeFor(opts.category);

  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${esc(opts.title)}</title>
</head>
<body style="margin:0;padding:0;background:${C.bg};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:${C.bg};">${esc(opts.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${C.bg}" style="background:${C.bg};">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:${C.surface};border:1px solid ${C.line};border-radius:20px;overflow:hidden;">
    <tr><td bgcolor="#9a46ff" style="height:4px;font-size:0;line-height:0;background:linear-gradient(90deg,#ff6b1a,#9a46ff,#1850cd);">&nbsp;</td></tr>
    <tr><td bgcolor="${theme.headerBg}" style="background:${theme.headerBg};padding:20px 32px;">
      <img src="${EMAIL_LOGO_SRC}" width="112" alt="ACM Student Chapter — UET-NC" style="display:block;width:112px;max-width:112px;height:auto;border:0;outline:none;font-family:'Arial Black',Helvetica,Arial,sans-serif;font-size:24px;font-weight:900;color:#ffffff;">
    </td></tr>
    <tr><td style="padding:32px;">
      <div style="font-family:${FONT_MONO};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${theme.accent};">${esc(opts.eyebrow)}</div>
      <h1 style="margin:10px 0 0;font-family:${FONT_SANS};font-size:28px;line-height:1.15;font-weight:700;letter-spacing:-0.5px;color:${C.ink};">${esc(opts.title)}</h1>
      ${opts.statusPill ? `<div style="margin-top:16px;">${opts.statusPill}</div>` : ""}
      ${opts.bodyHtml}
    </td></tr>
    <tr><td style="padding:20px 32px;background:${C.bg};border-top:1px solid ${C.line};">
      <p style="margin:0;font-family:${FONT_SANS};font-size:12px;line-height:1.6;color:${C.muted};">ACM Student Chapter — UET New Campus<br>Questions? Write to <a href="mailto:${CHAPTER_INFO_EMAIL}" style="color:${theme.accent};text-decoration:none;">${CHAPTER_INFO_EMAIL}</a></p>
    </td></tr>
  </table>
</td></tr>
</table>
</body></html>`;
}

export interface BuiltEmail {
  subject: string;
  text: string;
  html: string;
}

function firstName(full: string): string {
  return full.trim().split(/\s+/)[0] || full;
}

function participantRows(reg: RegistrationView, opts: { forManager: boolean }): Row[] {
  const rows: Row[] = [];
  if (opts.forManager) {
    rows.push({ label: "Participant", value: reg.fullName, strong: true });
    rows.push({ label: "Email", value: reg.email });
    rows.push({ label: "Phone", value: reg.phone });
  }
  rows.push({
    label: "University",
    value: `${reg.university}${reg.rollNumber ? ` · ${reg.rollNumber}` : ""}`,
  });
  if (reg.teamName) rows.push({ label: "Team", value: reg.teamName });
  if (reg.teammates.length) rows.push({ label: "Teammates", value: reg.teammates.join(", ") });
  if (reg.gameTag) rows.push({ label: "Tag / Handle", value: reg.gameTag });
  return rows;
}

function eventRows(reg: RegistrationView): Row[] {
  const event = findEvent(reg);
  const rows: Row[] = [
    { label: "Pass code", value: reg.passCode, mono: true, strong: true },
    { label: "Event", value: eventLabel(reg) },
  ];
  if (event?.dateLabel) rows.push({ label: "Date", value: event.dateLabel });
  if (event?.venue) rows.push({ label: "Venue", value: event.venue });
  rows.push({ label: "Fee", value: feeLabelFor(reg), strong: true });
  return rows;
}

function plainRows(rows: Row[]): string[] {
  return rows.map((r) => `${r.label}: ${r.value}`);
}

/* 1 ─ Attendee: registration received ───────────────────────────────────── */
export function buildAttendeeReceivedEmail(
  reg: RegistrationView,
  origin: string
): BuiltEmail {
  const theme = themeFor(reg.category);
  const paid = reg.paymentStatus === "PROOF_SUBMITTED_PENDING_VERIFY";
  const name = firstName(reg.fullName);

  const rows: Row[] = [
    ...eventRows(reg),
    ...participantRows(reg, { forManager: false }),
    ...(paid && reg.paymentTid
      ? [{ label: "Payment TID", value: reg.paymentTid, mono: true } as Row]
      : []),
  ];

  const lead = paid
    ? `Thanks for registering for <strong style="color:${C.ink};">${esc(eventLabel(reg))}</strong>. Your payment screenshot has been sent to our team for verification. We&rsquo;ll email you again as soon as it&rsquo;s checked.`
    : `Thanks for registering for <strong style="color:${C.ink};">${esc(eventLabel(reg))}</strong>. Your spot is confirmed &mdash; keep your pass code handy for check-in.`;

  const html = shell({
    origin,
    category: reg.category,
    preheader: paid
      ? `Pass ${reg.passCode} — payment verification pending.`
      : `Pass ${reg.passCode} — your registration is confirmed.`,
    eyebrow: "Event pass",
    title: paid ? "We've got your registration." : "You're registered.",
    statusPill: paid
      ? pillHtml("Pending verification", "amber", theme)
      : pillHtml("Confirmed", "green", theme),
    bodyHtml:
      paragraph(`Hi ${esc(name)},<br>${lead}`) +
      rowsHtml(rows) +
      paragraph(
        paid
          ? "Keep your pass code ready &mdash; you&rsquo;ll need it at check-in once your payment is verified."
          : "Show this pass code at the registration desk on the day."
      ),
  });

  const text = [
    `Hi ${name},`,
    "",
    paid
      ? `Thanks for registering for ${eventLabel(reg)}. Your payment screenshot has been sent to our team for verification; we'll email you again once it's checked.`
      : `Thanks for registering for ${eventLabel(reg)}. Your spot is confirmed — keep your pass code handy for check-in.`,
    "",
    `Status: ${paid ? "Pending verification" : "Confirmed"}`,
    ...plainRows(rows),
    "",
    `Questions? Write to ${CHAPTER_INFO_EMAIL}.`,
    "— ACM Student Chapter, UET New Campus",
  ].join("\n");

  return {
    subject: `[ACM UET-NC ${reg.passCode}] ${
      paid ? "Registration Received (Pending Verification)" : "Registration Confirmed"
    } — ${reg.eventName}`,
    text,
    html,
  };
}

/* 2 ─ Managers: new registration (+ screenshot attached) ────────────────── */
export function buildManagerEmail(
  reg: RegistrationView,
  origin: string,
  opts: {
    hasProof: boolean;
    proofFilename: string | null;
    verifyUrl: string | null;
    declineUrl: string | null;
  }
): BuiltEmail {
  const theme = themeFor(reg.category);
  const paid = reg.paymentStatus === "PROOF_SUBMITTED_PENDING_VERIFY";
  const canReview = paid && Boolean(opts.verifyUrl && opts.declineUrl);

  const rows: Row[] = [
    ...eventRows(reg),
    ...participantRows(reg, { forManager: true }),
    ...(paid
      ? [
          { label: "Payment TID", value: reg.paymentTid || "N/A", mono: true, strong: true } as Row,
          ...(reg.paymentSender
            ? [{ label: "Sender", value: reg.paymentSender } as Row]
            : []),
          {
            label: "Screenshot",
            value: opts.hasProof ? `Attached (${opts.proofFilename})` : "Not received",
          } as Row,
        ]
      : []),
  ];

  const actions = canReview
    ? `<div style="margin-top:28px;">
        ${buttonHtml(opts.verifyUrl!, "Verify payment", { bg: C.green, fg: C.bg })}
        <span style="display:inline-block;width:10px;"></span>
        ${buttonHtml(opts.declineUrl!, "Decline", { bg: "transparent", fg: C.red, border: "rgba(239,68,68,0.6)" })}
      </div>
      ${paragraph("Each button opens a confirmation page first. Nothing is sent to the attendee until you confirm there. Links expire in 14 days.", C.muted).replace("font-size:15px", "font-size:12px")}`
    : paid
      ? paragraph(
          "One-click review links are unavailable (no signing secret configured). Reply to this email to reach the attendee directly."
        )
      : paragraph("Free registration &mdash; nothing to verify. The attendee has been sent their confirmation.");

  const html = shell({
    origin,
    category: reg.category,
    preheader: `${reg.fullName} · ${reg.eventName} · ${feeLabelFor(reg)}`,
    eyebrow: paid ? "Payment review" : "New registration",
    title: paid ? "Verify this payment." : "New registration.",
    statusPill: paid
      ? pillHtml("Awaiting your decision", "amber", theme)
      : pillHtml("Free · confirmed", "green", theme),
    bodyHtml:
      paragraph(
        `<strong style="color:${C.ink};">${esc(reg.fullName)}</strong> just registered for <strong style="color:${C.ink};">${esc(eventLabel(reg))}</strong>.${paid ? " Check the attached screenshot against the TID below." : ""}`
      ) +
      rowsHtml(rows) +
      actions,
  });

  const text = [
    `${reg.fullName} registered for ${eventLabel(reg)}.`,
    "",
    ...plainRows(rows),
    "",
    ...(canReview
      ? [
          `VERIFY:  ${opts.verifyUrl}`,
          `DECLINE: ${opts.declineUrl}`,
          "(Each link opens a confirmation page first. Links expire in 14 days.)",
        ]
      : paid
        ? ["Reply to this email to reach the attendee."]
        : ["Free registration — nothing to verify."]),
  ].join("\n");

  return {
    subject: `[ACM Registration ${reg.passCode}] ${paid ? "Payment review — " : ""}${reg.eventName} — ${reg.fullName}`,
    text,
    html,
  };
}

/* 3 ─ Attendee: verified / declined ─────────────────────────────────────── */
export function buildAttendeeReviewEmail(
  reg: RegistrationView,
  origin: string,
  decision: ReviewDecision,
  note: string | null
): BuiltEmail {
  const theme = themeFor(reg.category);
  const name = firstName(reg.fullName);
  const verified = decision === "verify";
  const rows = eventRows(reg);
  const noteHtml = note
    ? `<div style="margin-top:20px;padding:14px 16px;border-radius:12px;background:${C.subtle};border-left:3px solid ${C.redStrong};font-family:${FONT_SANS};font-size:14px;line-height:1.55;color:${C.ink};"><span style="display:block;margin-bottom:4px;font-family:${FONT_MONO};font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${C.muted};">Note from the team</span>${esc(note).replace(/\n/g, "<br>")}</div>`
    : "";

  const html = shell({
    origin,
    category: reg.category,
    preheader: verified
      ? `Payment verified — you're confirmed for ${reg.eventName}.`
      : `We couldn't verify your payment for ${reg.eventName}.`,
    eyebrow: "Payment update",
    title: verified ? "Payment verified. You're in." : "We couldn't verify your payment.",
    statusPill: verified
      ? pillHtml("Verified", "green", theme)
      : pillHtml("Declined", "red", theme),
    bodyHtml:
      paragraph(
        verified
          ? `Hi ${esc(name)},<br>Good news &mdash; we&rsquo;ve verified your payment and your spot at <strong style="color:${C.ink};">${esc(eventLabel(reg))}</strong> is confirmed. Bring your pass code to check-in.`
          : `Hi ${esc(name)},<br>We weren&rsquo;t able to verify the payment you submitted for <strong style="color:${C.ink};">${esc(eventLabel(reg))}</strong>, so your registration isn&rsquo;t confirmed yet.`
      ) +
      noteHtml +
      rowsHtml(rows) +
      (verified
        ? ""
        : paragraph(
            `To fix this, reply to this email (or write to <a href="mailto:${CHAPTER_INFO_EMAIL}" style="color:${theme.accent};text-decoration:none;">${CHAPTER_INFO_EMAIL}</a>) with a clear screenshot of your receipt and the correct transaction ID, quoting pass code <strong style="color:${C.ink};">${esc(reg.passCode)}</strong>. We&rsquo;ll take another look.`
          )),
  });

  const text = [
    `Hi ${name},`,
    "",
    verified
      ? `Good news — we've verified your payment and your spot at ${eventLabel(reg)} is confirmed. Bring your pass code to check-in.`
      : `We weren't able to verify the payment you submitted for ${eventLabel(reg)}, so your registration isn't confirmed yet.`,
    ...(note ? ["", `Note from the team: ${note}`] : []),
    "",
    ...plainRows(rows),
    ...(verified
      ? []
      : [
          "",
          `To fix this, reply to this email (or write to ${CHAPTER_INFO_EMAIL}) with a clear screenshot of your receipt and the correct transaction ID, quoting pass code ${reg.passCode}.`,
        ]),
    "",
    "— ACM Student Chapter, UET New Campus",
  ].join("\n");

  return {
    subject: verified
      ? `[ACM UET-NC ${reg.passCode}] Payment Verified — You're Confirmed for ${reg.eventName}`
      : `[ACM UET-NC ${reg.passCode}] Payment Could Not Be Verified — ${reg.eventName}`,
    text,
    html,
  };
}
