"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  Ticket,
  Users,
  XCircle,
} from "lucide-react";
import { formatPkr } from "@/lib/utils";
import { getBracketMeta, getProgramMeta } from "./event-programs";
import {
  HAIRLINE_SOFT,
  STATUS_META,
  type AdminRegistration,
} from "./admin-types";

export function StatusBadge({ status }: { status: AdminRegistration["paymentStatus"] }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] ${meta.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

function CopyChip({
  value,
  label,
  className = "",
  children,
}: {
  value: string;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable (insecure context) - ignore */
    }
  };

  return (
    <button
      type="button"
      onClick={() => void copy()}
      title={copied ? "Copied" : `Copy ${label}`}
      aria-label={`Copy ${label}`}
      className={`group/copy inline-flex cursor-pointer items-center gap-1.5 transition-colors hover:text-[#F1F1F1] ${className}`}
    >
      {children}
      {copied ? (
        <Check className="h-3 w-3 text-[#34d399]" aria-hidden="true" />
      ) : (
        <Copy
          className="h-3 w-3 opacity-0 transition-opacity group-hover/copy:opacity-70 group-focus-visible/copy:opacity-70"
          aria-hidden="true"
        />
      )}
    </button>
  );
}

const PILL_BASE =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border px-4 py-2 font-neue text-xs font-medium uppercase tracking-wider transition-colors duration-300 disabled:pointer-events-none disabled:opacity-50";

const PILL_TONE = {
  primary:
    "border-[#FF6B1A] bg-[#FF6B1A] text-[#111111] hover:border-[#F1F1F1] hover:bg-[#F1F1F1]",
  neutral:
    "border-[rgba(241,241,241,0.38)] text-[#F1F1F1] hover:bg-[#F1F1F1] hover:text-[#111111]",
  danger:
    "border-[#ef4444]/55 text-[#fca5a5] hover:border-[#ef4444] hover:bg-[#ef4444] hover:text-white",
  ghost: "border-transparent text-[#A3A3A3] hover:text-[#F1F1F1]",
} as const;

export function RegistrationRow({
  reg,
  showBracket,
  busy,
  onViewProof,
  onViewTicket,
  onVerify,
  onDecline,
}: {
  reg: AdminRegistration;
  /** Flat lists show which event each row belongs to; grouped lists don't need to. */
  showBracket: boolean;
  busy: boolean;
  onViewProof: (reg: AdminRegistration) => void;
  onViewTicket: (reg: AdminRegistration) => void;
  onVerify: (reg: AdminRegistration) => void;
  onDecline: (reg: AdminRegistration) => void;
}) {
  const bracket = getBracketMeta(reg);
  const program = getProgramMeta(reg.category);
  const isPending = reg.paymentStatus === "PROOF_SUBMITTED_PENDING_VERIFY";
  const isFreeEntry = reg.paymentStatus === "FREE_CONFIRMED";
  const isPaidEntry = reg.feePkr > 0;

  const submitted = new Date(reg.submittedAt).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <article
      className="relative grid gap-5 border-b px-4 py-5 transition-colors hover:bg-[#181818] sm:px-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_190px] lg:gap-8"
      style={{ borderColor: HAIRLINE_SOFT }}
    >
      {isPending && (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-[3px] bg-[#FF6B1A]"
        />
      )}

      {/* Who */}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <CopyChip
            value={reg.passCode}
            label="pass code"
            className="font-mono text-sm font-bold text-[#FF6B1A] tabular-data"
          >
            {reg.passCode}
          </CopyChip>
          <StatusBadge status={reg.paymentStatus} />
        </div>

        <h3 className="mt-3 font-neue text-[19px] font-semibold leading-tight tracking-[-0.01em] text-[#F1F1F1]">
          {reg.fullName}
        </h3>
        <p className="mt-1 text-sm text-[#A3A3A3]">
          {reg.university}
          {reg.rollNumber ? ` · ${reg.rollNumber}` : ""}
        </p>

        <div className="mt-3 flex flex-col gap-1 text-[13px] text-[#D4D4D4]">
          <a
            href={`mailto:${reg.email}`}
            className="inline-flex min-w-0 items-center gap-2 transition-colors hover:text-[#FF6B1A]"
          >
            <Mail className="h-3.5 w-3.5 shrink-0 text-[#787878]" aria-hidden="true" />
            <span className="truncate">{reg.email}</span>
          </a>
          <a
            href={`tel:${reg.phone}`}
            className="inline-flex items-center gap-2 font-mono transition-colors hover:text-[#FF6B1A]"
          >
            <Phone className="h-3.5 w-3.5 shrink-0 text-[#787878]" aria-hidden="true" />
            <span className="tabular-data">{reg.phone}</span>
          </a>
        </div>
      </div>

      {/* What / payment */}
      <div className="min-w-0 space-y-2.5 text-sm">
        {showBracket && (
          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: bracket.accent }}
              aria-hidden="true"
            />
            <span className="font-semibold text-[#F1F1F1]">{reg.eventName}</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#787878]">
              {program.shortLabel}
            </span>
          </p>
        )}
        {reg.trackLabel && (
          <p className="text-[13px] text-[#A3A3A3]">Track: {reg.trackLabel}</p>
        )}

        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs">
          <span className="font-bold text-[#F1F1F1] tabular-data">
            {reg.feePkr === 0 ? "FREE" : formatPkr(reg.feePkr)}
          </span>
          {isPaidEntry && (
            <CopyChip
              value={reg.paymentTid ?? ""}
              label="transaction ID"
              className="text-[#A3A3A3]"
            >
              <span>
                TID{" "}
                <span className="font-bold text-[#F1F1F1]">
                  {reg.paymentTid || "N/A"}
                </span>
              </span>
            </CopyChip>
          )}
        </p>
        {isPaidEntry && reg.paymentSender && (
          <p className="font-mono text-[11px] text-[#A3A3A3]">
            Sender: <span className="text-[#D4D4D4]">{reg.paymentSender}</span>
          </p>
        )}

        {reg.teamName && (
          <p className="flex items-start gap-2 text-[13px] text-[#D4D4D4]">
            <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF6B1A]" aria-hidden="true" />
            <span className="min-w-0">
              <strong className="font-semibold text-[#F1F1F1]">{reg.teamName}</strong>
              {reg.teammates.length > 0 && (
                <span className="text-[#A3A3A3]"> · {reg.teammates.join(", ")}</span>
              )}
            </span>
          </p>
        )}
        {reg.gameTag && (
          <p className="font-mono text-[11px] text-[#A3A3A3]">
            IGN/UID: <span className="text-[#F1F1F1]">{reg.gameTag}</span>
          </p>
        )}

        {(reg.verifiedBy || reg.adminNotes) && (
          <div className="space-y-1 border-t pt-2.5 text-[12px] text-[#A3A3A3]" style={{ borderColor: HAIRLINE_SOFT }}>
            {reg.verifiedBy && (
              <p className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#34d399]" aria-hidden="true" />
                Reviewed by <strong className="font-medium text-[#D4D4D4]">{reg.verifiedBy}</strong>
              </p>
            )}
            {reg.adminNotes && <p className="text-[#fca5a5]">Note: {reg.adminNotes}</p>}
          </div>
        )}

        <p className="font-mono text-[11px] text-[#787878] tabular-data">
          Submitted {submitted}
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-start gap-2 lg:flex-col lg:items-stretch">
        {reg.hasProof && (
          <button
            type="button"
            onClick={() => onViewProof(reg)}
            className={`${PILL_BASE} ${PILL_TONE.neutral}`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Receipt
          </button>
        )}

        <button
          type="button"
          onClick={() => onViewTicket(reg)}
          className={`${PILL_BASE} ${PILL_TONE.neutral}`}
        >
          <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
          Ticket
        </button>

        {!isFreeEntry && reg.paymentStatus !== "PAYMENT_VERIFIED" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onVerify(reg)}
            className={`${PILL_BASE} ${PILL_TONE.primary}`}
          >
            {busy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            Verify &amp; email
          </button>
        )}

        {!isFreeEntry && reg.paymentStatus !== "PAYMENT_REJECTED" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onDecline(reg)}
            className={`${PILL_BASE} ${PILL_TONE.danger}`}
          >
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Decline
          </button>
        )}

        {isFreeEntry && (
          <span className="px-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#C9A3FF]">
            Auto-confirmed
          </span>
        )}

        <Link
          href={program.statusHref(reg.passCode)}
          target="_blank"
          className={`${PILL_BASE} ${PILL_TONE.ghost}`}
        >
          Status page
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
