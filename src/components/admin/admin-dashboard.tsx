"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { AcmLogo } from "@/components/acm-logo";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { PaymentStatus } from "@/lib/supabase/types";
import { formatPkr } from "@/lib/utils";

interface AdminRegistration {
  passCode: string;
  submittedAt: string;
  eventId: string;
  eventName: string;
  category: string;
  trackLabel: string | null;
  feePkr: number;
  paymentStatus: PaymentStatus;
  fullName: string;
  email: string;
  phone: string;
  university: string;
  rollNumber: string;
  teamName: string | null;
  teammates: string[];
  gameTag: string | null;
  paymentTid: string | null;
  paymentSender: string | null;
  hasProof?: boolean;
  verifiedBy?: string | null;
  verifiedAt?: string | null;
  adminNotes?: string | null;
}

interface AdminStats {
  total: number;
  pending: number;
  verified: number;
  freeConfirmed: number;
  declined: number;
  verifiedRevenuePkr: number;
}

type StatusFilter = "ALL" | PaymentStatus;

const STATUS_BADGE: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  PROOF_SUBMITTED_PENDING_VERIFY: {
    label: "Pending Review",
    className:
      "border-amber-400/45 bg-amber-400/15 text-amber-300",
  },
  PAYMENT_VERIFIED: {
    label: "Verified",
    className:
      "border-emerald-400/45 bg-emerald-500/15 text-emerald-300",
  },
  FREE_CONFIRMED: {
    label: "Free · Confirmed",
    className:
      "border-sky-400/45 bg-sky-500/15 text-sky-300",
  },
  PAYMENT_REJECTED: {
    label: "Declined",
    className:
      "border-red-400/45 bg-red-500/15 text-red-300",
  },
};

export function AdminDashboard() {
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Login form state
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Dashboard state
  const [registrations, setRegistrations] = useState<AdminRegistration[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [eventFilter, setEventFilter] = useState<string>("ALL");

  // Actions
  const [busyPassCode, setBusyPassCode] = useState<string | null>(null);
  const [proofModal, setProofModal] = useState<{
    passCode: string;
    fullName: string;
    tid: string | null;
    url: string | null;
    loading: boolean;
    error: string | null;
  } | null>(null);

  const [declineModal, setDeclineModal] = useState<{
    reg: AdminRegistration;
    note: string;
  } | null>(null);

  useEffect(() => {
    if (!supabase) {
      const raf = requestAnimationFrame(() => setAuthReady(true));
      return () => cancelAnimationFrame(raf);
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session ?? null);
      setAuthReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const fetchRegistrations = useCallback(async (accessToken: string) => {
    setLoadingList(true);
    setListError(null);
    try {
      const res = await fetch("/api/admin/registrations", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        setListError(data.error || "Could not load registrations.");
        if (res.status === 401 && supabase) {
          await supabase.auth.signOut();
        }
        return;
      }
      setRegistrations(data.registrations ?? []);
      setStats(data.stats ?? null);
    } catch {
      setListError("Network error while loading registrations.");
    } finally {
      setLoadingList(false);
    }
  }, [supabase]);

  useEffect(() => {
    const token = session?.access_token;
    if (!token) return;
    const raf = requestAnimationFrame(() => {
      void fetchRegistrations(token);
    });
    return () => cancelAnimationFrame(raf);
  }, [session?.access_token, fetchRegistrations]);

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    setSigningIn(true);
    setAuthError(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: emailInput.trim(),
        password: passwordInput,
      });
      if (error) {
        setAuthError(error.message);
        return;
      }
      setPasswordInput("");
    } catch {
      setAuthError("Could not reach Supabase Auth. Please try again.");
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setRegistrations([]);
    setStats(null);
    setBanner(null);
  };

  const handleViewProof = async (reg: AdminRegistration) => {
    if (!session?.access_token) return;
    setProofModal({
      passCode: reg.passCode,
      fullName: reg.fullName,
      tid: reg.paymentTid,
      url: null,
      loading: true,
      error: null,
    });

    try {
      const res = await fetch(
        `/api/admin/registrations/${encodeURIComponent(reg.passCode)}/proof`,
        {
          headers: { Authorization: `Bearer ${session.access_token}` },
          cache: "no-store",
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setProofModal((prev) =>
          prev
            ? {
                ...prev,
                loading: false,
                error: data.error || "Could not load receipt image.",
              }
            : null
        );
        return;
      }
      setProofModal((prev) =>
        prev ? { ...prev, loading: false, url: data.signedUrl } : null
      );
    } catch {
      setProofModal((prev) =>
        prev
          ? {
              ...prev,
              loading: false,
              error: "Network error loading payment proof.",
            }
          : null
      );
    }
  };

  const submitDecision = async (
    reg: AdminRegistration,
    decision: "verify" | "decline",
    note?: string
  ) => {
    if (!session?.access_token) return;
    setBusyPassCode(reg.passCode);
    setBanner(null);

    try {
      const res = await fetch(
        `/api/admin/registrations/${encodeURIComponent(reg.passCode)}/review`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ decision, note: note ?? "" }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setBanner({
          tone: "error",
          text: data.error || "Could not update registration status.",
        });
        return;
      }

      const emailMsg = data.alreadyInTargetState
        ? "Already in that state (no duplicate email sent)."
        : data.emailDelivery?.sent
          ? `Confirmation email sent to ${reg.email}.`
          : `Status saved, but email could not be sent to ${reg.email}.`;

      setBanner({
        tone: "ok",
        text: `${reg.passCode} (${reg.fullName}) marked ${
          decision === "verify" ? "VERIFIED" : "DECLINED"
        }. ${emailMsg}`,
      });

      setDeclineModal(null);
      await fetchRegistrations(session.access_token);
    } catch {
      setBanner({
        tone: "error",
        text: "Network error submitting review decision.",
      });
    } finally {
      setBusyPassCode(null);
    }
  };

  const eventOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of registrations) {
      map.set(r.eventId, r.eventName);
    }
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [registrations]);

  const filteredRegistrations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return registrations.filter((r) => {
      if (statusFilter !== "ALL" && r.paymentStatus !== statusFilter) {
        return false;
      }
      if (eventFilter !== "ALL" && r.eventId !== eventFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        r.passCode,
        r.fullName,
        r.email,
        r.phone,
        r.university,
        r.rollNumber,
        r.eventName,
        r.trackLabel ?? "",
        r.teamName ?? "",
        r.gameTag ?? "",
        r.paymentTid ?? "",
        r.paymentSender ?? "",
        ...r.teammates,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [registrations, searchQuery, statusFilter, eventFilter]);

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111111] text-[#F1F1F1]">
        <div className="flex items-center gap-3 text-sm text-[#A3A3A3]">
          <Loader2 className="h-4 w-4 animate-spin text-[#FF6B1A]" />
          <span>Checking session...</span>
        </div>
      </div>
    );
  }

  // --- SIGN-IN VIEW ---------------------------------------------------------
  if (!session) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#111111] px-5 py-16 text-[#F1F1F1]">
        <div className="w-full max-w-md overflow-hidden rounded-[22px] border border-white/15 bg-[#181818] shadow-2xl">
          <div className="acm-prism-strip h-1.5 w-full" aria-hidden="true" />
          <div className="p-7 sm:p-9">
            <div className="flex items-center justify-between gap-4">
              <AcmLogo variant="color-light-text" className="h-9 w-auto" />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF6B1A]/40 bg-[#FF6B1A]/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FF6B1A]">
                <Lock className="h-3 w-3" aria-hidden="true" />
                Core Team
              </span>
            </div>

            <h1 className="mt-6 font-founders text-4xl uppercase leading-none text-[#F1F1F1]">
              Admin Console
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#A3A3A3]">
              Sign in with your ACM UET-NC Supabase core-member account to
              review registrations and verify or decline payments.
            </p>

            {!supabase ? (
              <div className="mt-6 rounded-xl border border-red-400/40 bg-red-500/10 p-4 text-xs text-red-200">
                Supabase client environment variables (
                <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                <code className="font-mono">
                  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
                </code>
                ) are not configured.
              </div>
            ) : (
              <form onSubmit={handleSignIn} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block font-mono text-[11px] uppercase tracking-wider text-[#A3A3A3]"
                  >
                    Core Member Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="member@acmuetnc.tech"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#111111] px-4 py-3 text-sm text-[#F1F1F1] placeholder:text-[#787878] outline-none focus:border-[#FF6B1A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block font-mono text-[11px] uppercase tracking-wider text-[#A3A3A3]"
                  >
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#111111] px-4 py-3 text-sm text-[#F1F1F1] placeholder:text-[#787878] outline-none focus:border-[#FF6B1A]"
                  />
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={signingIn}
                  className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#FF6B1A] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#111111] transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {signingIn ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <span>Sign In to Dashboard</span>
                  )}
                </button>
              </form>
            )}

            <div className="mt-6 border-t border-white/10 pt-4 text-center">
              <Link
                href="/"
                className="text-xs font-medium text-[#A3A3A3] hover:text-[#FF6B1A]"
              >
                &larr; Return to ACM UET-NC Website
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- AUTHENTICATED DASHBOARD ----------------------------------------------
  return (
    <div className="min-h-screen bg-[#111111] text-[#F1F1F1]">
      {/* Sticky Admin Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#111111]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <div className="flex items-center gap-4">
            <Link href="/" className="inline-flex items-center">
              <AcmLogo variant="color-light-text" className="h-8 w-auto" />
            </Link>
            <span className="hidden h-5 w-px bg-white/15 sm:inline-block" />
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#FF6B1A]">
                Core Member Portal
              </p>
              <h1 className="font-founders text-xl uppercase leading-none text-white sm:text-2xl">
                Event Registrations Admin
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="hidden rounded-full border border-white/15 bg-[#181818] px-3.5 py-1.5 font-mono text-xs text-[#D4D4D4] md:inline-block">
              {session.user.email}
            </span>
            <button
              type="button"
              onClick={() =>
                session.access_token &&
                void fetchRegistrations(session.access_token)
              }
              disabled={loadingList}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-[#181818] px-3.5 py-1.5 text-xs font-semibold text-white hover:border-[#FF6B1A]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingList ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-red-400/35 bg-red-500/10 px-3.5 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8 pb-20">
        {/* Feedback Banner */}
        {banner && (
          <div
            role="status"
            className={`mb-6 flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-sm ${
              banner.tone === "ok"
                ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                : "border-red-400/40 bg-red-500/15 text-red-200"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {banner.tone === "ok" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{banner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              aria-label="Dismiss notice"
              className="cursor-pointer opacity-75 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Stats Row */}
        {stats && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-2xl border border-white/10 bg-[#181818] p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                Total
              </p>
              <p className="mt-1.5 font-founders text-4xl leading-none text-white tabular-data">
                {stats.total}
              </p>
            </div>
            <div className="rounded-2xl border border-amber-400/35 bg-amber-400/10 p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                Pending Review
              </p>
              <p className="mt-1.5 font-founders text-4xl leading-none text-amber-200 tabular-data">
                {stats.pending}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                Verified Paid
              </p>
              <p className="mt-1.5 font-founders text-4xl leading-none text-emerald-200 tabular-data">
                {stats.verified}
              </p>
            </div>
            <div className="rounded-2xl border border-sky-400/30 bg-sky-500/10 p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-sky-300">
                Free Confirmed
              </p>
              <p className="mt-1.5 font-founders text-4xl leading-none text-sky-200 tabular-data">
                {stats.freeConfirmed}
              </p>
            </div>
            <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-red-300">
                Declined
              </p>
              <p className="mt-1.5 font-founders text-4xl leading-none text-red-200 tabular-data">
                {stats.declined}
              </p>
            </div>
            <div className="rounded-2xl border border-[#FF6B1A]/35 bg-[#FF6B1A]/10 p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#FF6B1A]">
                Verified Fees
              </p>
              <p className="mt-2 font-mono text-lg font-bold leading-none text-white tabular-data">
                {formatPkr(stats.verifiedRevenuePkr)}
              </p>
            </div>
          </div>
        )}

        {/* Filter Controls */}
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#181818] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#787878]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pass code, name, email, phone, TID, team, university..."
              className="w-full rounded-xl border border-white/15 bg-[#111111] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-[#787878] outline-none focus:border-[#FF6B1A]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by event"
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 text-xs font-semibold text-white outline-none focus:border-[#FF6B1A]"
            >
              <option value="ALL">All Events ({registrations.length})</option>
              {eventOptions.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["ALL", "All"],
                  ["PROOF_SUBMITTED_PENDING_VERIFY", "Pending"],
                  ["PAYMENT_VERIFIED", "Verified"],
                  ["FREE_CONFIRMED", "Free"],
                  ["PAYMENT_REJECTED", "Declined"],
                ] as [StatusFilter, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setStatusFilter(value)}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                    statusFilter === value
                      ? "border-[#FF6B1A] bg-[#FF6B1A] text-[#111111]"
                      : "border-white/15 bg-[#111111] text-[#D4D4D4] hover:border-white/35"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error State */}
        {listError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2.5 rounded-2xl border border-red-400/40 bg-red-500/15 p-4 text-sm text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{listError}</span>
          </div>
        )}

        {/* Registrations List */}
        <div className="mt-6 space-y-4">
          {loadingList && registrations.length === 0 ? (
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-white/10 bg-[#181818] py-16 text-sm text-[#A3A3A3]">
              <Loader2 className="h-4 w-4 animate-spin text-[#FF6B1A]" />
              <span>Loading registrations...</span>
            </div>
          ) : filteredRegistrations.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#181818] py-16 text-center text-sm text-[#A3A3A3]">
              No registrations match your current filters.
            </div>
          ) : (
            filteredRegistrations.map((reg) => {
              const badge = STATUS_BADGE[reg.paymentStatus];
              const isBusy = busyPassCode === reg.passCode;
              const isPaid = reg.feePkr > 0;
              const submittedDate = new Date(reg.submittedAt).toLocaleString(
                "en-GB",
                {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                }
              );

              return (
                <article
                  key={reg.passCode}
                  className="rounded-2xl border border-white/15 bg-[#181818] p-5 transition-colors hover:border-white/25"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    {/* Left: Attendee & Event Details */}
                    <div className="min-w-0 flex-1 space-y-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-sm font-bold text-[#FF6B1A]">
                          {reg.passCode}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                        <span className="rounded-full border border-white/15 bg-[#111111] px-2.5 py-0.5 text-xs font-bold text-white">
                          {reg.eventName}
                          {reg.trackLabel ? ` — ${reg.trackLabel}` : ""}
                        </span>
                        <span className="font-mono text-xs font-bold text-[#D4D4D4] tabular-data">
                          {reg.feePkr === 0 ? "FREE" : formatPkr(reg.feePkr)}
                        </span>
                        <span className="ml-auto font-mono text-[11px] text-[#787878]">
                          {submittedDate}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 xl:grid-cols-3">
                        <div>
                          <p className="font-bold text-sm text-white">
                            {reg.fullName}
                          </p>
                          <p className="mt-0.5 text-[#A3A3A3]">
                            {reg.university}
                            {reg.rollNumber ? ` · ${reg.rollNumber}` : ""}
                          </p>
                        </div>

                        <div className="space-y-1 text-[#D4D4D4]">
                          <p className="flex items-center gap-1.5 truncate">
                            <Mail className="h-3.5 w-3.5 shrink-0 text-[#787878]" />
                            <span className="truncate">{reg.email}</span>
                          </p>
                          <p className="flex items-center gap-1.5 font-mono">
                            <Phone className="h-3.5 w-3.5 shrink-0 text-[#787878]" />
                            <span>{reg.phone}</span>
                          </p>
                        </div>

                        <div className="space-y-1 text-[#D4D4D4]">
                          {reg.teamName && (
                            <p className="flex items-center gap-1.5">
                              <Users className="h-3.5 w-3.5 shrink-0 text-[#FF6B1A]" />
                              <span>
                                <strong className="text-white">
                                  {reg.teamName}
                                </strong>
                                {reg.teammates.length > 0
                                  ? ` (${reg.teammates.join(", ")})`
                                  : ""}
                              </span>
                            </p>
                          )}
                          {reg.gameTag && (
                            <p className="font-mono text-[11px] text-[#A3A3A3]">
                              IGN/UID:{" "}
                              <span className="text-white">{reg.gameTag}</span>
                            </p>
                          )}
                          {isPaid && (
                            <p className="font-mono text-[11px] text-[#A3A3A3]">
                              TID:{" "}
                              <span className="font-bold text-white">
                                {reg.paymentTid || "N/A"}
                              </span>
                              {reg.paymentSender
                                ? ` · ${reg.paymentSender}`
                                : ""}
                            </p>
                          )}
                        </div>
                      </div>

                      {(reg.verifiedBy || reg.adminNotes) && (
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/10 pt-2.5 text-[11px] text-[#A3A3A3]">
                          {reg.verifiedBy && (
                            <span className="inline-flex items-center gap-1">
                              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                              Reviewed by{" "}
                              <strong className="text-[#D4D4D4]">
                                {reg.verifiedBy}
                              </strong>
                            </span>
                          )}
                          {reg.adminNotes && (
                            <span className="text-red-300">
                              Note: {reg.adminNotes}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Right: Actions */}
                    <div className="flex shrink-0 flex-wrap items-center gap-2 lg:flex-col lg:items-end">
                      <div className="flex flex-wrap items-center gap-2">
                        {reg.hasProof && (
                          <button
                            type="button"
                            onClick={() => void handleViewProof(reg)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-[#111111] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View Receipt
                          </button>
                        )}

                        <Link
                          href={`/gamathon/status?code=${encodeURIComponent(
                            reg.passCode
                          )}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#111111] px-3 py-2 text-xs font-semibold text-[#A3A3A3] hover:border-white/35 hover:text-white"
                        >
                          <span>Status Page</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </div>

                      {/* Verify / Decline Buttons */}
                      {reg.paymentStatus !== "FREE_CONFIRMED" && (
                        <div className="flex flex-wrap items-center gap-2">
                          {reg.paymentStatus !== "PAYMENT_VERIFIED" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void submitDecision(reg, "verify")
                              }
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-emerald-400 px-4 py-2 text-xs font-bold text-[#081C15] transition-opacity hover:opacity-90 disabled:opacity-50"
                            >
                              {isBusy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              )}
                              Verify &amp; Email
                            </button>
                          )}

                          {reg.paymentStatus !== "PAYMENT_REJECTED" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                setDeclineModal({ reg, note: "" })
                              }
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-red-400/50 bg-red-500/15 px-4 py-2 text-xs font-bold text-red-200 transition-colors hover:bg-red-500/25 disabled:opacity-50"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Decline
                            </button>
                          )}
                        </div>
                      )}

                      {reg.paymentStatus === "FREE_CONFIRMED" && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-sky-300/80">
                          <Clock className="h-3 w-3" />
                          Auto-confirmed free entry
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </main>

      {/* Payment Proof Lightbox Modal */}
      {proofModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Payment receipt for ${proofModal.passCode}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setProofModal(null)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/20 bg-[#181818] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <p className="font-mono text-xs font-bold text-[#FF6B1A]">
                  {proofModal.passCode} · {proofModal.fullName}
                </p>
                {proofModal.tid && (
                  <p className="font-mono text-[11px] text-[#A3A3A3]">
                    TID: {proofModal.tid}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setProofModal(null)}
                aria-label="Close receipt viewer"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white hover:border-[#FF6B1A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex min-h-[320px] max-h-[75vh] items-center justify-center overflow-auto bg-[#111111] p-4">
              {proofModal.loading ? (
                <div className="flex items-center gap-2 text-sm text-[#A3A3A3]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#FF6B1A]" />
                  <span>Loading payment screenshot...</span>
                </div>
              ) : proofModal.error ? (
                <p className="text-sm text-red-300">{proofModal.error}</p>
              ) : proofModal.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={proofModal.url}
                  alt={`Payment proof for ${proofModal.passCode}`}
                  className="max-h-[68vh] w-auto rounded-lg object-contain"
                />
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Decline Modal with Optional Attendee Note */}
      {declineModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Decline registration ${declineModal.reg.passCode}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setDeclineModal(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border border-white/20 bg-[#181818] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-red-400">
                  Decline Registration
                </p>
                <h2 className="mt-1 font-founders text-3xl uppercase leading-none text-white">
                  {declineModal.reg.passCode}
                </h2>
                <p className="mt-1 text-xs text-[#A3A3A3]">
                  {declineModal.reg.fullName} · {declineModal.reg.eventName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeclineModal(null)}
                aria-label="Close decline modal"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <label
              htmlFor="decline-note"
              className="mt-5 block font-mono text-[11px] uppercase tracking-wider text-[#A3A3A3]"
            >
              Reason for attendee (optional — included in email)
            </label>
            <textarea
              id="decline-note"
              rows={3}
              maxLength={500}
              value={declineModal.note}
              onChange={(e) =>
                setDeclineModal((prev) =>
                  prev ? { ...prev, note: e.target.value } : null
                )
              }
              placeholder="e.g. Transaction ID does not match the received amount. Please reply with a clearer receipt."
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#111111] p-3 text-sm text-white placeholder:text-[#787878] outline-none focus:border-red-400"
            />

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeclineModal(null)}
                className="cursor-pointer rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-[#D4D4D4] hover:border-white/40"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyPassCode === declineModal.reg.passCode}
                onClick={() =>
                  void submitDecision(
                    declineModal.reg,
                    "decline",
                    declineModal.note
                  )
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-red-500 px-5 py-2 text-xs font-bold text-white hover:bg-red-600 disabled:opacity-50"
              >
                {busyPassCode === declineModal.reg.passCode ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <XCircle className="h-3.5 w-3.5" />
                )}
                Confirm Decline &amp; Email
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
