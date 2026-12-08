"use client";

import { useSyncExternalStore } from "react";
import { Calendar, Clock, MapPin } from "lucide-react";
import type { GamathonEventInfo } from "@/data/events";
import { emptyGamathonEventInfo } from "@/lib/gamathon-config-types";

function subscribeToSecond(onStoreChange: () => void) {
  const id = window.setInterval(onStoreChange, 1000);
  return () => window.clearInterval(id);
}

function getClientSecondSnapshot(): number {
  return Math.floor(Date.now() / 1000);
}

function getServerSecondSnapshot(): null {
  return null;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isLive: boolean;
}

function computeTimeLeft(
  nowSec: number | null,
  targetMs: number
): TimeLeft | null {
  if (nowSec === null || !Number.isFinite(targetMs)) return null;
  const diffSec = Math.floor(targetMs / 1000) - nowSec;
  if (diffSec <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isLive: true };
  }
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;
  return { days, hours, minutes, seconds, isLive: false };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function GamathonCountdown({
  variant = "hero",
  eventInfo = emptyGamathonEventInfo(),
}: {
  variant?: "hero" | "compact" | "pill";
  eventInfo?: GamathonEventInfo;
}) {
  const nowSec = useSyncExternalStore(
    subscribeToSecond,
    getClientSecondSnapshot,
    getServerSecondSnapshot
  );
  const left = computeTimeLeft(nowSec, Date.parse(eventInfo.targetIso));

  if (variant === "pill") {
    if (!left) return null;
    if (left.isLive) {
      return (
        <span className="hidden xl:inline-flex items-center gap-1 border-l border-white/25 pl-2 font-mono not-italic text-[10px] font-bold uppercase tracking-wider text-[#FFC2A9] tabular-data">
          LIVE
        </span>
      );
    }
    return (
      <span className="hidden xl:inline-flex items-center border-l border-white/25 pl-2 font-mono not-italic text-[11px] font-semibold tracking-tight text-[#FFD6B8] tabular-data">
        {left.days}d {pad2(left.hours)}h {pad2(left.minutes)}m
      </span>
    );
  }

  if (variant === "compact") {
    return (
      <div className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-[#FF2E88]/45 bg-[#120b38]/90 px-4 py-1.5 text-xs text-white">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#FFD6B8]">
          <Clock className="h-3.5 w-3.5 text-[#FF2E88]" aria-hidden="true" />
          <span>{eventInfo.shortDateLabel}</span>
        </span>
        <span aria-hidden="true" className="text-white/30">
          |
        </span>
        {left?.isLive ? (
          <span className="font-mono font-bold uppercase tracking-wider text-[#34d399]">
            Event Live Now
          </span>
        ) : (
          <span className="font-mono font-bold tracking-tight text-white tabular-data">
            {left
              ? `${pad2(left.days)}d : ${pad2(left.hours)}h : ${pad2(left.minutes)}m : ${pad2(left.seconds)}s`
              : "--d : --h : --m : --s"}
          </span>
        )}
      </div>
    );
  }

  const units = [
    { label: "Days", value: left ? pad2(left.days) : "--" },
    { label: "Hours", value: left ? pad2(left.hours) : "--" },
    { label: "Mins", value: left ? pad2(left.minutes) : "--" },
    { label: "Secs", value: left ? pad2(left.seconds) : "--" },
  ];

  return (
    <div
      aria-label="Gamathon 4.0 countdown timer"
      className="gamathon-pill-border mt-7 max-w-xl"
    >
      <div className="rounded-[10px] bg-[#18104a]/95 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-b border-white/15 pb-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#FFD6B8]">
            <Calendar className="h-3.5 w-3.5 text-[#FF2E88]" aria-hidden="true" />
            <span>{eventInfo.dateLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-white/85">
            <MapPin className="h-3.5 w-3.5 text-[#FF8B9A]" aria-hidden="true" />
            <span>{eventInfo.venue}</span>
          </span>
        </div>

        {left?.isLive ? (
          <div className="pt-4 pb-1 flex items-center justify-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#34d399] animate-pulse" />
            <span className="gamathon-climate uppercase text-xl sm:text-2xl text-white tracking-wide">
              Gamathon 4.0 Is Live!
            </span>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-4 gap-2.5 sm:gap-3">
            {units.map((unit) => (
              <div
                key={unit.label}
                className="flex flex-col items-center justify-center rounded-xl border border-white/15 bg-[#24196b]/85 px-2 py-3 text-center"
              >
                <span className="gamathon-climate text-2xl sm:text-3xl md:text-4xl leading-none text-white tabular-data">
                  {unit.value}
                </span>
                <span className="mt-1.5 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-widest text-[#FFC2A9]">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-white/12 pt-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-widest text-[#FFC2A9]">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Last date to register
          </span>
          <span className="rounded-full bg-[#FF2E88] px-3 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            {eventInfo.registrationDeadlineLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
