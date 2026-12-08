"use client";

import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { Check, Copy, Loader2, Search, X } from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Shared admin primitives — same tokens as the public Ochi site:            */
/*  #111 ground, #181818 surface, hairlines, Founders headings, mono eyebrows, */
/*  pill buttons with the ACM signal orange.                                  */
/* -------------------------------------------------------------------------- */

export const EYEBROW =
  "font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#A3A3A3]";

export const INPUT =
  "w-full rounded-[12px] border border-[rgba(241,241,241,0.18)] bg-[#111111] px-3.5 py-2.5 font-neue text-sm text-[#F1F1F1] outline-none transition-colors placeholder:text-[#5f5f5f] hover:border-[rgba(241,241,241,0.3)] focus:border-[#FF6B1A] disabled:opacity-45";

export const SURFACE =
  "rounded-[18px] border border-[rgba(241,241,241,0.12)] bg-[#181818]";

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

/* --------------------------------- Buttons -------------------------------- */

type Tone = "primary" | "neutral" | "danger" | "success" | "ghost" | "light";

const TONE: Record<Tone, string> = {
  primary:
    "border-[#FF6B1A] bg-[#FF6B1A] text-[#111111] hover:border-[#F1F1F1] hover:bg-[#F1F1F1]",
  light:
    "border-[#F1F1F1] bg-[#F1F1F1] text-[#111111] hover:border-[#FF6B1A] hover:bg-[#FF6B1A]",
  neutral:
    "border-[rgba(241,241,241,0.3)] text-[#F1F1F1] hover:border-[#F1F1F1] hover:bg-[#F1F1F1] hover:text-[#111111]",
  danger:
    "border-[#ef4444]/50 text-[#fca5a5] hover:border-[#ef4444] hover:bg-[#ef4444] hover:text-white",
  success:
    "border-[#34d399] bg-[#34d399] text-[#0b1f17] hover:border-[#F1F1F1] hover:bg-[#F1F1F1] hover:text-[#111111]",
  ghost: "border-transparent text-[#A3A3A3] hover:text-[#F1F1F1]",
};

export interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: Tone;
  size?: "sm" | "md";
  icon?: ReactNode;
  busy?: boolean;
}

export function Btn({
  tone = "neutral",
  size = "md",
  icon,
  busy = false,
  className,
  children,
  disabled,
  type = "button",
  ...rest
}: BtnProps) {
  return (
    <button
      type={type}
      disabled={disabled || busy}
      className={cx(
        "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border font-neue font-medium uppercase tracking-wider transition-colors duration-300 disabled:pointer-events-none disabled:opacity-45",
        size === "sm" ? "h-8 px-3.5 text-[11px]" : "h-10 px-4.5 text-xs",
        TONE[tone],
        className
      )}
      {...rest}
    >
      {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : icon}
      {children}
    </button>
  );
}

export function LinkBtn({
  href,
  tone = "neutral",
  size = "md",
  icon,
  children,
  external = true,
  className,
  onClick,
}: {
  href: string;
  onClick?: () => void;
  tone?: Tone;
  size?: "sm" | "md";
  icon?: ReactNode;
  children: ReactNode;
  external?: boolean;
  className?: string;
}) {
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      onClick={onClick}
      className={cx(
        "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border font-neue font-medium uppercase tracking-wider transition-colors duration-300",
        size === "sm" ? "h-8 px-3.5 text-[11px]" : "h-10 px-4.5 text-xs",
        TONE[tone],
        className
      )}
    >
      {icon}
      {children}
    </a>
  );
}

export function IconBtn({
  label,
  tone = "neutral",
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; tone?: Tone }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        "inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors duration-300 disabled:pointer-events-none disabled:opacity-30",
        TONE[tone],
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/* --------------------------------- Layout --------------------------------- */

export function PageHeader({
  title,
  meta,
  actions,
}: {
  title: string;
  meta?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 pb-6 pt-6 sm:flex-row sm:items-end sm:justify-between lg:pt-10">
      <div className="min-w-0">
        <h1 className="font-founders text-[44px] font-semibold uppercase leading-[0.82] tracking-[-0.02em] text-[#F1F1F1] sm:text-[60px] lg:text-[72px]">
          {title}
        </h1>
        {meta && <div className={cx("mt-3", EYEBROW)}>{meta}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function SectionTitle({
  children,
  aside,
}: {
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="font-founders text-[26px] font-semibold uppercase leading-none tracking-[-0.01em] text-[#F1F1F1]">
        {children}
      </h2>
      {aside}
    </div>
  );
}

export function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={cx("block min-w-0", className)}>
      <span className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className={EYEBROW}>{label}</span>
        {hint && <span className="truncate font-mono text-[10px] text-[#5f5f5f]">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

/** Switch-style boolean control. */
export function Toggle({
  checked,
  onChange,
  label,
  hint,
  accent = "#FF6B1A",
  compact = false,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  hint?: string;
  accent?: string;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cx(
        "group flex w-full cursor-pointer items-center justify-between gap-3 text-left transition-colors",
        compact
          ? ""
          : "rounded-[14px] border border-[rgba(241,241,241,0.12)] bg-[#111111] px-4 py-3 hover:border-[rgba(241,241,241,0.28)]"
      )}
    >
      <span className="min-w-0">
        <span className="block text-sm font-medium text-[#F1F1F1]">{label}</span>
        {hint && <span className="block truncate text-xs text-[#787878]">{hint}</span>}
      </span>
      <span
        aria-hidden="true"
        className="relative h-6 w-10 shrink-0 rounded-full border transition-colors duration-300"
        style={{
          backgroundColor: checked ? accent : "transparent",
          borderColor: checked ? accent : "rgba(241,241,241,0.3)",
        }}
      >
        <span
          className={cx(
            "absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full transition-all duration-300",
            checked ? "left-[19px] bg-[#111111]" : "left-[3px] bg-[#A3A3A3]"
          )}
        />
      </span>
    </button>
  );
}

/* ------------------------------- Small bits ------------------------------- */

export function Badge({
  children,
  color = "#A3A3A3",
  solid = false,
}: {
  children: ReactNode;
  color?: string;
  solid?: boolean;
}) {
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-[3px] font-mono text-[10px] font-semibold uppercase leading-none tracking-[0.1em]"
      style={
        solid
          ? { backgroundColor: color, borderColor: color, color: "#111111" }
          : { borderColor: `${color}66`, backgroundColor: `${color}1a`, color }
      }
    >
      {children}
    </span>
  );
}

export function CountPill({ value, tone = "orange" }: { value: number; tone?: "orange" | "muted" }) {
  if (value <= 0) return null;
  return (
    <span
      className={cx(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[10.5px] font-bold tabular-data",
        tone === "orange" ? "bg-[#FF6B1A] text-[#111111]" : "bg-white/10 text-[#D4D4D4]"
      )}
    >
      {value > 99 ? "99+" : value}
    </span>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-white/15 bg-white/[0.04] px-1 font-mono text-[10px] text-[#A3A3A3]">
      {children}
    </kbd>
  );
}

export function CopyText({
  value,
  label,
  className,
  children,
}: {
  value: string;
  label: string;
  className?: string;
  children?: ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async (e: MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard unavailable */
    }
  };
  return (
    <button
      type="button"
      onClick={(e) => void copy(e)}
      title={copied ? "Copied" : `Copy ${label}`}
      aria-label={`Copy ${label}`}
      className={cx(
        "group/copy inline-flex min-w-0 cursor-pointer items-center gap-1.5 text-left transition-colors hover:text-[#F1F1F1]",
        className
      )}
    >
      <span className="min-w-0 truncate">{children ?? value}</span>
      {copied ? (
        <Check className="h-3 w-3 shrink-0 text-[#34d399]" aria-hidden="true" />
      ) : (
        <Copy
          className="h-3 w-3 shrink-0 opacity-30 transition-opacity group-hover/copy:opacity-80"
          aria-hidden="true"
        />
      )}
    </button>
  );
}

export const SearchInput = forwardRef<
  HTMLInputElement,
  {
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    className?: string;
  }
>(function SearchInput({ value, onChange, placeholder = "Search", className }, ref) {
  return (
    <div className={cx("relative min-w-0", className)}>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#787878]"
        aria-hidden="true"
      />
      <input
        ref={ref}
        type="search"
        aria-label={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            onChange("");
            (e.target as HTMLInputElement).blur();
          }
        }}
        placeholder={placeholder}
        className="h-10 w-full rounded-full border border-[rgba(241,241,241,0.2)] bg-transparent pl-10 pr-10 font-neue text-sm text-[#F1F1F1] outline-none transition-colors placeholder:text-[#6b6b6b] hover:border-[rgba(241,241,241,0.34)] focus:border-[#FF6B1A] [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
          className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#A3A3A3] hover:text-white"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : (
        <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 sm:block">
          <Kbd>/</Kbd>
        </span>
      )}
    </div>
  );
});

/** Small, fast segmented filter (used where the GSAP pills would be too heavy). */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; count?: number; dot?: string }[];
  label: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      data-lenis-prevent
      className="-mx-1 flex max-w-full gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]"
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={cx(
              "inline-flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 font-neue text-[11px] font-medium uppercase tracking-wider transition-colors duration-300",
              active
                ? "border-[#FF6B1A] bg-[#FF6B1A] text-[#111111]"
                : "border-[rgba(241,241,241,0.2)] text-[#D4D4D4] hover:border-[#F1F1F1] hover:bg-[#F1F1F1] hover:text-[#111111]"
            )}
          >
            {o.dot && (
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: active ? "#111111" : o.dot }}
                aria-hidden="true"
              />
            )}
            {o.label}
            {o.count !== undefined && (
              <span className="font-mono text-[10.5px] opacity-70 tabular-data">{o.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center py-20 text-center">
      <p className="font-founders text-[40px] font-semibold uppercase leading-none text-[#F1F1F1]/90 sm:text-[52px]">
        {title}
      </p>
      {body && <p className="mt-3 max-w-xs text-sm text-[#787878]">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="rounded-[14px] border border-[#ef4444]/40 bg-[#ef4444]/10 px-4 py-3 text-sm text-[#fca5a5]"
    >
      {children}
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-20 text-sm text-[#A3A3A3]">
      <Loader2 className="h-4 w-4 animate-spin text-[#FF6B1A]" aria-hidden="true" />
      {label && <span>{label}</span>}
    </div>
  );
}

/* --------------------------------- Helpers -------------------------------- */

export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return "";
  const s = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (s < 60) return "now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d}d`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function formatStamp(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function downloadCsv(filename: string, rows: (string | number | null | undefined)[][]) {
  const esc = (v: string | number | null | undefined) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = rows.map((r) => r.map(esc).join(",")).join("\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** True when a keystroke happened inside a text field (so shortcuts stay out of the way). */
export function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
}

/** Focuses the given input when "/" is pressed anywhere outside a field. */
export function useSlashFocus(ref: RefObject<HTMLInputElement | null>) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || isTypingTarget(e.target)) return;
      e.preventDefault();
      ref.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ref]);
}

/** Bottom sheet on small screens, nothing on desktop (desktop renders inline). */
export function MobileSheet({
  open,
  onClose,
  children,
  label,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  label: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-[55] flex items-end bg-black/70 backdrop-blur-sm xl:hidden"
      onClick={onClose}
    >
      <div
        ref={panel}
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className="max-h-[88vh] w-full overflow-y-auto rounded-t-[22px] border-t border-white/15 bg-[#161616] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="sticky top-0 z-10 flex justify-center bg-[#161616] pb-1 pt-2.5">
          <span className="h-1 w-10 rounded-full bg-white/20" aria-hidden="true" />
        </div>
        {children}
      </div>
    </div>
  );
}
