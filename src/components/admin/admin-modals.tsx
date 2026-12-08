"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Download, Loader2, Printer, X, XCircle } from "lucide-react";
import { ALL_REGISTERABLE_EVENTS, type ChapterEvent } from "@/data/events";
import {
  downloadPassImage,
  printPassImage,
  renderPassImage,
  type PassImageOptions,
} from "@/lib/pass-image";
import type { AdminRegistration } from "./admin-types";

export interface ProofModalState {
  passCode: string;
  fullName: string;
  tid: string | null;
  url: string | null;
  loading: boolean;
  error: string | null;
}

export interface DeclineModalState {
  reg: AdminRegistration;
  note: string;
}

function ModalShell({
  label,
  onClose,
  maxWidth,
  children,
}: {
  label: string;
  onClose: () => void;
  maxWidth: string;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        data-lenis-prevent
        className={`w-full ${maxWidth} overflow-hidden rounded-[20px] border border-[rgba(241,241,241,0.22)] bg-[#181818] shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="acm-prism-strip h-1.5 w-full" aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}

function CloseButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[rgba(241,241,241,0.38)] text-[#F1F1F1] transition-colors duration-300 hover:bg-[#F1F1F1] hover:text-[#111111]"
    >
      <X className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

export function ProofModal({
  state,
  onClose,
}: {
  state: ProofModalState;
  onClose: () => void;
}) {
  return (
    <ModalShell
      label={`Payment receipt for ${state.passCode}`}
      onClose={onClose}
      maxWidth="max-w-xl"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[rgba(241,241,241,0.14)] px-6 py-5">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A3A3A3]">
            Payment receipt
          </p>
          <h2 className="mt-1 font-founders text-[34px] font-semibold uppercase leading-none text-[#F1F1F1]">
            <span className="text-[#FF6B1A]">{state.passCode}</span>
          </h2>
          <p className="mt-1.5 truncate text-sm text-[#A3A3A3]">{state.fullName}</p>
          {state.tid && (
            <p className="mt-1 font-mono text-xs text-[#D4D4D4]">
              TID <span className="font-bold text-[#F1F1F1]">{state.tid}</span>
            </p>
          )}
        </div>
        <CloseButton onClick={onClose} label="Close receipt viewer" />
      </div>

      <div
        data-lenis-prevent
        className="flex max-h-[70vh] min-h-[320px] items-center justify-center overflow-auto bg-[#111111] p-4"
      >
        {state.loading ? (
          <div className="flex items-center gap-2.5 text-sm text-[#A3A3A3]">
            <Loader2 className="h-4 w-4 animate-spin text-[#FF6B1A]" aria-hidden="true" />
            <span>Loading payment screenshot...</span>
          </div>
        ) : state.error ? (
          <p className="text-sm text-[#fca5a5]">{state.error}</p>
        ) : state.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={state.url}
            alt={`Payment proof for ${state.passCode}`}
            className="max-h-[64vh] w-auto rounded-[10px] object-contain"
          />
        ) : null}
      </div>
    </ModalShell>
  );
}

export function DeclineModal({
  state,
  busy,
  onChangeNote,
  onCancel,
  onConfirm,
}: {
  state: DeclineModalState;
  busy: boolean;
  onChangeNote: (note: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <ModalShell
      label={`Decline registration ${state.reg.passCode}`}
      onClose={onCancel}
      maxWidth="max-w-md"
    >
      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#fca5a5]">
              Decline registration
            </p>
            <h2 className="mt-1 font-founders text-[40px] font-semibold uppercase leading-none text-[#F1F1F1]">
              {state.reg.passCode}
            </h2>
            <p className="mt-1.5 text-sm text-[#A3A3A3]">
              {state.reg.fullName} · {state.reg.eventName}
            </p>
          </div>
          <CloseButton onClick={onCancel} label="Close decline dialog" />
        </div>

        <label
          htmlFor="decline-note"
          className="mt-6 block font-mono text-[11px] uppercase tracking-[0.14em] text-[#A3A3A3]"
        >
          Reason for attendee (optional, included in email)
        </label>
        <textarea
          id="decline-note"
          rows={3}
          maxLength={500}
          value={state.note}
          onChange={(e) => onChangeNote(e.target.value)}
          placeholder="e.g. Transaction ID does not match the received amount. Please reply with a clearer receipt."
          className="mt-2 w-full resize-none rounded-[14px] border border-[rgba(241,241,241,0.28)] bg-[#111111] p-3.5 font-neue text-sm text-[#F1F1F1] outline-none transition-colors placeholder:text-[#787878] focus:border-[#ef4444]"
        />

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-full border border-[rgba(241,241,241,0.38)] px-5 py-2 font-neue text-xs font-medium uppercase tracking-wider text-[#F1F1F1] transition-colors duration-300 hover:bg-[#F1F1F1] hover:text-[#111111]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#ef4444] bg-[#ef4444] px-5 py-2 font-neue text-xs font-medium uppercase tracking-wider text-white transition-colors duration-300 hover:border-[#F1F1F1] hover:bg-[#F1F1F1] hover:text-[#111111] disabled:pointer-events-none disabled:opacity-50"
          >
            {busy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            Decline &amp; email
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export function TicketModal({
  reg,
  catalogEvents = ALL_REGISTERABLE_EVENTS,
  onClose,
}: {
  reg: AdminRegistration;
  catalogEvents?: ChapterEvent[];
  onClose: () => void;
}) {
  const [renderState, setRenderState] = useState<{
    key: string;
    url: string | null;
    error: string | null;
  }>({ key: "", url: null, error: null });

  const renderKey = `${reg.passCode}:${reg.paymentStatus}`;

  const passImageOpts = useMemo<PassImageOptions>(() => {
    const matched = catalogEvents.find((e) => e.id === reg.eventId);
    const isGamathon = reg.category === "gamathon";
    return {
      pass: {
        passCode: reg.passCode,
        submittedAt: reg.submittedAt,
        eventId: reg.eventId,
        eventName: reg.eventName,
        trackLabel: reg.trackLabel,
        feePkr: reg.feePkr,
        paymentStatus: reg.paymentStatus,
        fullName: reg.fullName,
        university: reg.university,
        teamName: reg.teamName,
        gameTag: reg.gameTag,
        paymentTid: reg.paymentTid,
        hasProofUpload: Boolean(reg.hasProof),
      },
      eventImage: matched?.image ?? "",
      theme: isGamathon ? "arena" : "ochi",
      isTbd: matched?.feeIsTbd,
    };
  }, [reg, catalogEvents]);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;

    renderPassImage(passImageOpts)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setRenderState({ key: renderKey, url: objectUrl, error: null });
      })
      .catch(() => {
        if (cancelled) return;
        setRenderState({
          key: renderKey,
          url: null,
          error: "Could not render ticket preview right now.",
        });
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [passImageOpts, renderKey]);

  const loading = renderState.key !== renderKey;
  const imageUrl = loading ? null : renderState.url;
  const error = loading ? null : renderState.error;

  return (
    <ModalShell
      label={`Event ticket for ${reg.passCode}`}
      onClose={onClose}
      maxWidth="max-w-xl"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[rgba(241,241,241,0.14)] px-6 py-5">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A3A3A3]">
            Event ticket
          </p>
          <h2 className="mt-1 font-founders text-[34px] font-semibold uppercase leading-none text-[#F1F1F1]">
            <span className="text-[#FF6B1A]">{reg.passCode}</span>
          </h2>
          <p className="mt-1.5 truncate text-sm text-[#A3A3A3]">
            {reg.fullName} · {reg.eventName}
            {reg.trackLabel ? ` — ${reg.trackLabel}` : ""}
          </p>
        </div>
        <CloseButton onClick={onClose} label="Close ticket viewer" />
      </div>

      <div
        data-lenis-prevent
        className="flex max-h-[66vh] min-h-[340px] items-center justify-center overflow-auto bg-[#111111] p-4 sm:p-6"
      >
        {loading ? (
          <div className="flex items-center gap-2.5 text-sm text-[#A3A3A3]">
            <Loader2 className="h-4 w-4 animate-spin text-[#FF6B1A]" aria-hidden="true" />
            <span>Rendering official ticket...</span>
          </div>
        ) : error ? (
          <p className="text-sm text-[#fca5a5]">{error}</p>
        ) : imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={`Official ticket for ${reg.fullName} (${reg.passCode})`}
            className="h-auto max-h-[60vh] w-auto max-w-full rounded-[14px] object-contain shadow-2xl"
          />
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[rgba(241,241,241,0.14)] px-6 py-4">
        <button
          type="button"
          onClick={() => void downloadPassImage(passImageOpts)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[rgba(241,241,241,0.38)] px-4 py-2 font-neue text-xs font-medium uppercase tracking-wider text-[#F1F1F1] transition-colors duration-300 hover:bg-[#F1F1F1] hover:text-[#111111]"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Download PNG
        </button>
        <button
          type="button"
          onClick={() => void printPassImage(passImageOpts)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#FF6B1A] bg-[#FF6B1A] px-4 py-2 font-neue text-xs font-medium uppercase tracking-wider text-[#111111] transition-colors duration-300 hover:border-[#F1F1F1] hover:bg-[#F1F1F1]"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          Print ticket
        </button>
      </div>
    </ModalShell>
  );
}
