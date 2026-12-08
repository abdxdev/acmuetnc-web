import { logoAttachment } from "@/lib/email-logo";
import {
  CHAPTER_INFO_EMAIL,
  sendChapterEmail,
} from "@/lib/mailer";
import {
  applyReviewDecision,
  findRegistration,
  getProofSignedUrl,
  type RegistrationView,
  type ReviewDecision,
} from "@/lib/registration-store";
import {
  getSiteOrigin,
  verifyReviewToken,
} from "@/lib/registration-review-token";
import { buildAttendeeReviewEmail, esc } from "@/lib/registration-emails";
import { findRegisterableEventById } from "@/lib/gamathon-config";

const MAX_NOTE_LENGTH = 500;

const STATUS_LABELS: Record<string, string> = {
  FREE_CONFIRMED: "Confirmed (free)",
  PROOF_SUBMITTED_PENDING_VERIFY: "Pending verification",
  PAYMENT_VERIFIED: "Already verified",
  PAYMENT_REJECTED: "Already declined",
};

function page(opts: {
  title: string;
  heading: string;
  tone?: "ok" | "bad" | "neutral";
  bodyHtml: string;
  status?: number;
}): Response {
  const accent =
    opts.tone === "ok" ? "#34d399" : opts.tone === "bad" ? "#fca5a5" : "#ff6b1a";

  const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta name="color-scheme" content="dark">
<title>${esc(opts.title)} — ACM UET NC</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#111;color:#f1f1f1;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;caret-color:#ff6b1a}
  ::selection{background:#ff6b1a;color:#111}
  .card{width:100%;max-width:560px;background:#181818;border:1px solid #2c2c2c;border-radius:20px;overflow:hidden}
  .bar{height:4px;background:linear-gradient(90deg,#ff6b1a,#9a46ff,#1850cd)}
  .in{padding:32px}
  .eyebrow{font:600 11px ui-monospace,Menlo,Consolas,monospace;letter-spacing:2px;text-transform:uppercase;color:${accent}}
  h1{margin:10px 0 0;font-size:28px;line-height:1.15;letter-spacing:-.5px}
  p{color:#a3a3a3;line-height:1.6;font-size:15px;margin:14px 0 0}
  dl{margin:22px 0 0}
  .r{display:flex;gap:16px;padding:10px 0;border-top:1px solid #2c2c2c;font-size:14px}
  dt{width:34%;flex:none;font:600 11px ui-monospace,Menlo,Consolas,monospace;letter-spacing:1.5px;text-transform:uppercase;color:#a3a3a3;padding-top:2px}
  dd{margin:0;color:#f1f1f1;word-break:break-word}
  .mono{font-family:ui-monospace,Menlo,Consolas,monospace}
  a{color:#ff6b1a}
  textarea{width:100%;margin-top:8px;min-height:92px;padding:12px 14px;border-radius:12px;border:1px solid #3a3a3a;background:#212121;color:#f1f1f1;font:inherit;font-size:14px;resize:vertical}
  label{display:block;margin-top:22px;font:600 11px ui-monospace,Menlo,Consolas,monospace;letter-spacing:1.5px;text-transform:uppercase;color:#a3a3a3}
  button{margin-top:22px;width:100%;padding:14px 26px;border:0;border-radius:999px;font:700 15px 'Helvetica Neue',Helvetica,Arial,sans-serif;cursor:pointer}
  .ok{background:#34d399;color:#111}
  .bad{background:#ef4444;color:#fff}
  .foot{padding:16px 32px;background:#111;border-top:1px solid #2c2c2c;font-size:12px;color:#a3a3a3}
</style></head>
<body><main class="card"><div class="bar"></div><div class="in">
<div class="eyebrow">Registration review</div>
<h1>${esc(opts.heading)}</h1>
${opts.bodyHtml}
</div><div class="foot">ACM Student Chapter — UET New Campus · ${CHAPTER_INFO_EMAIL}</div></main></body></html>`;

  return new Response(html, {
    status: opts.status ?? 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "Referrer-Policy": "no-referrer",
    },
  });
}

function problem(heading: string, message: string, status: number): Response {
  return page({
    title: heading,
    heading,
    tone: "bad",
    status,
    bodyHtml: `<p>${esc(message)}</p>`,
  });
}

function tokenProblem(reason: "invalid" | "expired"): Response {
  return reason === "expired"
    ? problem(
      "This link has expired.",
      "Review links are valid for 14 days. Update the payment status manually from the Supabase dashboard.",
      410
    )
    : problem(
      "This link isn't valid.",
      "The review link is incomplete or has been altered. Use the buttons in the original registration email.",
      400
    );
}

function detailsHtml(reg: RegistrationView): string {
  const row = (label: string, value: string, mono = false) =>
    `<div class="r"><dt>${esc(label)}</dt><dd${mono ? ' class="mono"' : ""}>${esc(value)}</dd></div>`;

  return `<dl>
    ${row("Pass code", reg.passCode, true)}
    ${row("Participant", reg.fullName)}
    ${row("Event", reg.trackLabel ? `${reg.eventName} — ${reg.trackLabel}` : reg.eventName)}
    ${row("Fee", reg.feePkr === 0 ? "Free / TBD" : `PKR ${reg.feePkr}`)}
    ${row("Payment TID", reg.paymentTid || "N/A", true)}
    ${reg.paymentSender ? row("Sender", reg.paymentSender) : ""}
    ${row("University", reg.university)}
    ${row("Email", reg.email)}
  </dl>`;
}

/** GET only shows a confirmation page, so mail scanners that pre-fetch links can't trigger a decision. */
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("t");
  const check = verifyReviewToken(token);
  if (!check.ok) return tokenProblem(check.reason);

  const reg = await findRegistration(check.passCode);
  if (!reg) {
    return problem(
      "Registration not found.",
      `No registration with pass code ${check.passCode} exists.`,
      404
    );
  }

  if (reg.paymentStatus !== "PROOF_SUBMITTED_PENDING_VERIFY") {
    return page({
      title: "Already reviewed",
      heading: "Nothing left to do.",
      tone: "neutral",
      bodyHtml: `<p>${esc(reg.fullName)}&rsquo;s registration is already marked <strong style="color:#f1f1f1">${esc(
        STATUS_LABELS[reg.paymentStatus] ?? reg.paymentStatus
      )}</strong>. No further email will be sent.</p>${detailsHtml(reg)}`,
    });
  }

  const verify = check.action === "verify";
  const proofUrl = await getProofSignedUrl(reg.passCode);

  return page({
    title: verify ? "Verify payment" : "Decline payment",
    heading: verify ? "Verify this payment?" : "Decline this payment?",
    tone: verify ? "ok" : "bad",
    bodyHtml: `<p>${verify
        ? "Confirming will mark the payment verified and email the attendee that their spot is confirmed."
        : "Confirming will mark the payment declined and email the attendee asking them to resend their receipt."
      }</p>
    ${detailsHtml(reg)}
    ${proofUrl ? `<p><a href="${esc(proofUrl)}" target="_blank" rel="noopener noreferrer">Open payment screenshot</a> (link valid for 10 minutes)</p>` : ""}
    <form method="post" action="/api/registrations/review">
      <input type="hidden" name="t" value="${esc(token ?? "")}">
      ${verify
        ? ""
        : `<label for="note">Reason for the attendee (optional)</label>
             <textarea id="note" name="note" maxlength="${MAX_NOTE_LENGTH}" placeholder="e.g. The TID doesn't match the amount received."></textarea>`
      }
      <button type="submit" class="${verify ? "ok" : "bad"}">${verify ? "Yes, verify and email attendee" : "Yes, decline and email attendee"}</button>
    </form>`,
  });
}

export async function POST(request: Request) {
  const form = await request.formData();
  const token = String(form.get("t") ?? "");
  const rawNote = String(form.get("note") ?? "").trim();
  const note = rawNote ? rawNote.slice(0, MAX_NOTE_LENGTH) : null;

  const check = verifyReviewToken(token);
  if (!check.ok) return tokenProblem(check.reason);

  const decision: ReviewDecision = check.action;
  const outcome = await applyReviewDecision(
    check.passCode,
    decision,
    decision === "decline" ? note : null
  );

  if (outcome === "not-found") {
    return problem(
      "Registration not found.",
      `No registration with pass code ${check.passCode} exists.`,
      404
    );
  }
  if (outcome === "error") {
    return problem(
      "Couldn't save the decision.",
      "Something went wrong while updating the registration. Nothing was emailed. Please try the link again.",
      500
    );
  }

  const reg = await findRegistration(check.passCode);
  if (!reg) {
    return problem("Registration not found.", "The registration disappeared.", 404);
  }

  if (outcome === "already-reviewed") {
    return page({
      title: "Already reviewed",
      heading: "Already handled.",
      tone: "neutral",
      bodyHtml: `<p>Another manager already reviewed this registration (now <strong style="color:#f1f1f1">${esc(
        STATUS_LABELS[reg.paymentStatus] ?? reg.paymentStatus
      )}</strong>). No second email was sent.</p>${detailsHtml(reg)}`,
    });
  }

  const { event, config } = await findRegisterableEventById(reg.eventId);
  const email = buildAttendeeReviewEmail(
    reg,
    getSiteOrigin(request.url),
    decision,
    decision === "decline" ? note : null,
    { event, eventInfo: config.eventInfo }
  );
  const delivery = await sendChapterEmail({
    to: reg.email,
    replyTo: CHAPTER_INFO_EMAIL,
    subject: email.subject,
    text: email.text,
    html: email.html,
    attachments: [logoAttachment()],
  });

  const verified = decision === "verify";
  const emailLine = delivery.sent
    ? `We emailed ${esc(reg.fullName)} at <strong style="color:#f1f1f1">${esc(reg.email)}</strong>.`
    : `The status was saved, but the email to <strong style="color:#f1f1f1">${esc(reg.email)}</strong> could not be sent${delivery.configured ? "" : " (email delivery isn't configured)"
    }. Please contact them manually.`;

  return page({
    title: verified ? "Payment verified" : "Payment declined",
    heading: verified ? "Payment verified." : "Payment declined.",
    tone: delivery.sent ? (verified ? "ok" : "bad") : "neutral",
    bodyHtml: `<p>${emailLine}</p>${detailsHtml(reg)}`,
  });
}
