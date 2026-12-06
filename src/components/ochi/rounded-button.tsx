"use client";

import gsap from "gsap";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

export function Rounded({
  children,
  className = "",
  backgroundColor,
}: {
  children: ReactNode;
  className?: string;
  backgroundColor: string;
}) {
  const circle = useRef<HTMLSpanElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      tl.to(
        circle.current,
        { top: "-25%", width: "150%", duration: 0.25, ease: "power3.in" },
        "enter"
      ).to(
        circle.current,
        { top: "-150%", width: "125%", duration: 0.25 },
        "exit"
      );
      timeline.current = tl;
    });

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeline.current?.kill();
      ctx.revert();
    };
  }, []);

  const manageMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeline.current?.tweenFromTo("enter", "exit");
  };

  const manageMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      timeline.current?.play();
    }, 150);
  };

  return (
    <span
      className={`rounded-full relative flex items-center justify-center overflow-hidden ${className}`}
      onMouseEnter={manageMouseEnter}
      onMouseLeave={manageMouseLeave}
    >
      {children}
      <span
        ref={circle}
        style={{ backgroundColor }}
        aria-hidden="true"
        className="w-full h-[150%] absolute rounded-[50%] top-full pointer-events-none"
      />
    </span>
  );
}

export function RoundButton({
  href,
  title,
  variant = "dark",
  external = false,
}: {
  href: string;
  title: string;
  variant?: "dark" | "light" | "outline-dark";
  external?: boolean;
}) {
  const outerClass =
    variant === "light"
      ? "bg-[#F1F1F1] text-[#111111]"
      : variant === "outline-dark"
        ? "bg-transparent border border-[#111111] text-[#111111]"
        : "bg-[#111111] text-[#F1F1F1]";

  const fillBg =
    variant === "light"
      ? "#FF6B1A"
      : variant === "outline-dark"
        ? "#111111"
        : "var(--logo-ground-lift)";

  const labelHover =
    variant === "outline-dark" ? "group-hover:text-[#F1F1F1]" : "";

  const dotClass =
    variant === "light"
      ? "bg-[#111111] text-[#F1F1F1]"
      : variant === "outline-dark"
        ? "bg-[#111111] group-hover:bg-[#F1F1F1] text-[#F1F1F1] group-hover:text-[#111111]"
        : "bg-[#F1F1F1] text-[#111111]";

  const content = (
    <div
      className={`w-fit flex items-center cursor-pointer rounded-full group ${outerClass}`}
    >
      <Rounded className="py-1.5" backgroundColor={fillBg}>
        <span
          className={`relative z-10 pl-6 pr-3 py-1.5 ochi-small uppercase font-medium tracking-wide transition-colors duration-300 ${labelHover}`}
        >
          {title}
        </span>
        <span
          className={`relative z-10 flex items-center justify-center w-9 h-9 rounded-full scale-[0.25] mr-2.5 group-hover:scale-[0.92] transition-all duration-300 ease-[cubic-bezier(0.215,0.61,0.355,1)] ${dotClass}`}
        >
          <ArrowUpRight
            strokeWidth={1.75}
            size={18}
            aria-hidden="true"
            className="scale-0 group-hover:scale-100 transition-transform duration-300"
          />
        </span>
      </Rounded>
    </div>
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    );
  }

  return <Link href={href}>{content}</Link>;
}

export interface OchiButtonProps {
  title: string;
  href?: string;
  download?: string;
  external?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  variant?: "orange" | "light" | "dark" | "outline" | "arena" | "arena-outline";
  size?: "sm" | "md";
  icon?: ReactNode;
  className?: string;
}

export function OchiButton({
  title,
  href,
  download,
  external = false,
  type = "button",
  onClick,
  disabled = false,
  ariaLabel,
  variant = "orange",
  size = "md",
  icon,
  className = "",
}: OchiButtonProps) {
  const outerClass =
    variant === "light"
      ? "bg-[#F1F1F1] text-[#111111]"
      : variant === "dark"
        ? "bg-[#111111] text-[#F1F1F1] border border-[rgba(241,241,241,0.28)]"
        : variant === "outline"
          ? "bg-transparent border border-[rgba(241,241,241,0.34)] text-[#F1F1F1] hover:border-[#F1F1F1] hover:text-[#111111]"
          : variant === "arena"
            ? "bg-[#FF2E88] text-white shadow-[0_8px_24px_rgba(255,46,136,0.35)]"
            : variant === "arena-outline"
              ? "bg-transparent border border-white/35 text-white hover:border-white"
              : "bg-[#FF6B1A] text-[#111111]";

  const fillBg =
    variant === "light"
      ? "#FF6B1A"
      : variant === "dark"
        ? "var(--logo-ground-lift)"
        : variant === "outline"
          ? "#F1F1F1"
          : variant === "arena"
            ? "#FFD6B8"
            : variant === "arena-outline"
              ? "#FFFFFF"
              : "#F1F1F1";

  const dotClass =
    variant === "dark"
      ? "bg-[#F1F1F1] text-[#111111]"
      : variant === "outline"
        ? "bg-[#F1F1F1] text-[#111111] group-hover:bg-[#111111] group-hover:text-[#F1F1F1]"
        : variant === "arena"
          ? "bg-[#24196b] text-white"
          : variant === "arena-outline"
            ? "bg-white text-[#24196b] group-hover:bg-[#24196b] group-hover:text-white"
            : "bg-[#111111] text-[#F1F1F1]";

  // Arena fills sweep in light (peach / white), so the label flips to indigo on hover.
  const labelHover =
    variant === "arena" || variant === "arena-outline"
      ? "group-hover:text-[#24196b]"
      : "";

  const isSmall = size === "sm";
  const labelPadding = isSmall ? "pl-4 pr-2 py-1 text-xs" : "pl-6 pr-3 py-1.5 text-xs sm:text-sm";
  const orbSize = isSmall ? "w-7 h-7 mr-1.5" : "w-9 h-9 mr-2";
  const wrapPy = isSmall ? "py-1" : "py-1.5";

  const body = (
    <Rounded className={`w-full ${wrapPy}`} backgroundColor={fillBg}>
      <span
        className={`relative z-10 font-neue uppercase font-medium tracking-wider transition-colors duration-300 ${labelPadding} ${labelHover}`}
      >
        {title}
      </span>
      <span
        className={`relative z-10 flex items-center justify-center rounded-full scale-[0.26] group-hover:scale-[0.94] transition-all duration-300 ease-[cubic-bezier(0.215,0.61,0.355,1)] ${orbSize} ${dotClass}`}
      >
        <span className="scale-0 group-hover:scale-100 transition-transform duration-300 flex items-center justify-center">
          {icon ?? <ArrowUpRight strokeWidth={1.75} size={isSmall ? 14 : 17} aria-hidden="true" />}
        </span>
      </span>
    </Rounded>
  );

  const sharedClass = `inline-flex items-center justify-center cursor-pointer rounded-full group transition-colors duration-300 ${outerClass} ${className}`;

  if (href) {
    if (download || external) {
      return (
        <a
          href={href}
          download={download}
          target={external && !download ? "_blank" : undefined}
          rel={external && !download ? "noopener noreferrer" : undefined}
          aria-label={ariaLabel}
          className={sharedClass}
        >
          {body}
        </a>
      );
    }
    return (
      <Link href={href} aria-label={ariaLabel} className={sharedClass}>
        {body}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`${sharedClass} disabled:opacity-55 disabled:pointer-events-none`}
    >
      {body}
    </button>
  );
}

export function OchiFilterPill({
  label,
  count,
  active,
  onClick,
  size = "sm",
  role = "button",
}: {
  label: string;
  count?: number;
  active: boolean;
  onClick: () => void;
  size?: "xs" | "sm";
  role?: "tab" | "button";
}) {
  return (
    <button
      type="button"
      role={role}
      aria-selected={role === "tab" ? active : undefined}
      aria-pressed={role === "button" ? active : undefined}
      onClick={onClick}
      className={`group inline-flex rounded-full border transition-colors duration-300 cursor-pointer ${
        active
          ? "border-[#FF6B1A] bg-[#FF6B1A] text-[#111111]"
          : "border-[rgba(241,241,241,0.28)] bg-transparent text-[#D4D4D4] hover:border-[#F1F1F1] hover:text-[#111111]"
      }`}
    >
      <Rounded
        className={size === "xs" ? "py-1" : "py-1.5"}
        backgroundColor={active ? "#FF6B1A" : "#F1F1F1"}
      >
        <span
          className={`relative z-10 inline-flex items-center gap-1.5 font-neue uppercase tracking-wider font-medium ${
            size === "xs" ? "px-3 py-0.5 text-[11px]" : "px-4 py-0.5 text-xs"
          }`}
        >
          <span>{label}</span>
          {count !== undefined && (
            <span className="font-mono text-[11px] opacity-80 tabular-data">
              {count}
            </span>
          )}
        </span>
      </Rounded>
    </button>
  );
}

export function OchiTag({
  href,
  title,
  mono = false,
}: {
  href: string;
  title: string;
  mono?: boolean;
}) {
  const className =
    "group w-fit inline-flex rounded-full border border-[rgba(241,241,241,0.38)] text-[#F1F1F1] hover:text-[#111111] transition-colors duration-300";
  const inner = (
    <Rounded className="py-1" backgroundColor="#F1F1F1">
      <span
        className={`relative z-10 px-4 py-0.5 text-xs sm:text-sm tracking-wide ${
          mono ? "font-mono tabular-data" : "font-neue uppercase"
        }`}
      >
        {title}
      </span>
    </Rounded>
  );

  if (href.startsWith("mailto:") || href.startsWith("tel:")) {
    return (
      <a href={href} className={className}>
        {inner}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {inner}
    </Link>
  );
}

export function OchiActionPill({
  href,
  title,
}: {
  href: string;
  title: string;
}) {
  return (
    <Link href={href} className="group inline-flex items-center gap-1.5 w-fit">
      <span className="rounded-full border border-[rgba(241,241,241,0.38)] px-4 py-1 text-xs sm:text-sm font-neue uppercase tracking-wide text-[#F1F1F1] group-hover:bg-[#F1F1F1] group-hover:text-[#111111] transition-colors duration-300">
        {title}
      </span>
      <span
        aria-hidden="true"
        className="hidden sm:flex w-8 h-8 items-center justify-center rounded-full border border-[rgba(241,241,241,0.38)] text-[#F1F1F1] group-hover:bg-[#F1F1F1] group-hover:text-[#111111] scale-0 group-hover:scale-100 transition-all duration-200"
      >
        <ArrowUpRight size={16} strokeWidth={1.5} />
      </span>
    </Link>
  );
}
