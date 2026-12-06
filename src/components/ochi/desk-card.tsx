"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatPhoneHref } from "@/data/hierarchy";
import { OchiTag } from "./rounded-button";

export interface OchiDeskOfficer {
  id: string;
  name: string;
  shortTitle: string;
  picture: string;
  contact?: {
    email?: string;
    phone?: string;
  };
}

/**
 * Sticky "desk" card shown beside the Contact and Join forms.
 * Follows the same language as the event / gallery cards: dot + uppercase
 * label, a rounded photo card with a gradient overlay, big Founders type,
 * pill tags that fill on hover and hairline dividers instead of nested boxes.
 */
export function OchiDeskCard({
  label,
  title,
  summary,
  officer,
  email,
  note,
  ariaLabel,
}: {
  label: string;
  title: string;
  summary: string;
  officer?: OchiDeskOfficer | null;
  email: string;
  note: string;
  ariaLabel: string;
}) {
  // The routed officer's name is already shown on the photo, so drop a
  // trailing "(Name)" from the desk title instead of repeating it.
  const deskTitle = officer ? title.replace(/\s*\([^)]*\)\s*$/, "") : title;
  const resolvedEmail = officer?.contact?.email || email;

  return (
    <aside aria-label={ariaLabel} className="xl:sticky xl:top-24 w-full">
      <div className="flex items-center gap-2.5 pb-3">
        <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF6B1A] opacity-60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#FF6B1A]" />
        </span>
        <span className="ochi-small uppercase font-medium font-neue text-[#F1F1F1] tracking-wide">
          {label}
        </span>
      </div>

      {officer && (
        <Link
          href={`/hierarchy?officer=${officer.id}`}
          aria-label={`Inspect ${officer.name}'s 3D pass`}
          className="group relative block aspect-[4/3] w-full overflow-hidden rounded-[12px] border border-white/10 bg-[#181818] transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] hover:scale-[0.97]"
        >
          <Image
            src={officer.picture}
            alt={officer.name}
            fill
            sizes="(max-width: 1280px) 100vw, 320px"
            className="object-cover object-[50%_18%] transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-[1.09]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent"
          />
          <span
            aria-hidden="true"
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-black/30 text-[#F1F1F1] backdrop-blur-sm transition-colors duration-300 group-hover:border-[#FF6B1A] group-hover:bg-[#FF6B1A] group-hover:text-[#111111]"
          >
            <ArrowUpRight size={16} strokeWidth={1.5} />
          </span>
          <div className="absolute inset-x-4 bottom-3.5">
            <p className="font-founders uppercase text-[28px] leading-[0.95] tracking-[-0.01em] text-[#F1F1F1]">
              {officer.name}
            </p>
            <p className="mt-1 flex items-center justify-between gap-3 font-neue text-xs">
              <span className="truncate font-medium text-[#FF6B1A]">
                {officer.shortTitle}
              </span>
              <span className="shrink-0 uppercase tracking-wide text-[#D4D4D4]">
                Inspect 3D pass
              </span>
            </p>
          </div>
        </Link>
      )}

      <h2 className="mt-6 font-founders uppercase text-[34px] leading-[0.92] tracking-[-0.02em] text-[#F1F1F1]">
        {deskTitle}
      </h2>
      <p className="mt-3 font-neue text-sm leading-relaxed text-[#A3A3A3]">
        {summary}
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <OchiTag href={`mailto:${resolvedEmail}`} title={resolvedEmail} />
        {officer?.contact?.phone && (
          <OchiTag
            href={formatPhoneHref(officer.contact.phone)}
            title={officer.contact.phone}
            mono
          />
        )}
      </div>

      <p className="mt-6 border-t border-white/10 pt-4 font-neue text-xs leading-relaxed text-[#787878]">
        {note}
      </p>
    </aside>
  );
}
