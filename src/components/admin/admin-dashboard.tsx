"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Database,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { AcmLogo } from "@/components/acm-logo";
import { TextMask } from "@/components/ochi/animations";
import { OchiFilterPill } from "@/components/ochi/rounded-button";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatPkr } from "@/lib/utils";
import { AdminLogin } from "./admin-login";
import {
  DeclineModal,
  ProofModal,
  TicketModal,
  type DeclineModalState,
  type ProofModalState,
} from "./admin-modals";
import { RegistrationRow } from "./registration-row";
import {
  CATALOG_BRACKETS,
  CATALOG_PROGRAM_IDS,
  getBracketMeta,
  getProgramMeta,
  type BracketMeta,
} from "./event-programs";
import {
  HAIRLINE,
  HAIRLINE_SOFT,
  STATUS_FILTERS,
  matchesQuery,
  tally,
  type AdminRegistration,
  type StatusFilter,
  type StorageBackend,
  type Tally,
  type ViewMode,
} from "./admin-types";

const EYEBROW =
  "font-mono text-[11px] uppercase tracking-[0.18em] text-[#A3A3A3]";

export function AdminDashboard() {
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [registrations, setRegistrations] = useState<AdminRegistration[]>([]);
  const [storageBackend, setStorageBackend] = useState<StorageBackend | null>(
    null
  );
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);

  // Event-wise selection: program (event) -> bracket, plus list layout.
  // `programChoice === null` means "use the first event that has data".
  const [programChoice, setProgramChoice] = useState<string | null>(null);
  const [bracketFilter, setBracketFilter] = useState<string>("ALL");
  const [viewMode, setViewMode] = useState<ViewMode>("grouped");
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const [busyPassCode, setBusyPassCode] = useState<string | null>(null);
  const [proofModal, setProofModal] = useState<ProofModalState | null>(null);
  const [ticketReg, setTicketReg] = useState<AdminRegistration | null>(null);
  const [declineModal, setDeclineModal] = useState<DeclineModalState | null>(
    null
  );

  // --- Auth ----------------------------------------------------------------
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

  // --- Data ----------------------------------------------------------------
  const fetchRegistrations = useCallback(
    async (accessToken: string) => {
      setLoadingList(true);
      setListError(null);
      try {
        const res = await fetch("/api/admin/registrations", {
          headers: { Authorization: `Bearer ${accessToken}` },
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
        setStorageBackend(data.storageBackend ?? null);
      } catch {
        setListError("Network error while loading registrations.");
      } finally {
        setLoadingList(false);
      }
    },
    [supabase]
  );

  useEffect(() => {
    const token = session?.access_token;
    if (!token) return;
    const raf = requestAnimationFrame(() => {
      void fetchRegistrations(token);
    });
    return () => cancelAnimationFrame(raf);
  }, [session?.access_token, fetchRegistrations]);

  // Success toasts clear themselves; errors stay until dismissed.
  useEffect(() => {
    if (!banner || banner.tone === "error") return;
    const id = setTimeout(() => setBanner(null), 9000);
    return () => clearTimeout(id);
  }, [banner]);

  const signIn = async (
    email: string,
    password: string
  ): Promise<string | null> => {
    if (!supabase) return "Supabase is not configured.";
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      return error ? error.message : null;
    } catch {
      return "Could not reach Supabase Auth. Please try again.";
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setRegistrations([]);
    setStorageBackend(null);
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

  // --- Event-wise derived data ----------------------------------------------
  // Programs = catalog events (so a planned event with 0 registrations still
  // gets a tab) plus any category found only in the database.
  const programs = useMemo(() => {
    const ids = [...CATALOG_PROGRAM_IDS];
    for (const r of registrations) {
      if (!ids.includes(r.category)) ids.push(r.category);
    }
    return ids.map((id) => {
      const t = tally(registrations.filter((r) => r.category === id));
      return { meta: getProgramMeta(id), total: t.total, pending: t.pending };
    });
  }, [registrations]);

  const defaultProgramId =
    programs.find((p) => p.total > 0)?.meta.id ?? programs[0]?.meta.id ?? "ALL";
  const activeProgramId = programChoice ?? defaultProgramId;
  const activeProgram =
    activeProgramId === "ALL" ? null : getProgramMeta(activeProgramId);

  const programRegs = useMemo(
    () =>
      activeProgramId === "ALL"
        ? registrations
        : registrations.filter((r) => r.category === activeProgramId),
    [registrations, activeProgramId]
  );

  const bracketItems = useMemo(() => {
    const map = new Map<string, { meta: BracketMeta; regs: AdminRegistration[] }>();
    for (const b of CATALOG_BRACKETS) {
      if (activeProgramId === "ALL" || b.programId === activeProgramId) {
        map.set(b.id, { meta: b, regs: [] });
      }
    }
    for (const r of programRegs) {
      const entry = map.get(r.eventId) ?? { meta: getBracketMeta(r), regs: [] };
      entry.regs.push(r);
      map.set(r.eventId, entry);
    }
    return Array.from(map.values())
      .sort(
        (a, b) =>
          a.meta.order - b.meta.order || a.meta.name.localeCompare(b.meta.name)
      )
      .map((e) => ({ meta: e.meta, t: tally(e.regs) }));
  }, [activeProgramId, programRegs]);

  const activeBracketId = bracketItems.some((b) => b.meta.id === bracketFilter)
    ? bracketFilter
    : "ALL";
  const activeBracket =
    bracketItems.find((b) => b.meta.id === activeBracketId)?.meta ?? null;

  const scopeRegs = useMemo(
    () =>
      activeBracketId === "ALL"
        ? programRegs
        : programRegs.filter((r) => r.eventId === activeBracketId),
    [programRegs, activeBracketId]
  );
  const scopeStats = useMemo(() => tally(scopeRegs), [scopeRegs]);
  const programStats = useMemo(() => tally(programRegs), [programRegs]);

  const query = searchQuery.trim().toLowerCase();
  const searchedRegs = useMemo(
    () => scopeRegs.filter((r) => matchesQuery(r, query)),
    [scopeRegs, query]
  );
  const statusCounts = useMemo(() => tally(searchedRegs), [searchedRegs]);
  const visibleRegs = useMemo(
    () =>
      statusFilter === "ALL"
        ? searchedRegs
        : searchedRegs.filter((r) => r.paymentStatus === statusFilter),
    [searchedRegs, statusFilter]
  );

  // "Separate list" view: one section per bracket, in catalog order.
  const groups = useMemo(() => {
    const map = new Map<string, AdminRegistration[]>();
    for (const r of visibleRegs) {
      const list = map.get(r.eventId);
      if (list) list.push(r);
      else map.set(r.eventId, [r]);
    }
    return Array.from(map.values())
      .map((regs) => ({ bracket: getBracketMeta(regs[0]), regs, t: tally(regs) }))
      .sort(
        (a, b) =>
          a.bracket.order - b.bracket.order ||
          a.bracket.name.localeCompare(b.bracket.name)
      );
  }, [visibleRegs]);

  const countFor = (value: StatusFilter): number => {
    switch (value) {
      case "ALL":
        return statusCounts.total;
      case "PROOF_SUBMITTED_PENDING_VERIFY":
        return statusCounts.pending;
      case "PAYMENT_VERIFIED":
        return statusCounts.verified;
      case "FREE_CONFIRMED":
        return statusCounts.free;
      case "PAYMENT_REJECTED":
        return statusCounts.declined;
    }
  };

  const filtersActive =
    query !== "" || statusFilter !== "ALL" || activeBracketId !== "ALL";

  const selectProgram = (id: string) => {
    setProgramChoice(id);
    setBracketFilter("ALL");
    setCollapsed(new Set());
  };

  const toggleGroup = (id: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("ALL");
    setBracketFilter("ALL");
  };

  const scopeTitle = activeBracket
    ? activeProgram
      ? `${activeProgram.label} · ${activeBracket.name}`
      : activeBracket.name
    : activeProgram
      ? activeProgram.label
      : "All events";
  const hasMultipleSubcategories = bracketItems.length > 1;
  const bracketHeading = activeProgram ? activeProgram.subLabel : "Games & categories";
  const groupByLabel = activeProgram
    ? `By ${activeProgram.subSingular}`
    : "By category";
  const effectiveViewMode: ViewMode = hasMultipleSubcategories ? viewMode : "flat";

  const rowHandlers = {
    onViewProof: (reg: AdminRegistration) => void handleViewProof(reg),
    onViewTicket: (reg: AdminRegistration) => setTicketReg(reg),
    onVerify: (reg: AdminRegistration) => void submitDecision(reg, "verify"),
    onDecline: (reg: AdminRegistration) => setDeclineModal({ reg, note: "" }),
  };

  // --- Early views -----------------------------------------------------------
  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111111] text-[#F1F1F1]">
        <div className="flex items-center gap-3 text-sm text-[#A3A3A3]">
          <Loader2 className="h-4 w-4 animate-spin text-[#FF6B1A]" aria-hidden="true" />
          <span>Checking session...</span>
        </div>
      </div>
    );
  }

  if (!session) {
    return <AdminLogin configured={Boolean(supabase)} onSignIn={signIn} />;
  }

  // --- Authenticated console -------------------------------------------------
  return (
    <div className="min-h-screen bg-[#111111] text-[#F1F1F1]">
      {/* Header, mirrors the site navbar: mono logo, blurred ground, prism edge */}
      <header
        className="sticky top-0 z-40 border-b bg-[#111111]/70 backdrop-blur-[7px]"
        style={{ borderColor: HAIRLINE_SOFT }}
      >
        <div className="acm-prism-strip h-[3px] w-full" aria-hidden="true" />
        <div className="ochi-px flex h-[64px] items-center justify-between gap-4 lg:h-[70px]">
          <div className="flex min-w-0 items-center gap-4">
            <Link
              href="/"
              aria-label="ACM UET NC home"
              className="inline-flex shrink-0 items-center"
            >
              <AcmLogo variant="mono-white" className="h-9 w-auto lg:h-10" />
            </Link>
            <span className="hidden h-5 w-px bg-white/20 sm:block" aria-hidden="true" />
            <span className={`hidden sm:block ${EYEBROW}`}>Core console</span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden max-w-[220px] truncate font-mono text-xs text-[#A3A3A3] lg:block">
              {session.user.email}
            </span>

            <button
              type="button"
              onClick={() =>
                session.access_token &&
                void fetchRegistrations(session.access_token)
              }
              disabled={loadingList}
              aria-label="Refresh registrations"
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[rgba(241,241,241,0.38)] px-3.5 font-neue text-xs font-medium uppercase tracking-wider text-[#F1F1F1] transition-colors duration-300 hover:bg-[#F1F1F1] hover:text-[#111111] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingList ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              aria-label="Sign out"
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#ef4444]/55 px-3.5 font-neue text-xs font-medium uppercase tracking-wider text-[#fca5a5] transition-colors duration-300 hover:border-[#ef4444] hover:bg-[#ef4444] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Title + event switcher */}
        <section className="ochi-px pb-14 pt-10 md:pt-14">
          <p className={`inline-flex items-center gap-2 ${EYEBROW}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B1A]" aria-hidden="true" />
            Event registrations
          </p>

          <div className="mt-5 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <h1 className="font-founders text-[52px] font-semibold uppercase leading-[46px] tracking-[-0.02em] text-[#F1F1F1] sm:text-[88px] sm:leading-[74px] lg:text-[120px] lg:leading-[96px]">
              <TextMask phrases={["Registrations"]} />
            </h1>

            <div className="flex flex-col gap-2 lg:max-w-[48%] lg:items-end">
              <p className={EYEBROW}>
                Events · {programs.length}
              </p>
              <div
                role="tablist"
                aria-label="Choose event"
                className="flex flex-wrap gap-2 lg:justify-end"
              >
                {programs.length > 1 && (
                  <OchiFilterPill
                    role="tab"
                    label="All events"
                    count={registrations.length}
                    active={activeProgramId === "ALL"}
                    onClick={() => selectProgram("ALL")}
                  />
                )}
                {programs.map((p) => (
                  <OchiFilterPill
                    key={p.meta.id}
                    role="tab"
                    label={p.meta.label}
                    count={p.total}
                    active={activeProgramId === p.meta.id}
                    onClick={() => selectProgram(p.meta.id)}
                  />
                ))}
              </div>
            </div>
          </div>

          {activeProgram?.tagline && (
            <p className="mt-6 font-mono text-xs text-[#A3A3A3]">
              {activeProgram.tagline}
            </p>
          )}
        </section>

        {/* Totals: plum band, layered like the site's marquee section */}
        <section
          aria-label="Registration totals"
          className="relative z-10 -mt-4 rounded-t-[20px] bg-logo-ground ochi-px py-10 md:py-12"
        >
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/60">
              Totals · {scopeTitle}
            </p>
            {loadingList && (
              <span className="inline-flex items-center gap-2 font-mono text-[11px] text-white/60">
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                Syncing
              </span>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-white/20 bg-white/20 sm:grid-cols-3 lg:grid-cols-6">
            <StatCell label="Total" value={scopeStats.total} />
            <StatCell label="Pending" value={scopeStats.pending} dot="bg-[#FF6B1A]" />
            <StatCell label="Verified" value={scopeStats.verified} dot="bg-[#34d399]" />
            <StatCell label="Free" value={scopeStats.free} dot="bg-[#9A46FF]" />
            <StatCell label="Declined" value={scopeStats.declined} dot="bg-[#ef4444]" />
            <StatCell
              label="Verified fees"
              value={formatPkr(scopeStats.revenuePkr)}
              compact
            />
          </dl>
        </section>

        {/* Workspace */}
        <section className="relative z-20 -mt-5 rounded-t-[20px] bg-[#111111] ochi-px pb-24 pt-10 md:pt-14">
          <div
            className={
              hasMultipleSubcategories
                ? "grid grid-cols-1 gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[330px_minmax(0,1fr)]"
                : "grid grid-cols-1"
            }
          >
            {hasMultipleSubcategories && (
              <BracketRail
                heading={bracketHeading}
                accent={activeProgram?.accent ?? "#FF6B1A"}
                allLabel={
                  activeProgram
                    ? `All ${activeProgram.subLabel.toLowerCase()}`
                    : "All categories"
                }
                allStats={programStats}
                items={bracketItems}
                activeId={activeBracketId}
                onSelect={setBracketFilter}
              />
            )}

            <div className="min-w-0">
              {/* Toolbar */}
              <div
                className="flex flex-col gap-4 border-b pb-5"
                style={{ borderColor: HAIRLINE }}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative min-w-0 flex-1">
                    <Search
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#787878]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      aria-label="Search registrations"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search pass code, name, email, phone, TID, team, university..."
                      className="w-full rounded-full border border-[rgba(241,241,241,0.28)] bg-transparent py-2.5 pl-11 pr-4 font-neue text-sm text-[#F1F1F1] outline-none transition-colors placeholder:text-[#787878] focus:border-[#FF6B1A]"
                    />
                  </div>

                  {hasMultipleSubcategories && (
                    <div
                      role="tablist"
                      aria-label="List layout"
                      className="flex shrink-0 gap-2"
                    >
                      <OchiFilterPill
                        role="tab"
                        size="xs"
                        label={groupByLabel}
                        active={effectiveViewMode === "grouped"}
                        onClick={() => setViewMode("grouped")}
                      />
                      <OchiFilterPill
                        role="tab"
                        size="xs"
                        label="Flat list"
                        active={effectiveViewMode === "flat"}
                        onClick={() => setViewMode("flat")}
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {STATUS_FILTERS.map(([value, label]) => (
                    <OchiFilterPill
                      key={value}
                      size="xs"
                      label={label}
                      count={countFor(value)}
                      active={statusFilter === value}
                      onClick={() => setStatusFilter(value)}
                    />
                  ))}

                  <span className="ml-auto inline-flex items-center gap-4 font-mono text-[11px] text-[#A3A3A3] tabular-data">
                    {effectiveViewMode === "grouped" && groups.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setCollapsed(
                            collapsed.size >= groups.length
                              ? new Set()
                              : new Set(groups.map((g) => g.bracket.id))
                          )
                        }
                        className="cursor-pointer uppercase tracking-[0.12em] text-[#F1F1F1] underline decoration-[#FF6B1A] underline-offset-4 transition-colors hover:text-[#FF6B1A]"
                      >
                        {collapsed.size >= groups.length ? "Expand all" : "Collapse all"}
                      </button>
                    )}
                    <span>
                      {visibleRegs.length} of {scopeRegs.length} shown
                    </span>
                  </span>
                </div>
              </div>

              {listError && (
                <div
                  role="alert"
                  className="mt-6 flex items-start gap-2.5 rounded-[14px] border border-[#ef4444]/45 bg-[#ef4444]/12 p-4 text-sm text-[#fca5a5]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{listError}</span>
                </div>
              )}

              {/* List */}
              {loadingList && registrations.length === 0 ? (
                <div className="flex items-center justify-center gap-3 py-24 text-sm text-[#A3A3A3]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#FF6B1A]" aria-hidden="true" />
                  <span>Loading registrations...</span>
                </div>
              ) : visibleRegs.length === 0 ? (
                <div className="py-20 text-center sm:py-24">
                  <p className="font-founders text-[48px] font-semibold uppercase leading-none text-[#F1F1F1] sm:text-[64px]">
                    {scopeRegs.length === 0 ? "No registrations yet" : "Nothing matches"}
                  </p>
                  <p className="mx-auto mt-4 max-w-sm text-sm text-[#A3A3A3]">
                    {scopeRegs.length === 0
                      ? `${scopeTitle} has no registrations so far. New sign-ups appear here after you refresh.`
                      : "Try a different search or status filter."}
                  </p>
                  {filtersActive && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-7 cursor-pointer rounded-full border border-[rgba(241,241,241,0.38)] px-5 py-2 font-neue text-xs font-medium uppercase tracking-wider text-[#F1F1F1] transition-colors duration-300 hover:bg-[#F1F1F1] hover:text-[#111111]"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              ) : effectiveViewMode === "flat" ? (
                <div className="mt-1">
                  {visibleRegs.map((reg) => (
                    <RegistrationRow
                      key={reg.passCode}
                      reg={reg}
                      showBracket={hasMultipleSubcategories}
                      busy={busyPassCode === reg.passCode}
                      {...rowHandlers}
                    />
                  ))}
                </div>
              ) : (
                groups.map((g) => {
                  const isCollapsed = collapsed.has(g.bracket.id);
                  return (
                    <section
                      key={g.bracket.id}
                      aria-label={g.bracket.name}
                      className="mt-8 first:mt-4"
                    >
                      <header
                        className="sticky top-[67px] z-10 flex items-center justify-between gap-4 border-b bg-[#111111]/90 py-4 backdrop-blur-[7px] lg:top-[73px]"
                        style={{ borderColor: HAIRLINE }}
                      >
                        <button
                          type="button"
                          onClick={() => toggleGroup(g.bracket.id)}
                          aria-expanded={!isCollapsed}
                          className="group flex min-w-0 cursor-pointer items-center gap-3 text-left"
                        >
                          <span
                            className="h-3 w-3 shrink-0 rounded-full"
                            style={{ backgroundColor: g.bracket.accent }}
                            aria-hidden="true"
                          />
                          <span className="min-w-0">
                            {activeProgramId === "ALL" && (
                              <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#787878]">
                                {getProgramMeta(g.bracket.programId).shortLabel}
                              </span>
                            )}
                            <span className="block truncate font-founders text-[38px] font-semibold uppercase leading-[0.9] tracking-[-0.01em] text-[#F1F1F1] sm:text-[52px]">
                              {g.bracket.name}
                            </span>
                          </span>
                          <ChevronDown
                            className={`h-5 w-5 shrink-0 text-[#A3A3A3] transition-transform duration-300 group-hover:text-[#F1F1F1] ${
                              isCollapsed ? "-rotate-90" : ""
                            }`}
                            aria-hidden="true"
                          />
                        </button>

                        <p className="flex shrink-0 flex-wrap items-center justify-end gap-x-4 gap-y-1 font-mono text-[11px] text-[#A3A3A3] tabular-data">
                          {g.t.pending > 0 && (
                            <span className="rounded-full bg-[#FF6B1A] px-2.5 py-0.5 font-bold text-[#111111]">
                              {g.t.pending} pending
                            </span>
                          )}
                          <span className="hidden sm:inline">
                            {g.regs.length} {g.regs.length === 1 ? "registration" : "registrations"}
                          </span>
                          {g.t.revenuePkr > 0 && (
                            <span className="hidden md:inline">
                              {formatPkr(g.t.revenuePkr)} verified
                            </span>
                          )}
                        </p>
                      </header>

                      {!isCollapsed &&
                        g.regs.map((reg) => (
                          <RegistrationRow
                            key={reg.passCode}
                            reg={reg}
                            showBracket={false}
                            busy={busyPassCode === reg.passCode}
                            {...rowHandlers}
                          />
                        ))}
                    </section>
                  );
                })
              )}
            </div>
          </div>
        </section>
      </main>

      <footer
        className="ochi-px flex flex-col gap-4 border-t py-8 sm:flex-row sm:items-center sm:justify-between"
        style={{ borderColor: HAIRLINE_SOFT }}
      >
        <AcmLogo variant="color-light-text" className="h-10 w-auto" />
        <p className="text-sm text-[#A3A3A3]">
          ACM Student Chapter, UET New Campus · Core team console
        </p>
      </footer>

      {/* Toast: stays visible however far down the list you are */}
      {banner && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 w-[calc(100%_-_2.5rem)] max-w-xl -translate-x-1/2"
        >
          <div
            className={`flex items-start gap-3 rounded-[14px] border px-4 py-3 text-sm shadow-2xl backdrop-blur-[7px] ${
              banner.tone === "ok"
                ? "border-[#34d399]/45 bg-[#0f2a22]/95 text-[#a7f3d0]"
                : "border-[#ef4444]/50 bg-[#2a1214]/95 text-[#fca5a5]"
            }`}
          >
            {banner.tone === "ok" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span className="min-w-0 flex-1">{banner.text}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              aria-label="Dismiss notice"
              className="cursor-pointer opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {proofModal && (
        <ProofModal state={proofModal} onClose={() => setProofModal(null)} />
      )}

      {ticketReg && (
        <TicketModal reg={ticketReg} onClose={() => setTicketReg(null)} />
      )}

      {declineModal && (
        <DeclineModal
          state={declineModal}
          busy={busyPassCode === declineModal.reg.passCode}
          onChangeNote={(note) =>
            setDeclineModal((prev) => (prev ? { ...prev, note } : null))
          }
          onCancel={() => setDeclineModal(null)}
          onConfirm={() =>
            void submitDecision(declineModal.reg, "decline", declineModal.note)
          }
        />
      )}
    </div>
  );
}

function StatCell({
  label,
  value,
  dot,
  compact = false,
}: {
  label: string;
  value: number | string;
  dot?: string;
  /** Smaller numerals for currency strings. */
  compact?: boolean;
}) {
  return (
    <div className="bg-logo-ground p-4 sm:p-5">
      <dt className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/60">
        {dot && <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />}
        {label}
      </dt>
      <dd
        className={`mt-3 font-founders font-semibold leading-[0.85] text-white tabular-data ${
          compact ? "text-[32px] sm:text-[38px]" : "text-[56px] sm:text-[64px]"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

function BracketRail({
  heading,
  accent,
  allLabel,
  allStats,
  items,
  activeId,
  onSelect,
}: {
  heading: string;
  accent: string;
  allLabel: string;
  allStats: Tally;
  items: { meta: BracketMeta; t: Tally }[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <aside aria-label={heading}>
      {/* Mobile: swipeable pills */}
      <div
        role="tablist"
        aria-label={heading}
        className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 md:-mx-8 md:px-8 lg:hidden"
      >
        <div className="shrink-0">
          <OchiFilterPill
            role="tab"
            size="xs"
            label="All"
            count={allStats.total}
            active={activeId === "ALL"}
            onClick={() => onSelect("ALL")}
          />
        </div>
        {items.map((item) => (
          <div key={item.meta.id} className="shrink-0">
            <OchiFilterPill
              role="tab"
              size="xs"
              label={item.meta.name}
              count={item.t.total}
              active={activeId === item.meta.id}
              onClick={() => onSelect(item.meta.id)}
            />
          </div>
        ))}
      </div>

      {/* Desktop: sticky hairline list */}
      <div
        data-lenis-prevent
        className="hidden lg:sticky lg:top-[96px] lg:block lg:max-h-[calc(100vh_-_120px)] lg:overflow-y-auto"
      >
        <p className={`pb-3 ${EYEBROW}`}>
          {heading} · {items.length}
        </p>
        <ul className="border-t" style={{ borderColor: HAIRLINE }}>
          <li>
            <RailRow
              active={activeId === "ALL"}
              accent={accent}
              name={allLabel}
              total={allStats.total}
              pending={allStats.pending}
              revenue={allStats.revenuePkr}
              onClick={() => onSelect("ALL")}
            />
          </li>
          {items.map((item) => (
            <li key={item.meta.id}>
              <RailRow
                active={activeId === item.meta.id}
                accent={item.meta.accent}
                name={item.meta.name}
                total={item.t.total}
                pending={item.t.pending}
                revenue={item.t.revenuePkr}
                onClick={() => onSelect(item.meta.id)}
              />
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

function RailRow({
  active,
  accent,
  name,
  total,
  pending,
  revenue,
  onClick,
}: {
  active: boolean;
  accent: string;
  name: string;
  total: number;
  pending: number;
  revenue: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`group relative flex w-full cursor-pointer items-center justify-between gap-3 border-b py-4 pl-5 pr-3 text-left transition-colors duration-300 ${
        active ? "bg-[#181818]" : "hover:bg-[#181818]/70"
      }`}
      style={{ borderColor: HAIRLINE_SOFT }}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-[3px] transition-opacity duration-300 ${
          active ? "opacity-100" : "opacity-0 group-hover:opacity-50"
        }`}
        style={{ backgroundColor: accent }}
      />
      <span className="min-w-0">
        <span
          className={`block truncate font-founders text-[30px] font-semibold uppercase leading-[0.95] tracking-[-0.01em] transition-colors duration-300 ${
            active ? "text-white" : "text-[#F1F1F1]/80 group-hover:text-white"
          }`}
        >
          {name}
        </span>
        <span className="mt-1.5 block font-mono text-[11px] text-[#A3A3A3] tabular-data">
          {total} {total === 1 ? "reg" : "regs"}
          {revenue > 0 ? ` · ${formatPkr(revenue)}` : ""}
        </span>
      </span>
      {pending > 0 && (
        <span
          title={`${pending} pending review`}
          className="shrink-0 rounded-full bg-[#FF6B1A] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#111111] tabular-data"
        >
          {pending}
        </span>
      )}
    </button>
  );
}
