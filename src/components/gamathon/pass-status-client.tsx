"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  Lock,
  MapPin,
  Printer,
  RefreshCw,
  Search,
  Ticket,
  X,
  XCircle,
} from "lucide-react";
import { CHAPTER_CONTACT_EMAIL } from "@/data/contact";
import type { GamathonEventInfo } from "@/data/events";
import { emptyGamathonEventInfo } from "@/lib/gamathon-config-types";
import { downloadPassImage, printPassImage } from "@/lib/pass-image";
import type { PaymentStatus } from "@/lib/supabase/types";
import { formatPkr } from "@/lib/utils";
import { VerifiedPhotoFrame } from "./verified-photo-frame";

interface PublicRegistrationStatus {
  passCode: string;
  submittedAt: string;
  eventId: string;
  eventName: string;
  category: string;
  trackLabel: string | null;
  feePkr: number;
  paymentStatus: PaymentStatus;
  isVerified: boolean;
  fullName: string;
  university: string;
  teamName: string | null;
  gameTag: string | null;
  verifiedAt: string | null;
  adminNotes: string | null;
  eventImage: string;
  eventDateLabel: string;
  eventVenue: string;
  isTbd: boolean;
}

type Tone = "verified" | "pending" | "rejected";
type StepState = "done" | "current" | "error" | "upcoming";

interface StatusMeta {
  tone: Tone;
  color: string;
  label: string;
  detail: string;
  heroLine: string;
  headline: [string, string];
  stamp: string;
  Icon: typeof CheckCircle2;
}

function getStatusMeta(r: PublicRegistrationStatus): StatusMeta {
  if (r.isVerified) {
    return {
      tone: "verified",
      color: "#34d399",
      label:
        r.paymentStatus === "FREE_CONFIRMED"
          ? "Confirmed · Free Entry Locked"
          : "Payment Verified · You're In!",
      detail:
        "Your slot is confirmed. Print your pass slip and create your Verified Player Frame below!",
      heroLine: "Your slot is locked. Grab your pass and frame below.",
      headline: ["YOU'RE", "IN!"],
      stamp: "Verified",
      Icon: CheckCircle2,
    };
  }
  if (r.paymentStatus === "PAYMENT_REJECTED") {
    return {
      tone: "rejected",
      color: "#fca5a5",
      label: "Payment Declined · Action Needed",
      detail: `Reply to ${CHAPTER_CONTACT_EMAIL} with a clear receipt & pass code ${r.passCode}.`,
      heroLine: "We couldn't verify that payment. Details are on your pass.",
      headline: ["ACTION", "NEEDED"],
      stamp: "Declined",
      Icon: XCircle,
    };
  }
  return {
    tone: "pending",
    color: "#fdb913",
    label: "Pending Verification",
    detail:
      "Our chapter treasury is reviewing your payment screenshot. You'll receive an email as soon as it's verified.",
    heroLine: "Our treasury is reviewing your payment. Hang tight.",
    headline: ["HOLD", "TIGHT"],
    stamp: "In Review",
    Icon: Clock,
  };
}

function buildSteps(r: PublicRegistrationStatus, tone: Tone) {
  const paid = r.feePkr > 0;
  const steps: { label: string; state: StepState }[] = [
    { label: "Registered", state: "done" },
    {
      label: paid ? "Payment review" : "Free entry",
      state: r.isVerified ? "done" : tone === "rejected" ? "error" : "current",
    },
    { label: "Pass verified", state: r.isVerified ? "done" : "upcoming" },
  ];
  return steps;
}

function formatDay(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Karachi",
  });
}

/** Decorative barcode derived from the pass serial, so each ticket looks unique. */
function Barcode({ value }: { value: string }) {
  const chars = Array.from(value.padEnd(14, "0"));
  const bars = chars.flatMap((ch) => {
    const c = ch.charCodeAt(0);
    return [(c % 3) + 1, ((c >> 2) % 2) + 1];
  });
  return (
    <div
      aria-hidden="true"
      className="flex h-11 items-stretch overflow-hidden rounded-sm"
    >
      {bars.map((w, i) => (
        <span
          key={i}
          style={{ width: w * 2 }}
          className={i % 2 === 0 ? "bg-white/85" : "bg-transparent"}
        />
      ))}
    </div>
  );
}

function StatusStepper({
  steps,
  color,
}: {
  steps: { label: string; state: StepState }[];
  color: string;
}) {
  return (
    <ol aria-label="Pass progress" className="flex items-start">
      {steps.map((step, i) => {
        const prev = steps[i - 1];
        const filled = prev?.state === "done" && step.state !== "upcoming";
        return (
          <li
            key={step.label}
            className="relative flex flex-1 flex-col items-center text-center"
          >
            {i > 0 && (
              <span
                aria-hidden="true"
                className={`absolute right-1/2 top-[15px] h-0.5 w-full ${filled
                    ? "bg-gradient-to-r from-[#FF2E88] to-[#FF8B9A]"
                    : "bg-white/15"
                  }`}
              />
            )}
            <span
              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold ${step.state === "done"
                  ? "border-[#FF2E88] bg-[#FF2E88] text-white"
                  : step.state === "error"
                    ? "border-[#fca5a5] bg-[#fca5a5] text-[#3b0d0d]"
                    : step.state === "current"
                      ? "bg-[#18104a]"
                      : "border-white/25 bg-[#18104a] text-white/45"
                }`}
              style={
                step.state === "current"
                  ? { borderColor: color, color }
                  : undefined
              }
            >
              {step.state === "done" ? (
                <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
              ) : step.state === "error" ? (
                <X className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
              ) : step.state === "current" ? (
                <span
                  className="h-2.5 w-2.5 animate-pulse rounded-full"
                  style={{ backgroundColor: color }}
                />
              ) : (
                i + 1
              )}
            </span>
            <span
              className={`mt-2 font-mono text-[10px] font-bold uppercase tracking-wider sm:text-[11px] ${step.state === "upcoming" ? "text-white/45" : "text-white/85"
                }`}
            >
              {step.label}
              {step.state === "error" ? " · Declined" : ""}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function TicketSkeleton() {
  return (
    <div
      role="status"
      className="gamathon-pill-border"
      style={{ borderRadius: 26 }}
    >
      <span className="sr-only">Checking your pass…</span>
      <div
        className="animate-pulse space-y-6 bg-[#18104a] p-6 sm:p-8"
        style={{ borderRadius: 24 }}
      >
        <div className="h-5 w-56 rounded-full bg-white/10" />
        <div className="h-44 rounded-2xl bg-white/[0.07]" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((n) => (
            <div key={n} className="space-y-2">
              <div className="h-3 w-20 rounded-full bg-white/10" />
              <div className="h-5 w-32 rounded-full bg-white/[0.07]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const HOW_IT_WORKS = [
  {
    n: "01",
    title: "Enter your serial",
    body: "Find the GM26 code on your registration slip or confirmation email and drop it in above.",
  },
  {
    n: "02",
    title: "We verify payment",
    body: "Our treasury checks your screenshot. You'll get an email the moment your slot clears.",
  },
  {
    n: "03",
    title: "Unlock the extras",
    body: "Verified players print their pass, unlock the photo frame, and the most-liked post gets free games all day.",
  },
];

function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works-heading">
      <h2
        id="how-it-works-heading"
        className="gamathon-climate text-2xl uppercase leading-none text-white sm:text-3xl"
      >
        How it works
      </h2>
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
        {HOW_IT_WORKS.map((s) => (
          <article
            key={s.n}
            className="rounded-2xl border border-white/20 bg-[#18104a]/90 p-6 transition-all hover:-translate-y-1 hover:border-[#FF2E88]"
          >
            <span className="gamathon-climate text-4xl leading-none text-[#FF2E88]">
              {s.n}
            </span>
            <h3 className="mt-4 text-base font-extrabold text-white">
              {s.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              {s.body}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

function LockedTeaser() {
  return (
    <section className="relative mt-8 overflow-hidden rounded-2xl border border-dashed border-[#FFC2A9]/40 bg-gradient-to-r from-[#312188] via-[#4633B0]/80 to-[#24196b] p-6 sm:p-8">
      <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFC2A9]/40 bg-[#18104a]/80 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#FFC2A9]">
            <Lock className="h-3.5 w-3.5 text-[#FF2E88]" aria-hidden="true" />
            Locked until verified
          </span>
          <h3 className="gamathon-climate mt-3 text-2xl uppercase leading-tight text-white sm:text-3xl">
            Player Photo Frame &amp; Free Games All Day
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-white/80">
            Once our core team verifies your payment screenshot, come back here
            to drop your photo into the official{" "}
            <strong className="text-white">Gamathon 4.0 frame</strong>. Post it
            on LinkedIn or a public Instagram account — the post with the most
            likes gets{" "}
            <strong className="text-[#34d399]">free games all day!</strong>
          </p>
        </div>
        <Image
          src="/gamathon/dual-controllers.png"
          alt=""
          aria-hidden="true"
          width={320}
          height={162}
          className="h-28 w-auto object-contain opacity-70 grayscale-[0.35] drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)] sm:h-36"
        />
      </div>
    </section>
  );
}

export function PassStatusFallback() {
  return (
    <main className="flex-1 py-24 text-center">
      <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#18104a] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#FFC2A9]">
        <span className="h-2 w-2 animate-pulse rounded-full bg-[#FF2E88]" />
        Loading pass tracker
      </span>
    </main>
  );
}

export function PassStatusClient({
  eventInfo = emptyGamathonEventInfo(),
}: {
  eventInfo?: GamathonEventInfo;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialCode = (searchParams.get("code") ?? "").trim().toUpperCase();

  const [codeInput, setCodeInput] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<PublicRegistrationStatus | null>(null);

  const lookupCode = useCallback(async (rawCode: string) => {
    const cleaned = rawCode.trim().toUpperCase();
    if (!cleaned) {
      setErrorMsg("Enter your pass code (for example, GM26-A1B2C3).");
      setResult(null);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/registrations/status?code=${encodeURIComponent(cleaned)}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (!res.ok) {
        setResult(null);
        setErrorMsg(
          data.error || "Could not find a registration for that pass code."
        );
        return;
      }
      setResult(data.registration as PublicRegistrationStatus);
    } catch {
      setResult(null);
      setErrorMsg("Network error while checking your pass code. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-check when opened via ?code=GM26-XXXXXX (e.g. from confirmation/verification email)
  useEffect(() => {
    if (!initialCode) return;
    const raf = requestAnimationFrame(() => {
      void lookupCode(initialCode);
    });
    return () => cancelAnimationFrame(raf);
  }, [initialCode, lookupCode]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    if (!cleaned) return;
    setCodeInput(cleaned);
    router.replace(`?code=${encodeURIComponent(cleaned)}`, { scroll: false });
    void lookupCode(cleaned);
  };

  const passImageOpts = result
    ? {
      pass: {
        passCode: result.passCode,
        submittedAt: result.submittedAt,
        eventId: result.eventId,
        eventName: result.eventName,
        trackLabel: result.trackLabel,
        feePkr: result.feePkr,
        paymentStatus: result.paymentStatus,
        fullName: result.fullName,
        university: result.university,
        teamName: result.teamName,
        gameTag: result.gameTag,
        paymentTid: null,
        hasProofUpload: result.feePkr > 0,
      },
      eventImage: result.eventImage,
      theme:
        result.category === "gamathon"
          ? ("arena" as const)
          : ("ochi" as const),
      isTbd: result.isTbd,
      eventInfo,
    }
    : null;

  const meta = result ? getStatusMeta(result) : null;
  const steps = result && meta ? buildSteps(result, meta.tone) : [];
  const feeLabel = result
    ? result.isTbd
      ? "TBD"
      : result.feePkr === 0
        ? "FREE"
        : formatPkr(result.feePkr)
    : "";
  const compact = Boolean(result);
  const headline = meta?.headline ?? (["YOUR", "PASS"] as [string, string]);
  const StatusIcon = meta?.Icon;

  return (
    <main className="flex-1">
      {/* Hero — same cosmic-indigo stage as the Gamathon hub */}
      <section className="relative overflow-hidden">
        <Image
          src="/gamathon/shard-left.png"
          alt=""
          width={140}
          height={140}
          aria-hidden="true"
          className="pointer-events-none absolute left-[56%] top-8 hidden h-auto w-20 rotate-12 opacity-95 md:block lg:w-24"
        />
        <Image
          src="/gamathon/shard-left.png"
          alt=""
          width={90}
          height={90}
          aria-hidden="true"
          className="pointer-events-none absolute -left-4 bottom-10 hidden h-auto w-14 opacity-90 sm:block"
        />
        <Image
          src="/gamathon/shard-right.png"
          alt=""
          width={140}
          height={140}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 right-6 hidden h-auto w-20 opacity-95 md:block lg:w-24"
        />
        <span
          aria-hidden="true"
          className="absolute left-12 top-14 hidden h-2.5 w-2.5 rounded-full bg-white sm:block"
        />
        <span
          aria-hidden="true"
          className="absolute right-14 top-20 hidden h-2 w-2 rounded-full bg-white sm:block"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-12 left-[68%] hidden h-2 w-2 rounded-full bg-white sm:block"
        />

        <div
          className={`relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-10 ${compact
              ? "py-10 sm:py-12 lg:py-14"
              : "py-12 sm:py-16 lg:py-20"
            }`}
        >
          <div className="lg:col-span-7">
            <p className="mb-2 text-sm font-semibold italic tracking-wide text-[#FFD6B8] sm:text-base">
              ACM UET NC Presents
            </p>

            <div className="relative inline-block">
              <h1
                aria-live="polite"
                className={`gamathon-climate gamathon-sunset-text uppercase tracking-tight ${compact
                    ? "text-[44px] leading-[42px] sm:text-[60px] sm:leading-[56px] xl:text-[72px] xl:leading-[66px]"
                    : "text-[56px] leading-[52px] sm:text-[84px] sm:leading-[76px] xl:text-[104px] xl:leading-[94px]"
                  }`}
              >
                <span className="block">{headline[0]}</span>
                <span className="block">{headline[1]}</span>
              </h1>

              <div
                aria-hidden="true"
                className={`absolute hidden rotate-[-8deg] items-center justify-center drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)] sm:flex ${compact
                    ? "-right-[88px] -top-5 h-24 w-24"
                    : "-right-[100px] -top-4 h-28 w-28 md:-right-[120px] md:h-32 md:w-32"
                  }`}
              >
                <Image
                  src="/gamathon/sticker-burst.png"
                  alt=""
                  fill
                  sizes="128px"
                  className="object-contain"
                />
                <span className="gamathon-script relative z-10 -mt-1 text-center text-base leading-tight text-[#24196b] md:text-xl">
                  Gamathon
                  <br />
                  4.0
                </span>
              </div>
            </div>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
              {meta
                ? meta.heroLine
                : "Enter your pass serial to see if your payment is verified, print your event pass, and unlock your Verified Player Frame."}
            </p>

            {/* Lookup card — same gradient-bordered shell as the hub countdown */}
            <form
              onSubmit={handleSubmit}
              aria-label="Look up a pass"
              className="gamathon-pill-border mt-7 max-w-xl"
            >
              <div className="rounded-[10px] bg-[#18104a]/95 p-4 sm:p-5">
                <label
                  htmlFor="pass-code"
                  className="flex items-center gap-1.5 border-b border-white/15 pb-3 text-xs font-bold uppercase tracking-wider text-[#FFD6B8]"
                >
                  <Ticket
                    className="h-3.5 w-3.5 text-[#FF2E88]"
                    aria-hidden="true"
                  />
                  Pass serial
                </label>

                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#FF8B9A]"
                      aria-hidden="true"
                    />
                    <input
                      id="pass-code"
                      type="text"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                      placeholder="GM26-A1B2C3"
                      autoComplete="off"
                      spellCheck={false}
                      className="h-12 w-full rounded-full border border-white/15 bg-[#24196b]/85 pl-11 pr-5 font-mono text-sm font-bold uppercase tracking-wider text-white outline-none transition-colors placeholder:font-normal placeholder:text-white/40 focus:border-[#FF2E88]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex h-12 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#FF2E88] px-7 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#ff4997] disabled:cursor-wait disabled:opacity-70"
                  >
                    {loading ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Checking</span>
                      </>
                    ) : (
                      <>
                        <span>Check Status</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-3 text-xs text-white/65">
                  On your registration slip or confirmation email, e.g.{" "}
                  <span className="font-mono text-[#FFC2A9]">GM26-A1B2C3</span>
                </p>

                {errorMsg && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2.5 rounded-xl border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3 text-sm text-[var(--error-ink)]"
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{errorMsg}</span>
                  </div>
                )}
              </div>
            </form>
          </div>

          <div className="relative hidden items-center justify-center lg:col-span-5 lg:flex">
            <div
              aria-hidden="true"
              className={`absolute rounded-full bg-[#FF2E88]/30 blur-3xl ${compact ? "h-56 w-56" : "h-72 w-72"
                }`}
            />
            <Image
              src="/gamathon/controller-blue.png"
              alt=""
              aria-hidden="true"
              width={600}
              height={482}
              priority
              className={`relative z-10 h-auto w-full -rotate-6 object-contain drop-shadow-[0_24px_38px_rgba(12,6,48,0.65)] ${compact ? "max-w-[300px]" : "max-w-[430px]"
                }`}
            />
          </div>
        </div>

        {/* Light-gray ribbon, matching the hub hero strip */}
        <div className="border-t border-white/40 bg-[#E9E9EE] text-[#24196b]">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-4 sm:flex-row sm:px-6 sm:py-5 lg:px-10">
            <div className="flex items-center gap-4">
              <Link
                href="/gamathon"
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#24196b] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#24196b] transition-colors hover:bg-[#24196b] hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Gamathon Arena
              </Link>
              <span className="hidden text-xs font-bold uppercase tracking-wider text-[#24196b]/85 md:inline">
                {eventInfo.shortDateLabel} ·{" "}
                {eventInfo.venue}
              </span>
            </div>

            <Link
              href="/gamathon#brackets"
              className="gamathon-climate text-lg uppercase text-[#24196b] underline decoration-[3px] underline-offset-4 transition-colors hover:text-[#FF2E88] sm:text-2xl"
            >
              REGISTER HERE
            </Link>
          </div>
        </div>
      </section>

      {/* Result / empty state */}
      <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-10">
        {loading && !result && <TicketSkeleton />}

        {!loading && !result && <HowItWorks />}

        {result && meta && passImageOpts && StatusIcon && (
          <>
            <div className="drop-shadow-[0_28px_44px_rgba(10,5,38,0.55)]">
              <section
                aria-live="polite"
                aria-label={`Pass ${result.passCode}`}
                className="gamathon-pill-border gamathon-ticket"
                style={{ borderRadius: 26 }}
              >
                <div
                  className="grid overflow-hidden bg-[#18104a] lg:grid-cols-[minmax(0,1fr)_288px]"
                  style={{ borderRadius: 24 }}
                >
                  {/* Status banner */}
                  <div
                    className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 px-6 py-4 sm:px-8 lg:col-start-1 lg:row-start-1"
                    style={{ backgroundColor: `${meta.color}24` }}
                  >
                    <div className="flex items-center gap-3">
                      <StatusIcon
                        className="h-7 w-7 shrink-0"
                        style={{ color: meta.color }}
                        aria-hidden="true"
                      />
                      <div>
                        <p
                          className="font-mono text-xs font-bold uppercase tracking-widest"
                          style={{ color: meta.color }}
                        >
                          {meta.label}
                        </p>
                        <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-white/80">
                          {meta.detail}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void lookupCode(result.passCode)}
                      disabled={loading}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:border-white/60 disabled:opacity-60"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                        aria-hidden="true"
                      />
                      Refresh
                    </button>
                  </div>

                  {/* Main: cover, progress, details */}
                  <div className="lg:col-start-1 lg:row-start-2">
                    <div className="relative h-44 overflow-hidden bg-[#120b38] sm:h-56">
                      <Image
                        src={result.eventImage}
                        alt=""
                        fill
                        sizes="(max-width: 1024px) 100vw, 720px"
                        className="object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#18104a] via-[#18104a]/40 to-transparent"
                      />
                      <span className="absolute right-6 top-4 rounded-full border border-white/25 bg-[#18104a]/95 px-3 py-1 font-mono text-xs font-bold text-white tabular-data sm:right-8">
                        {feeLabel}
                      </span>
                      <div className="absolute inset-x-6 bottom-4 sm:inset-x-8">
                        {result.trackLabel && (
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#FFC2A9]">
                            {result.trackLabel}
                          </p>
                        )}
                        <h2 className="gamathon-climate text-3xl uppercase leading-none text-white sm:text-4xl">
                          {result.eventName}
                        </h2>
                      </div>
                    </div>

                    <div className="space-y-7 px-6 py-6 sm:px-8">
                      <StatusStepper steps={steps} color={meta.color} />

                      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 border-t border-white/10 pt-6 text-sm sm:grid-cols-3">
                        <div>
                          <dt className="font-mono text-[10px] uppercase tracking-wider text-white/55">
                            Participant
                          </dt>
                          <dd className="mt-1 font-bold text-white">
                            {result.fullName}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[10px] uppercase tracking-wider text-white/55">
                            University
                          </dt>
                          <dd className="mt-1 font-bold text-white">
                            {result.university}
                          </dd>
                        </div>
                        {result.teamName && (
                          <div>
                            <dt className="font-mono text-[10px] uppercase tracking-wider text-white/55">
                              Squad / Team
                            </dt>
                            <dd className="mt-1 font-bold text-white">
                              {result.teamName}
                            </dd>
                          </div>
                        )}
                        {result.gameTag && (
                          <div>
                            <dt className="font-mono text-[10px] uppercase tracking-wider text-white/55">
                              Game Tag / UID
                            </dt>
                            <dd className="mt-1 break-all font-mono font-bold text-white">
                              {result.gameTag}
                            </dd>
                          </div>
                        )}
                      </dl>

                      <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-xs text-white/80">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar
                            className="h-3.5 w-3.5 text-[#FF2E88]"
                            aria-hidden="true"
                          />
                          {result.eventDateLabel}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin
                            className="h-3.5 w-3.5 text-[#FF8B9A]"
                            aria-hidden="true"
                          />
                          {result.eventVenue}
                        </span>
                      </div>

                      {result.adminNotes && (
                        <div className="rounded-xl border border-red-400/35 bg-red-500/10 p-3.5 text-xs text-red-100">
                          <span className="block font-mono text-[10px] uppercase tracking-wider text-red-300">
                            Note from the Chapter Team
                          </span>
                          <p className="mt-1 leading-relaxed">
                            {result.adminNotes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Tear-off stub */}
                  <aside className="flex flex-col justify-between gap-7 border-t-2 border-dashed border-white/25 bg-[#120b38]/75 px-6 py-6 sm:px-8 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:border-l-2 lg:border-t-0 lg:px-6">
                    <div className="space-y-5">
                      <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[#FFC2A9]">
                        <Ticket
                          className="h-3.5 w-3.5 text-[#FF2E88]"
                          aria-hidden="true"
                        />
                        Admit one
                      </p>

                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-white/55">
                          Pass serial
                        </p>
                        <p className="mt-1 break-all font-mono text-2xl font-extrabold tracking-wider text-white">
                          {result.passCode}
                        </p>
                      </div>

                      <Barcode value={result.passCode} />

                      <dl className="grid grid-cols-2 gap-4 border-t border-white/10 pt-5 lg:grid-cols-1">
                        <div>
                          <dt className="font-mono text-[10px] uppercase tracking-wider text-white/55">
                            Entry fee
                          </dt>
                          <dd className="gamathon-climate mt-1 text-xl text-[#FFD6B8]">
                            {feeLabel}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[10px] uppercase tracking-wider text-white/55">
                            Registered
                          </dt>
                          <dd className="mt-1 font-mono text-sm font-bold text-white">
                            {formatDay(result.submittedAt)}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div
                      className="gamathon-climate -rotate-6 self-start rounded-lg border-2 px-4 py-1.5 text-lg uppercase tracking-wider"
                      style={{ color: meta.color, borderColor: meta.color }}
                    >
                      {meta.stamp}
                    </div>
                  </aside>

                  {/* Actions strip, same light ribbon as the hub */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/40 bg-[#E9E9EE] px-6 py-4 text-[#24196b] sm:px-8 lg:col-start-1 lg:row-start-3">
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => void printPassImage(passImageOpts)}
                        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#FF2E88] px-5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#ff4997]"
                      >
                        <Printer className="h-4 w-4" aria-hidden="true" />
                        Print Pass Slip
                      </button>
                      <button
                        type="button"
                        onClick={() => void downloadPassImage(passImageOpts)}
                        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border-2 border-[#24196b] px-5 text-xs font-extrabold uppercase tracking-wider text-[#24196b] transition-colors hover:bg-[#24196b] hover:text-white"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        Download PNG
                      </button>
                    </div>
                    <p className="hidden text-base font-extrabold sm:block">
                      Fun Mode,{" "}
                      <span className="font-semibold italic text-[#24196b]/80">
                        All Day!
                      </span>
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {result.isVerified ? (
              <VerifiedPhotoFrame
                eventInfo={eventInfo}
                attendee={{
                  passCode: result.passCode,
                  fullName: result.fullName,
                  eventName: result.eventName,
                  trackLabel: result.trackLabel,
                  university: result.university,
                  teamName: result.teamName,
                }}
              />
            ) : (
              <LockedTeaser />
            )}
          </>
        )}
      </div>
    </main>
  );
}
