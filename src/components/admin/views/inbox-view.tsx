"use client";

import { useMemo, useRef, useState } from "react";
import { Archive, Check, ChevronDown, Mail, Phone, RotateCcw } from "lucide-react";
import type { InquiryStatus } from "@/lib/supabase/types";
import { INQUIRY_META, type AdminInquiry } from "../admin-types";
import {
  Badge,
  Btn,
  CopyText,
  EmptyState,
  ErrorNote,
  LinkBtn,
  PageHeader,
  SearchInput,
  Segmented,
  Spinner,
  cx,
  formatStamp,
  timeAgo,
  useSlashFocus,
} from "../admin-ui";

type Filter = InquiryStatus | "ALL";

export function InboxView({
  inquiries,
  loading,
  error,
  busyId,
  onStatus,
}: {
  inquiries: AdminInquiry[];
  loading: boolean;
  error: string | null;
  busyId: string | null;
  onStatus: (item: AdminInquiry, status: InquiryStatus) => Promise<boolean>;
}) {
  const [filter, setFilter] = useState<Filter>(() =>
    inquiries.some((i) => i.status === "OPEN") ? "OPEN" : "ALL"
  );
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  useSlashFocus(searchRef);

  const q = query.trim().toLowerCase();
  const searched = useMemo(
    () =>
      inquiries.filter((i) =>
        !q
          ? true
          : [i.fullName, i.email, i.topic, i.organization, i.message, i.ticketCode, i.phone ?? ""]
              .join(" ")
              .toLowerCase()
              .includes(q)
      ),
    [inquiries, q]
  );
  const visible = filter === "ALL" ? searched : searched.filter((i) => i.status === filter);
  const count = (s: InquiryStatus) => searched.filter((i) => i.status === s).length;

  return (
    <div className="pb-28">
      <PageHeader title="Inbox" meta={`${count("OPEN")} new · ${inquiries.length} total`} />

      <div className="flex flex-col gap-2.5 border-b border-white/10 pb-3 md:flex-row md:items-center">
        <SearchInput ref={searchRef} value={query} onChange={setQuery} placeholder="Name, email, topic…" className="md:max-w-sm md:flex-1" />
        <Segmented<Filter>
          label="Status"
          value={filter}
          onChange={setFilter}
          options={[
            ...(Object.keys(INQUIRY_META) as InquiryStatus[]).map((s) => ({
              value: s,
              label: INQUIRY_META[s].label,
              count: count(s),
              dot: INQUIRY_META[s].color,
            })),
            { value: "ALL" as const, label: "All", count: searched.length },
          ]}
        />
      </div>

      {error && <div className="mt-4"><ErrorNote>{error}</ErrorNote></div>}

      {loading && inquiries.length === 0 ? (
        <Spinner label="Loading inbox" />
      ) : visible.length === 0 ? (
        <EmptyState title={filter === "OPEN" && !q ? "Inbox zero" : "Nothing here"} />
      ) : (
        <ul>
          {visible.map((i) => {
            const expanded = open === i.id;
            const meta = INQUIRY_META[i.status];
            const busy = busyId === i.id;
            return (
              <li key={i.id} className="border-b border-white/[0.07]">
                <button
                  type="button"
                  onClick={() => setOpen(expanded ? null : i.id)}
                  aria-expanded={expanded}
                  className={cx(
                    "relative flex w-full cursor-pointer items-center gap-4 py-3.5 pl-4 pr-2 text-left transition-colors",
                    expanded ? "bg-white/[0.05]" : "hover:bg-white/[0.03]"
                  )}
                >
                  {i.status === "OPEN" && (
                    <span className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-[#FF6B1A]" aria-hidden="true" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className={cx("truncate text-[15px]", i.status === "OPEN" ? "font-semibold text-white" : "text-[#D4D4D4]")}>
                        {i.fullName}
                      </span>
                      <span className="hidden truncate text-xs text-[#787878] sm:inline">· {i.organization}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-[13px] text-[#A3A3A3]">
                      <span className="text-[#D4D4D4]">{i.topic}</span> — {i.message}
                    </span>
                  </span>
                  <span className="hidden md:block">
                    <Badge color={meta.color}>{meta.label}</Badge>
                  </span>
                  <span className="w-10 text-right font-mono text-[11px] text-[#5f5f5f]">{timeAgo(i.submittedAt)}</span>
                  <ChevronDown className={cx("h-4 w-4 text-[#5f5f5f] transition-transform", expanded && "rotate-180")} aria-hidden="true" />
                </button>

                {expanded && (
                  <div className="bg-white/[0.05] px-4 pb-5 pt-1">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#787878]">
                      {i.ticketCode} · {i.routedDesk} · {formatStamp(i.submittedAt)}
                    </p>
                    <p className="mt-3 max-w-3xl whitespace-pre-wrap text-[15px] leading-relaxed text-[#F1F1F1]">
                      {i.message}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-[#A3A3A3]">
                      <CopyText value={i.email} label="email" />
                      {i.phone && <CopyText value={i.phone} label="phone" className="font-mono" />}
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <LinkBtn
                        tone="primary"
                        size="sm"
                        external={false}
                        href={`mailto:${i.email}?subject=${encodeURIComponent(`Re: ${i.topic} [${i.ticketCode}]`)}`}
                        icon={<Mail className="h-3.5 w-3.5" />}
                        onClick={() => {
                          if (i.status === "OPEN") void onStatus(i, "IN_PROGRESS");
                        }}
                      >
                        Reply
                      </LinkBtn>
                      {i.phone && (
                        <LinkBtn size="sm" external={false} href={`tel:${i.phone}`} icon={<Phone className="h-3.5 w-3.5" />}>
                          Call
                        </LinkBtn>
                      )}
                      {i.status !== "RESOLVED" && (
                        <Btn size="sm" tone="success" busy={busy} icon={<Check className="h-3.5 w-3.5" />} onClick={() => void onStatus(i, "RESOLVED")}>
                          Resolve
                        </Btn>
                      )}
                      {i.status !== "ARCHIVED" && (
                        <Btn size="sm" tone="ghost" disabled={busy} icon={<Archive className="h-3.5 w-3.5" />} onClick={() => void onStatus(i, "ARCHIVED")}>
                          Archive
                        </Btn>
                      )}
                      {i.status !== "OPEN" && (
                        <Btn size="sm" tone="ghost" disabled={busy} icon={<RotateCcw className="h-3.5 w-3.5" />} onClick={() => void onStatus(i, "OPEN")}>
                          Mark new
                        </Btn>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
