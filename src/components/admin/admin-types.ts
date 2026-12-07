import type { PaymentStatus } from "@/lib/supabase/types";

export interface AdminRegistration {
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

export type StatusFilter = "ALL" | PaymentStatus;
export type ViewMode = "grouped" | "flat";
export type StorageBackend = "supabase" | "local";

export const STATUS_META: Record<
  PaymentStatus,
  { label: string; dot: string; badge: string }
> = {
  PROOF_SUBMITTED_PENDING_VERIFY: {
    label: "Pending review",
    dot: "bg-[#FF6B1A]",
    badge: "border-[#FF6B1A]/50 bg-[#FF6B1A]/12 text-[#FF8A47]",
  },
  PAYMENT_VERIFIED: {
    label: "Verified",
    dot: "bg-[#34d399]",
    badge: "border-[#34d399]/45 bg-[#10b981]/14 text-[#34d399]",
  },
  FREE_CONFIRMED: {
    label: "Free · confirmed",
    dot: "bg-[#9A46FF]",
    badge: "border-[#9A46FF]/50 bg-[#9A46FF]/14 text-[#C9A3FF]",
  },
  PAYMENT_REJECTED: {
    label: "Declined",
    dot: "bg-[#ef4444]",
    badge: "border-[#ef4444]/50 bg-[#ef4444]/14 text-[#fca5a5]",
  },
};

export const STATUS_FILTERS: [StatusFilter, string][] = [
  ["ALL", "All"],
  ["PROOF_SUBMITTED_PENDING_VERIFY", "Pending"],
  ["PAYMENT_VERIFIED", "Verified"],
  ["FREE_CONFIRMED", "Free"],
  ["PAYMENT_REJECTED", "Declined"],
];

export interface Tally {
  total: number;
  pending: number;
  verified: number;
  free: number;
  declined: number;
  revenuePkr: number;
}

/** Counts are computed per selection so every number is event-wise. */
export function tally(list: AdminRegistration[]): Tally {
  const t: Tally = {
    total: list.length,
    pending: 0,
    verified: 0,
    free: 0,
    declined: 0,
    revenuePkr: 0,
  };
  for (const r of list) {
    switch (r.paymentStatus) {
      case "PROOF_SUBMITTED_PENDING_VERIFY":
        t.pending += 1;
        break;
      case "PAYMENT_VERIFIED":
        t.verified += 1;
        t.revenuePkr += r.feePkr;
        break;
      case "FREE_CONFIRMED":
        t.free += 1;
        break;
      case "PAYMENT_REJECTED":
        t.declined += 1;
        break;
    }
  }
  return t;
}

export function matchesQuery(r: AdminRegistration, query: string): boolean {
  if (!query) return true;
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
  return haystack.includes(query);
}

export const HAIRLINE = "rgba(241,241,241,0.22)";
export const HAIRLINE_SOFT = "rgba(241,241,241,0.14)";
