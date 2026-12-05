import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { PaymentStatus } from "@/lib/supabase/types";

export const LOCAL_DATA_DIR = path.join(process.cwd(), ".data", "registrations");
export const LOCAL_PROOFS_DIR = path.join(LOCAL_DATA_DIR, "proofs");
const LOCAL_INDEX_FILE = path.join(LOCAL_DATA_DIR, "records.json");

/** Shape of a registration saved in the local-filesystem fallback store. */
export interface StoredRegistrationRecord {
  passCode: string;
  submittedAt: string;
  eventId: string;
  eventName: string;
  category: string;
  trackId: string | null;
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
  proofFilePath: string | null;
  reviewedAt?: string | null;
  reviewNote?: string | null;
}

/** Backend-agnostic view of a registration, used by the review flow. */
export interface RegistrationView {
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
}

export async function readLocalRecords(): Promise<StoredRegistrationRecord[]> {
  try {
    const raw = await readFile(LOCAL_INDEX_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function writeLocalRecords(
  records: StoredRegistrationRecord[]
): Promise<void> {
  await mkdir(LOCAL_DATA_DIR, { recursive: true });
  await writeFile(LOCAL_INDEX_FILE, JSON.stringify(records, null, 2), "utf8");
}

export async function findRegistration(
  passCode: string
): Promise<RegistrationView | null> {
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const { data, error } = await supabase
      .from("event_registrations")
      .select("*")
      .eq("pass_code", passCode)
      .maybeSingle();

    if (error) {
      console.error("[registration-store] Supabase lookup failed:", error);
      return null;
    }
    if (!data) return null;

    return {
      passCode: data.pass_code,
      submittedAt: data.submitted_at,
      eventId: data.event_id,
      eventName: data.event_name,
      category: data.category,
      trackLabel: data.track_label,
      feePkr: data.fee_pkr,
      paymentStatus: data.payment_status,
      fullName: data.full_name,
      email: data.email,
      phone: data.phone,
      university: data.university,
      rollNumber: data.roll_number,
      teamName: data.team_name,
      teammates: data.teammates ?? [],
      gameTag: data.game_tag,
      paymentTid: data.jazzcash_tid,
      paymentSender: data.jazzcash_sender,
    };
  }

  const record = (await readLocalRecords()).find((r) => r.passCode === passCode);
  if (!record) return null;

  return {
    passCode: record.passCode,
    submittedAt: record.submittedAt,
    eventId: record.eventId,
    eventName: record.eventName,
    category: record.category,
    trackLabel: record.trackLabel,
    feePkr: record.feePkr,
    paymentStatus: record.paymentStatus,
    fullName: record.fullName,
    email: record.email,
    phone: record.phone,
    university: record.university,
    rollNumber: record.rollNumber,
    teamName: record.teamName,
    teammates: record.teammates,
    gameTag: record.gameTag,
    paymentTid: record.paymentTid,
    paymentSender: record.paymentSender,
  };
}

/** Short-lived link to the (private) payment screenshot, Supabase backend only. */
export async function getProofSignedUrl(
  passCode: string
): Promise<string | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data } = await supabase
    .from("event_registrations")
    .select("proof_storage_bucket, proof_storage_path")
    .eq("pass_code", passCode)
    .maybeSingle();

  if (!data?.proof_storage_bucket || !data.proof_storage_path) return null;

  const { data: signed } = await supabase.storage
    .from(data.proof_storage_bucket)
    .createSignedUrl(data.proof_storage_path, 60 * 10);

  return signed?.signedUrl ?? null;
}

export type ReviewDecision = "verify" | "decline";

/**
 * Moves a registration from "pending" to verified / rejected.
 * The update is conditional on the current status so two managers clicking at
 * the same time cannot both succeed (and the attendee is only emailed once).
 */
export async function applyReviewDecision(
  passCode: string,
  decision: ReviewDecision,
  note: string | null
): Promise<"updated" | "already-reviewed" | "not-found" | "error"> {
  const nextStatus: PaymentStatus =
    decision === "verify" ? "PAYMENT_VERIFIED" : "PAYMENT_REJECTED";
  const reviewedAt = new Date().toISOString();
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const { data, error } = await supabase
      .from("event_registrations")
      .update({
        payment_status: nextStatus,
        verified_by: "manager-email-link",
        verified_at: reviewedAt,
        admin_notes: note,
      })
      .eq("pass_code", passCode)
      .eq("payment_status", "PROOF_SUBMITTED_PENDING_VERIFY")
      .select("pass_code");

    if (error) {
      console.error("[registration-store] Supabase review update failed:", error);
      return "error";
    }
    if (data && data.length > 0) return "updated";

    const existing = await findRegistration(passCode);
    return existing ? "already-reviewed" : "not-found";
  }

  const records = await readLocalRecords();
  const index = records.findIndex((r) => r.passCode === passCode);
  if (index === -1) return "not-found";
  if (records[index].paymentStatus !== "PROOF_SUBMITTED_PENDING_VERIFY") {
    return "already-reviewed";
  }

  records[index] = {
    ...records[index],
    paymentStatus: nextStatus,
    reviewedAt,
    reviewNote: note,
  };
  await writeLocalRecords(records);
  return "updated";
}
