#!/usr/bin/env node
/**
 * Renders every ACM UET NC email to .data/email-previews/ using the real
 * template code in src/lib (no copies, no extra dependencies).
 *
 *   pnpm email:preview        then open .data/email-previews/index.html
 *
 * Output (gitignored with the rest of .data/):
 *   index.html     viewer styled like the site: desktop/mobile + light/dark client
 *   email-N.html   each email on its own, exactly as it is sent
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { registerHooks } from "node:module";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "src");
const OUT = path.join(ROOT, ".data", "email-previews");

/* ── Let plain Node load the project's TS: "@/" alias, extensionless imports, JSON ── */
if (typeof registerHooks !== "function") {
  console.error("This script needs Node 22.15+ (module.registerHooks).");
  process.exit(1);
}

const EXTS = [".ts", ".tsx", ".js", ".json"];
function resolveFile(base) {
  if (fs.existsSync(base) && fs.statSync(base).isFile()) return base;
  for (const e of EXTS) if (fs.existsSync(base + e)) return base + e;
  for (const e of EXTS) {
    const p = path.join(base, "index" + e);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    let base = null;
    if (specifier.startsWith("@/")) {
      base = path.join(SRC, specifier.slice(2));
    } else if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      context.parentURL?.startsWith("file:") &&
      !context.parentURL.includes("/node_modules/")
    ) {
      base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
    }
    if (base) {
      const file = resolveFile(base);
      if (file) return nextResolve(pathToFileURL(file).href, context);
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith("file:") && url.endsWith(".json") && !url.includes("/node_modules/")) {
      const text = fs.readFileSync(fileURLToPath(url), "utf8");
      return { format: "module", source: `export default ${text};`, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});

const { buildAttendeeReceivedEmail, buildManagerEmail, buildAttendeeReviewEmail } =
  await import("../src/lib/registration-emails.ts");
const { buildContactInquiryEmail, buildJoinApplicationEmail } =
  await import("../src/lib/chapter-emails.ts");
const { EMAIL_LOGO_DATA_URI, EMAIL_LOGO_SRC } = await import("../src/lib/email-logo.ts");
const { MAIN_ORIGIN } = await import("../src/lib/domains.ts");

/* ── Fixtures ────────────────────────────────────────────────────────────── */

const tekken = {
  passCode: "GM26-A1B2C3",
  submittedAt: "2026-12-06T12:14:00.000Z",
  eventId: "gamathon-tekken-7",
  eventName: "Tekken 7",
  category: "gamathon",
  trackLabel: null,
  feePkr: 400,
  paymentStatus: "PROOF_SUBMITTED_PENDING_VERIFY",
  fullName: "Ayesha Khan",
  email: "ayesha.khan@example.com",
  phone: "+92 300 1234567",
  university: "UET Lahore — New Campus",
  rollNumber: "2023-CS-142",
  teamName: null,
  teammates: [],
  gameTag: "AyeshaK_7",
  paymentTid: "NP-84920177351",
  paymentSender: "Ayesha Khan",
  hasProof: true,
};

const pubg = {
  ...tekken,
  passCode: "GM26-D4E5F6",
  eventId: "gamathon-pubg-mobile",
  eventName: "PUBG Mobile",
  feePkr: 0,
  paymentStatus: "FREE_CONFIRMED",
  fullName: "Bilal Ahmed",
  email: "bilal.ahmed@example.com",
  phone: "+92 321 5550142",
  university: "FAST NUCES Lahore",
  rollNumber: "L23-1456",
  teamName: "Null Pointers",
  teammates: ["Hamza Ali", "Sara Qureshi", "Gul Rukh"],
  gameTag: "NP_Alpha",
  paymentTid: null,
  paymentSender: null,
  hasProof: false,
};

const workshop = {
  passCode: "ACM26-F8C210",
  submittedAt: "2026-12-06T12:30:00.000Z",
  eventId: "workshop-ai-agents",
  eventName: "AI Agents & Tooling Workshop",
  category: "workshops",
  trackLabel: "Hands-on Lab",
  feePkr: 0,
  paymentStatus: "FREE_CONFIRMED",
  fullName: "Zainab Tariq",
  email: "zainab.tariq@example.com",
  phone: "+92 301 4449812",
  university: "UET Lahore — New Campus",
  rollNumber: "2024-CS-031",
  teamName: null,
  teammates: [],
  gameTag: null,
  paymentTid: null,
  paymentSender: null,
  hasProof: false,
};

const reviewBase = `${MAIN_ORIGIN}/api/registrations/review?token=preview-token`;

const contact = {
  ticketCode: "INQ26-7C41AE",
  submittedAt: "2026-12-06T12:42:00.000Z",
  topicLabel: "Gamathon & Registration",
  routedDesk: "Event Operations Desk (Husnain)",
  fullName: "Bilal Ahmed",
  email: "bilal.ahmed@example.com",
  phone: "+92 321 5550142",
  organization: "FAST NUCES Lahore",
  message:
    "Salam! Our squad of four is coming from FAST for the Inter-University PUBG bracket on 22 December.\n\nCan you confirm whether we can check in together on the morning of the event, and whether room IDs will be shared in the WhatsApp group the night before?\n\nThanks!",
};

const join = {
  memberCode: "MEM26-9F2B1C",
  submittedAt: "2026-12-06T13:05:00.000Z",
  wingLabel: "Tech Wing — AI, Robotics & Dev",
  fullName: "Hira Siddiqui",
  email: "hira.siddiqui@example.com",
  phone: "+92 333 7771208",
  rollNumber: "2024-CS-088",
  department: "Computer Science",
  semester: "3",
  portfolioUrl: "https://github.com/hira-builds",
  motivation:
    "I have been building small robotics projects since first year and would love to help run workshops for juniors.\n\nI want to lead a beginner-friendly Arduino series and help the wing ship a chapter project this term.",
};

const PREVIEWS = [
  {
    title: "Attendee — registration received (paid)",
    to: "The registrant",
    fn: "buildAttendeeReceivedEmail",
    build: () => buildAttendeeReceivedEmail(tekken, MAIN_ORIGIN),
  },
  {
    title: "Managers — verify / decline (paid)",
    to: "Chapter inbox · payment screenshot attached",
    fn: "buildManagerEmail",
    build: () =>
      buildManagerEmail(tekken, MAIN_ORIGIN, {
        hasProof: true,
        proofFilename: "GM26-A1B2C3-payment-proof.jpg",
        verifyUrl: `${reviewBase}-verify`,
        declineUrl: `${reviewBase}-decline`,
      }),
  },
  {
    title: "Attendee — payment verified",
    to: "The registrant",
    fn: "buildAttendeeReviewEmail",
    build: () =>
      buildAttendeeReviewEmail(
        { ...tekken, paymentStatus: "PAYMENT_VERIFIED" },
        MAIN_ORIGIN,
        "verify",
        null
      ),
  },
  {
    title: "Attendee — payment declined (with reason)",
    to: "The registrant",
    fn: "buildAttendeeReviewEmail",
    build: () =>
      buildAttendeeReviewEmail(
        { ...tekken, paymentStatus: "PAYMENT_REJECTED" },
        MAIN_ORIGIN,
        "decline",
        "The transaction ID on your screenshot doesn't match the amount for Tekken 7 (PKR 400).\nPlease send a clear, uncropped screenshot of the receipt."
      ),
  },
  {
    title: "Attendee — free registration confirmed",
    to: "The registrant",
    fn: "buildAttendeeReceivedEmail",
    build: () => buildAttendeeReceivedEmail(pubg, MAIN_ORIGIN),
  },
  {
    title: "Managers — free registration",
    to: "Chapter inbox",
    fn: "buildManagerEmail",
    build: () =>
      buildManagerEmail(pubg, MAIN_ORIGIN, {
        hasProof: false,
        proofFilename: null,
        verifyUrl: null,
        declineUrl: null,
      }),
  },
  {
    title: "Contact form inquiry",
    to: "Chapter inbox · reply-to is the visitor",
    fn: "buildContactInquiryEmail",
    build: () => buildContactInquiryEmail(contact),
  },
  {
    title: "Society application",
    to: "Chapter inbox · reply-to is the applicant",
    fn: "buildJoinApplicationEmail",
    build: () => buildJoinApplicationEmail(join),
  },
  {
    title: "Attendee — any chapter event (workshop)",
    to: "The registrant",
    fn: "buildAttendeeReceivedEmail",
    build: () => buildAttendeeReceivedEmail(workshop, MAIN_ORIGIN),
  },
];

/* ── Render ──────────────────────────────────────────────────────────────── */

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

fs.mkdirSync(OUT, { recursive: true });

const rendered = PREVIEWS.map((p, i) => {
  const email = p.build();
  const sentBytes = Buffer.byteLength(email.html, "utf8");
  // In a real send the logo travels as a CID attachment; inline it for the preview.
  const html = email.html.split(EMAIL_LOGO_SRC).join(EMAIL_LOGO_DATA_URI);
  const n = i + 1;
  fs.writeFileSync(path.join(OUT, `email-${n}.html`), html, "utf8");
  return { ...p, n, email, html, sentKb: (sentBytes / 1024).toFixed(1) };
});

const FONTS = "../../src/app/fonts";

const CSS = `
@font-face{font-family:'Founders Grotesk';src:url('${FONTS}/FoundersGrotesk.woff') format('woff');font-weight:600;font-display:swap}
@font-face{font-family:'Neue Montreal';src:url('${FONTS}/NeueMontreal.woff') format('woff');font-weight:400 700;font-display:swap}
:root{--bg:#111111;--surface:#181818;--ink:#f1f1f1;--muted:#a3a3a3;--orange:#ff6b1a;--line:rgba(241,241,241,.22);--soft:rgba(255,255,255,.1);--vw:680px;--client:#ffffff}
*{box-sizing:border-box}
html{background:var(--bg);color:var(--ink)}
body{margin:0;font-family:'Neue Montreal','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:16px;line-height:24px;caret-color:var(--orange)}
::selection{background:var(--orange);color:#111}
a{color:inherit}
:focus-visible{outline:2px solid var(--orange);outline-offset:3px}
.bar{position:sticky;top:0;z-index:5;background:rgba(17,17,17,.82);backdrop-filter:blur(7px);border-bottom:1px solid var(--soft)}
.bar-in{max-width:1240px;margin:0 auto;padding:14px 32px;display:flex;align-items:center;gap:28px;flex-wrap:wrap}
.bar img{height:34px;width:auto;display:block}
.ctl{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-left:auto}
.ctl-label{font-size:13px;color:var(--muted);margin-right:2px}
.pillbtn{font:inherit;font-size:12px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;padding:8px 16px;border-radius:999px;border:1px solid rgba(241,241,241,.34);background:transparent;color:var(--ink);cursor:pointer;transition:background .25s,color .25s,border-color .25s}
.pillbtn:hover{border-color:var(--ink)}
.pillbtn[aria-pressed=true]{background:var(--orange);border-color:var(--orange);color:#111}
.sep{width:1px;height:22px;background:var(--soft);margin:0 6px}
main{max-width:1240px;margin:0 auto;padding:0 32px}
.hero{padding:72px 0 28px}
.hero h1{margin:0;font-family:'Founders Grotesk','Arial Narrow',sans-serif;font-weight:600;text-transform:uppercase;letter-spacing:-.02em;font-size:clamp(72px,13vw,168px);line-height:.76}
.hero p{margin:30px 0 0;max-width:560px;color:var(--muted);font-size:18px;line-height:26px}
.toc{display:flex;flex-wrap:wrap;gap:10px;margin:34px 0 0;padding:0;list-style:none}
.toc a{display:inline-block;text-decoration:none;font-size:12px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;padding:8px 16px;border-radius:999px;border:1px solid rgba(241,241,241,.34);transition:background .25s,color .25s}
.toc a:hover{background:var(--ink);color:#111}
.toc b{font-family:'JetBrains Mono',ui-monospace,monospace;font-weight:500;color:var(--orange);margin-right:8px;font-variant-numeric:tabular-nums}
.toc a:hover b{color:#111}
section.mail{padding:64px 0 8px;border-top:1px solid var(--soft);margin-top:56px;scroll-margin-top:70px}
.head{display:flex;gap:28px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}
.num{font-family:'JetBrains Mono',ui-monospace,monospace;font-size:13px;color:var(--orange);font-variant-numeric:tabular-nums}
.head h2{margin:6px 0 0;font-family:'Founders Grotesk','Arial Narrow',sans-serif;font-weight:600;text-transform:uppercase;letter-spacing:-.02em;font-size:clamp(44px,6vw,76px);line-height:.84}
.meta{margin:22px 0 0;display:grid;grid-template-columns:auto 1fr;gap:6px 22px;font-size:14px;line-height:22px;max-width:760px}
.meta dt{color:var(--muted)}
.meta dd{margin:0;word-break:break-word}
.mono{font-family:'JetBrains Mono',ui-monospace,monospace;font-size:13px;font-variant-numeric:tabular-nums}
.open{font-size:12px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:var(--orange);text-decoration:none;white-space:nowrap;padding-top:6px}
.stage{margin:30px 0 0;padding:34px 16px;border:1px solid var(--soft);border-radius:20px;background:var(--client);display:flex;justify-content:center;transition:background .25s}
.frame{width:var(--vw);max-width:100%;border:0;display:block;background:transparent;min-height:600px;transition:width .3s}
details{margin:18px 0 0;border:1px solid var(--soft);border-radius:14px;background:var(--surface)}
summary{cursor:pointer;padding:14px 18px;font-size:13px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
details[open] summary{border-bottom:1px solid var(--soft)}
pre{margin:0;padding:18px;white-space:pre-wrap;word-break:break-word;font-family:'JetBrains Mono',ui-monospace,monospace;font-size:12.5px;line-height:20px;color:#d4d4d4}
footer{max-width:1240px;margin:80px auto 0;padding:26px 32px 48px;border-top:1px solid var(--soft);color:var(--muted);font-size:14px;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
`;

const PAGE_JS = `
(function(){
  var root=document.documentElement;
  var frames=[].slice.call(document.querySelectorAll('iframe.frame'));
  function fit(f){
    try{
      var d=f.contentDocument; if(!d||!d.documentElement) return;
      f.style.height=(d.documentElement.scrollHeight+4)+'px';
    }catch(e){ f.style.height='1600px'; }
  }
  function fitAll(){ frames.forEach(fit); }
  frames.forEach(function(f){ f.addEventListener('load',function(){ fit(f); setTimeout(function(){fit(f);},250); }); });
  window.addEventListener('resize',fitAll);
  function group(attr,apply){
    var btns=[].slice.call(document.querySelectorAll('['+attr+']'));
    btns.forEach(function(b){ b.addEventListener('click',function(){
      btns.forEach(function(x){ x.setAttribute('aria-pressed', x===b ? 'true':'false'); });
      apply(b.getAttribute(attr));
    });});
  }
  group('data-vw',function(v){ root.style.setProperty('--vw',v+'px'); setTimeout(fitAll,340); });
  group('data-client',function(v){ root.style.setProperty('--client', v==='dark' ? '#0b0b0b' : '#ffffff'); });
})();
`;

const toc = rendered
  .map((r) => `<li><a href="#mail-${r.n}"><b>${String(r.n).padStart(2, "0")}</b>${esc(r.title)}</a></li>`)
  .join("");

const sections = rendered
  .map(
    (r) => `
<section class="mail" id="mail-${r.n}">
  <div class="head">
    <div><div class="num">${String(r.n).padStart(2, "0")}</div><h2>${esc(r.title)}</h2></div>
    <a class="open" href="email-${r.n}.html" target="_blank" rel="noopener">Open on its own ↗</a>
  </div>
  <dl class="meta">
    <dt>Subject</dt><dd>${esc(r.email.subject)}</dd>
    <dt>Goes to</dt><dd>${esc(r.to)}</dd>
    <dt>Template</dt><dd class="mono">${esc(r.fn)}</dd>
    <dt>HTML size</dt><dd class="mono">${r.sentKb} KB <span style="color:var(--muted)">(Gmail clips messages over 102 KB)</span></dd>
  </dl>
  <div class="stage"><iframe class="frame" title="${esc(r.title)}" srcdoc="${esc(r.html)}"></iframe></div>
  <details><summary>Plain-text version</summary><pre>${esc(r.email.text)}</pre></details>
</section>`
  )
  .join("\n");

const index = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Email previews — ACM UET NC</title>
<style>${CSS}</style>
</head><body>
<div class="bar"><div class="bar-in">
  <img src="${EMAIL_LOGO_DATA_URI}" alt="ACM Student Chapter — UET-NC">
  <div class="ctl">
    <span class="ctl-label">Viewport</span>
    <button class="pillbtn" data-vw="680" aria-pressed="true">Desktop</button>
    <button class="pillbtn" data-vw="390" aria-pressed="false">Mobile</button>
    <span class="sep"></span>
    <span class="ctl-label">Mail client</span>
    <button class="pillbtn" data-client="light" aria-pressed="true">Light</button>
    <button class="pillbtn" data-client="dark" aria-pressed="false">Dark</button>
  </div>
</div></div>
<main>
  <div class="hero">
    <h1>Email<br>previews</h1>
    <p>${rendered.length} templates rendered from the real code in <span class="mono">src/lib</span>. Regenerate with <span class="mono">pnpm email:preview</span>.</p>
    <ul class="toc">${toc}</ul>
  </div>
  ${sections}
</main>
<footer><span>ACM Student Chapter — UET New Campus</span><span class="mono">Generated ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC</span></footer>
<script>${PAGE_JS}</script>
</body></html>
`;

fs.writeFileSync(path.join(OUT, "index.html"), index, "utf8");

console.log(`Rendered ${rendered.length} emails to ${path.relative(ROOT, OUT)}/`);
for (const r of rendered) console.log(`  email-${r.n}.html  ${r.sentKb.padStart(5)} KB  ${r.title}`);
console.log(`  index.html`);
