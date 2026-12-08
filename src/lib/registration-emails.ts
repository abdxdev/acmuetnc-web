import type { ChapterEvent, GamathonEventInfo } from "@/data/events";
import { emptyGamathonEventInfo } from "@/lib/gamathon-config-types";
import { GAMATHON_ORIGIN, MAIN_ORIGIN } from "@/lib/domains";
import {
  FONT_SANS,
  button,
  detailRows,
  emailShell,
  esc,
  firstName,
  link,
  nl2br,
  panelHeading,
  paragraph,
  pill,
  themeForCategory,
  ticketCard,
  type BuiltEmail,
  type EmailTheme,
  type Row,
} from "@/lib/email-layout";
import { CHAPTER_INFO_EMAIL } from "@/lib/mailer";
import type { RegistrationView, ReviewDecision } from "@/lib/registration-store";

/* ──────────────────────────────────────────────────────────────────────────
 * Email templates for the event registration flow.
 * Shares the same unified ACM UET NC chapter visual language as society
 * applications and contact inquiries (`email-layout.ts`), so every event —
 * Gamathon, hackathons, workshops, or future chapter events — works out of
 * the box. Gamathon-specific perks (pass status link, photo frame challenge)
 * are only attached when `reg.category === "gamathon"`.
 * ────────────────────────────────────────────────────────────────────────── */

export { esc };
export type { BuiltEmail };

export interface RegistrationEmailContext {
  event?: ChapterEvent | null;
  eventInfo?: GamathonEventInfo | null;
}

function resolveEvent(
  _reg: RegistrationView,
  ctx?: RegistrationEmailContext
): ChapterEvent | null {
  return ctx?.event ?? null;
}

function resolveEventInfo(ctx?: RegistrationEmailContext): GamathonEventInfo {
  return ctx?.eventInfo ?? emptyGamathonEventInfo();
}

function feeLabelFor(
  reg: RegistrationView,
  ctx?: RegistrationEmailContext
): string {
  if (reg.feePkr > 0) return `PKR ${reg.feePkr}`;
  return resolveEvent(reg, ctx)?.feeIsTbd ? "TBD" : "Free";
}

function eventLabel(reg: RegistrationView): string {
  return reg.trackLabel ? `${reg.eventName} — ${reg.trackLabel}` : reg.eventName;
}

function whatsappGroupUrlFor(
  reg: RegistrationView,
  ctx?: RegistrationEmailContext
): string | null {
  const event = resolveEvent(reg, ctx);
  if (event?.whatsappGroupUrl) return event.whatsappGroupUrl;
  const info = resolveEventInfo(ctx);
  return reg.category === "gamathon" && info.whatsappGroupUrl
    ? info.whatsappGroupUrl
    : null;
}

/** The pass: event, when/where, pass code and fee. */
function passTicket(
  reg: RegistrationView,
  t: EmailTheme,
  ctx?: RegistrationEmailContext
): string {
  const event = resolveEvent(reg, ctx);
  const info = resolveEventInfo(ctx);
  const dateLine =
    event?.dateLabel ?? (reg.category === "gamathon" ? info.dateLabel : "");
  const venueLine =
    event?.venue ?? (reg.category === "gamathon" ? info.venue : "");
  return ticketCard(
    {
      title: eventLabel(reg),
      lines: [dateLine, venueLine],
      stubs: [
        { label: "Pass code", value: reg.passCode, highlight: true },
        { label: "Fee", value: feeLabelFor(reg, ctx), mono: true },
      ],
    },
    t
  );
}

function participantRows(
  reg: RegistrationView,
  opts: { forManager: boolean },
  t?: EmailTheme
): Row[] {
  const rows: Row[] = [];
  if (opts.forManager) {
    rows.push({ label: "Participant", value: reg.fullName, strong: true });
    rows.push({
      label: "Email",
      value: reg.email,
      html: t ? link(`mailto:${reg.email}`, reg.email, t) : undefined,
    });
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

/** Plain-text event block (the HTML shows these on the pass card instead). */
function eventRows(
  reg: RegistrationView,
  ctx?: RegistrationEmailContext
): Row[] {
  const event = resolveEvent(reg, ctx);
  const info = resolveEventInfo(ctx);
  const dateLabel =
    event?.dateLabel ?? (reg.category === "gamathon" ? info.dateLabel : "");
  const venue =
    event?.venue ?? (reg.category === "gamathon" ? info.venue : "");
  const rows: Row[] = [
    { label: "Pass code", value: reg.passCode, mono: true, strong: true },
    { label: "Event", value: eventLabel(reg) },
  ];
  if (dateLabel) rows.push({ label: "Date", value: dateLabel });
  if (venue) rows.push({ label: "Venue", value: venue });
  rows.push({ label: "Fee", value: feeLabelFor(reg, ctx), strong: true });
  return rows;
}

function plainRows(rows: Row[]): string[] {
  return rows.map((r) => `${r.label}: ${r.value}`);
}

function buildPassStatusUrl(reg: RegistrationView, origin: string): string {
  const code = encodeURIComponent(reg.passCode);
  if (origin === MAIN_ORIGIN && reg.category === "gamathon") {
    return `${GAMATHON_ORIGIN}/status?code=${code}`;
  }
  return `${origin}/gamathon/status?code=${code}`;
}

function strong(text: string, t: EmailTheme): string {
  return `<strong style="color:${t.ink};">${esc(text)}</strong>`;
}

function whatsappGroupHtml(url: string, isGamathon: boolean, t: EmailTheme): string {
  const copy = isGamathon
    ? "Join the official WhatsApp group for match schedules, room IDs, bracket announcements, and check-in updates."
    : "Join the official WhatsApp group for schedules, announcements, and check-in updates.";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;border-collapse:separate;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:16px;"><tr><td style="padding:22px 24px 12px;">
    ${panelHeading("Official participants group", t.ink, 26)}
    <p style="margin:12px 0 0;font-family:${FONT_SANS};font-size:14px;line-height:22px;color:#374151;">${copy}</p>
    <div style="margin-top:18px;">${button(url, "Join WhatsApp group", "whatsapp", t)}</div>
  </td></tr></table>`;
}

function whatsappGroupText(url: string, isGamathon: boolean): string[] {
  return [
    "",
    "OFFICIAL PARTICIPANTS WHATSAPP GROUP:",
    isGamathon
      ? "Join for match schedules, room IDs, bracket updates, and check-in announcements:"
      : "Join for schedules, announcements, and check-in updates:",
    url,
  ];
}

function socialChallengeHtml(statusUrl: string, t: EmailTheme): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;border-collapse:separate;background:${t.band};border:1px solid #32204a;border-radius:16px;"><tr><td style="padding:24px 24px 14px;">
    <span style="display:inline-block;padding:6px 12px;border-radius:999px;background:${t.accent};font-family:${FONT_SANS};font-size:11px;font-weight:700;letter-spacing:1.2px;line-height:14px;text-transform:uppercase;color:${t.onAccent};">Win free games all day</span>
    <div style="margin-top:16px;">${panelHeading("Upload your pic & flex your official Gamathon 4.0 frame!", "#ffffff", 30)}</div>
    <p style="margin:14px 0 0;font-family:${FONT_SANS};font-size:14px;line-height:23px;color:${t.bandMuted};">Your pass is verified, which unlocks our custom <strong style="color:#ffffff;">Gamathon 4.0 Photo Frame</strong>. Drop your photo into the frame, download it, and post it on <strong style="color:#ffffff;">LinkedIn</strong> or a <strong style="color:#ffffff;">public Instagram account</strong> tagging <strong style="color:#ffb280;">@acmuetnewcampus</strong> &amp; <strong style="color:#ffb280;">#Gamathon4</strong>. The post with the <strong style="color:#ffffff;">most likes</strong> wins <strong style="color:#ffffff;">FREE games all day at Gamathon 4.0!</strong></p>
    <div style="margin-top:20px;">${button(statusUrl, "Create your framed post", "primary", t)}</div>
  </td></tr></table>`;
}

function socialChallengeText(statusUrl: string): string[] {
  return [
    "",
    "WIN FREE GAMES ALL DAY!",
    "Your verified pass unlocks the official Gamathon 4.0 Photo Frame.",
    "Upload your photo, download your framed card, and post it on LinkedIn or a public Instagram account tagging @acmuetnewcampus & #Gamathon4.",
    "The post with the most likes wins FREE games all day at Gamathon 4.0!",
    `Create your frame & check pass status: ${statusUrl}`,
  ];
}

/* 1 ─ Attendee: registration received ───────────────────────────────────── */
export function buildAttendeeReceivedEmail(
  reg: RegistrationView,
  origin: string,
  ctx?: RegistrationEmailContext
): BuiltEmail {
  const t = themeForCategory(reg.category);
  const isGamathon = reg.category === "gamathon";
  const paid = reg.paymentStatus === "PROOF_SUBMITTED_PENDING_VERIFY";
  const name = firstName(reg.fullName);
  const statusUrl = isGamathon ? buildPassStatusUrl(reg, origin) : null;
  const whatsappUrl = whatsappGroupUrlFor(reg, ctx);

  const tidRow: Row[] =
    paid && reg.paymentTid ? [{ label: "Payment TID", value: reg.paymentTid, mono: true }] : [];
  const rows: Row[] = [
    ...eventRows(reg, ctx),
    ...participantRows(reg, { forManager: false }),
    ...tidRow,
  ];

  const lead = paid
    ? `Thanks for registering for ${strong(eventLabel(reg), t)}. Your payment screenshot has been sent to our team for verification. We&rsquo;ll email you again as soon as it&rsquo;s checked.`
    : `Thanks for registering for ${strong(eventLabel(reg), t)}. Your spot is confirmed &mdash; keep your pass code handy for check-in.`;

  const statusAction =
    isGamathon && statusUrl
      ? paid
        ? `<div style="margin-top:28px;">${button(statusUrl, "Check pass status", "outline", t)}</div>`
        : socialChallengeHtml(statusUrl, t)
      : "";

  const followUpCopy = paid
    ? isGamathon
      ? "Keep your pass code ready &mdash; you can check your live verification status anytime below, and once verified you&rsquo;ll also unlock our custom Gamathon 4.0 photo frame challenge."
      : "Keep your pass code ready &mdash; we&rsquo;ll send your confirmation email as soon as our team verifies your payment."
    : "Show this pass code at the registration desk on the day.";

  const html = emailShell({
    theme: t,
    preheader: paid
      ? `Pass ${reg.passCode} — payment verification pending.`
      : `Pass ${reg.passCode} — your registration is confirmed.`,
    context: "Event pass",
    title: paid ? "We've got your registration." : "You're registered.",
    statusPill: paid
      ? pill("Pending verification", "amber", t)
      : pill("Confirmed", "green", t),
    bodyHtml:
      paragraph(`Hi ${esc(name)},<br>${lead}`, t, { size: 16 }) +
      passTicket(reg, t, ctx) +
      detailRows([...participantRows(reg, { forManager: false }), ...tidRow], t) +
      paragraph(followUpCopy, t) +
      (whatsappUrl ? whatsappGroupHtml(whatsappUrl, isGamathon, t) : "") +
      statusAction,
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
    ...(whatsappUrl ? whatsappGroupText(whatsappUrl, isGamathon) : []),
    ...(isGamathon && statusUrl
      ? paid
        ? ["", `Track your live pass status anytime: ${statusUrl}`]
        : socialChallengeText(statusUrl)
      : []),
    "",
    `Questions? Write to ${CHAPTER_INFO_EMAIL}.`,
    "— ACM Student Chapter, UET New Campus",
  ].join("\n");

  return {
    subject: `[ACM UET NC ${reg.passCode}] ${paid ? "Registration Received (Pending Verification)" : "Registration Confirmed"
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
  },
  ctx?: RegistrationEmailContext
): BuiltEmail {
  const t = themeForCategory(reg.category);
  const paid = reg.paymentStatus === "PROOF_SUBMITTED_PENDING_VERIFY";
  const canReview = paid && Boolean(opts.verifyUrl && opts.declineUrl);

  const paymentRows: Row[] = paid
    ? [
      { label: "Payment TID", value: reg.paymentTid || "N/A", mono: true, strong: true },
      ...(reg.paymentSender ? [{ label: "Sender", value: reg.paymentSender } as Row] : []),
      {
        label: "Screenshot",
        value: opts.hasProof ? `Attached (${opts.proofFilename})` : "Not received",
      },
    ]
    : [];

  // Plain-text rows keep the full event block; the HTML shows it on the pass.
  const rows: Row[] = [
    ...eventRows(reg, ctx),
    ...participantRows(reg, { forManager: true }),
    ...paymentRows,
  ];

  const actions = canReview
    ? `<div style="margin-top:30px;">
        ${button(opts.verifyUrl!, "Verify payment", "success", t)}
        ${button(opts.declineUrl!, "Decline", "danger", t)}
      </div>
      ${paragraph("Each button opens a confirmation page first. Nothing is sent to the attendee until you confirm there. Links expire in 14 days.", t, { size: 12, marginTop: 4 })}`
    : paid
      ? paragraph(
        "One-click review links are unavailable (no signing secret configured). Reply to this email to reach the attendee directly.",
        t,
        { marginTop: 24 }
      )
      : paragraph(
        "Free registration &mdash; nothing to verify. The attendee has been sent their confirmation.",
        t,
        { marginTop: 24 }
      );

  const html = emailShell({
    theme: t,
    preheader: `${reg.fullName} · ${reg.eventName} · ${feeLabelFor(reg, ctx)}`,
    context: paid ? "Payment review" : "New registration",
    title: paid ? "Verify this payment." : "New registration.",
    statusPill: paid
      ? pill("Awaiting your decision", "amber", t)
      : pill("Free · confirmed", "green", t),
    bodyHtml:
      paragraph(
        `${strong(reg.fullName, t)} just registered for ${strong(eventLabel(reg), t)}.${paid ? " Check the attached screenshot against the TID below." : ""}`,
        t,
        { size: 16 }
      ) +
      passTicket(reg, t, ctx) +
      detailRows([...participantRows(reg, { forManager: true }, t), ...paymentRows], t) +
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
  note: string | null,
  ctx?: RegistrationEmailContext
): BuiltEmail {
  const t = themeForCategory(reg.category);
  const isGamathon = reg.category === "gamathon";
  const name = firstName(reg.fullName);
  const verified = decision === "verify";
  const statusUrl = isGamathon ? buildPassStatusUrl(reg, origin) : null;
  const whatsappUrl = whatsappGroupUrlFor(reg, ctx);
  const rows = eventRows(reg, ctx);
  const noteHtml = note
    ? `<div style="margin-top:24px;padding:16px 18px;border-radius:14px;background:#fef2f2;border:1px solid #fecaca;border-left:3px solid #dc2626;font-family:${FONT_SANS};font-size:15px;line-height:23px;color:${t.ink};"><span style="display:block;margin-bottom:4px;font-family:${FONT_SANS};font-size:13px;line-height:18px;color:#b91c1c;font-weight:600;">Note from the team</span>${nl2br(note)}</div>`
    : "";

  const verifiedExtrasHtml =
    (whatsappUrl ? whatsappGroupHtml(whatsappUrl, isGamathon, t) : "") +
    (isGamathon && statusUrl
      ? socialChallengeHtml(statusUrl, t)
      : paragraph("Show this pass code at the registration desk on the day.", t, {
        marginTop: 26,
      }));

  const html = emailShell({
    theme: t,
    preheader: verified
      ? isGamathon
        ? `Payment verified — you're confirmed for ${reg.eventName}! Plus unlock your Gamathon 4.0 frame — most-liked post gets FREE games all day.`
        : `Payment verified — you're confirmed for ${reg.eventName}!`
      : `We couldn't verify your payment for ${reg.eventName}.`,
    context: "Payment update",
    title: verified ? "Payment verified. You're in." : "We couldn't verify your payment.",
    statusPill: verified ? pill("Verified", "green", t) : pill("Declined", "red", t),
    bodyHtml:
      paragraph(
        verified
          ? `Hi ${esc(name)},<br>Good news &mdash; we&rsquo;ve verified your payment and your spot at ${strong(eventLabel(reg), t)} is confirmed. Bring your pass code to check-in.`
          : `Hi ${esc(name)},<br>We weren&rsquo;t able to verify the payment you submitted for ${strong(eventLabel(reg), t)}, so your registration isn&rsquo;t confirmed yet.`,
        t,
        { size: 16 }
      ) +
      noteHtml +
      passTicket(reg, t, ctx) +
      (verified
        ? verifiedExtrasHtml
        : paragraph(
          `To fix this, reply to this email (or write to ${link(`mailto:${CHAPTER_INFO_EMAIL}`, CHAPTER_INFO_EMAIL, t)}) with a clear screenshot of your receipt and the correct transaction ID, quoting pass code ${strong(reg.passCode, t)}. We&rsquo;ll take another look.`,
          t,
          { marginTop: 26 }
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
      ? [
        ...(whatsappUrl ? whatsappGroupText(whatsappUrl, isGamathon) : []),
        ...(isGamathon && statusUrl
          ? socialChallengeText(statusUrl)
          : ["", "Show this pass code at the registration desk on the day."]),
      ]
      : [
        "",
        `To fix this, reply to this email (or write to ${CHAPTER_INFO_EMAIL}) with a clear screenshot of your receipt and the correct transaction ID, quoting pass code ${reg.passCode}.`,
      ]),
    "",
    "— ACM Student Chapter, UET New Campus",
  ].join("\n");

  return {
    subject: verified
      ? `[ACM UET NC ${reg.passCode}] Payment Verified — You're Confirmed for ${reg.eventName}`
      : `[ACM UET NC ${reg.passCode}] Payment Could Not Be Verified — ${reg.eventName}`,
    text,
    html,
  };
}
