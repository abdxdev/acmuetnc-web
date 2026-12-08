import { NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { buildJoinApplicationEmail } from "@/lib/chapter-emails";
import { logoAttachment } from "@/lib/email-logo";
import { CHAPTER_INFO_EMAIL, sendChapterEmail } from "@/lib/mailer";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const DATA_DIR = path.join(process.cwd(), ".data", "memberships");
const INDEX_FILE = path.join(DATA_DIR, "records.json");

const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_MAX_PER_IP = 5;
const ipHits = new Map<string, number[]>();

function isValidEmail(value: string): boolean {
  if (value.length > 254 || value.includes("..")) return false;
  if (!EMAIL_RE.test(value)) return false;
  const [local, domain] = value.split("@");
  if (!local || !domain || local.length > 64) return false;
  if (local.startsWith(".") || local.endsWith(".")) return false;
  const tld = domain.split(".").pop() ?? "";
  return tld.length >= 2 && /^[a-zA-Z]+$/.test(tld);
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - RATE_WINDOW_MS;
  const recent = (ipHits.get(ip) ?? []).filter((t) => t > cutoff);
  if (recent.length >= RATE_MAX_PER_IP) {
    ipHits.set(ip, recent);
    const oldest = recent[0] ?? now;
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((oldest + RATE_WINDOW_MS - now) / 1000)),
    };
  }
  recent.push(now);
  ipHits.set(ip, recent);
  if (ipHits.size > 500) {
    for (const [key, stamps] of ipHits) {
      if (stamps.every((t) => t <= cutoff)) ipHits.delete(key);
    }
  }
  return { allowed: true, retryAfterSec: 0 };
}

export type JoinWingId = "tech" | "non-tech" | "media" | "pr";

const WING_LABELS: Record<JoinWingId, string> = {
  tech: "Tech Wing — AI, Robotics & Dev",
  "non-tech": "Non-Tech Wing — Events, Logistics & Decor",
  media: "Creative Media & Brand Design",
  pr: "PR, Marketing & Sponsorship",
};

export interface StoredMembershipApplication {
  memberCode: string;
  submittedAt: string;
  wing: JoinWingId;
  wingLabel: string;
  fullName: string;
  email: string;
  phone: string;
  rollNumber: string;
  department: string;
  semester: string;
  portfolioUrl: string | null;
  motivation: string;
}

async function readLocalApplications(): Promise<StoredMembershipApplication[]> {
  try {
    const raw = await readFile(INDEX_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function GET() {
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const { count, error } = await supabase
      .from("membership_applications")
      .select("id", { count: "exact", head: true });

    if (error) {
      console.error("Supabase GET /api/join error:", error);
      return NextResponse.json(
        { error: "Could not load application count from Supabase." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      totalApplications: count ?? 0,
      storageBackend: "supabase",
    });
  }

  const records = await readLocalApplications();
  return NextResponse.json({
    totalApplications: records.length,
    storageBackend: "local",
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload. Please submit valid JSON." },
        { status: 400 }
      );
    }

    // Silent honeypot trap for automated form bots
    if (String(body.website ?? "").trim().length > 0) {
      return NextResponse.json(
        { error: "Unable to process membership application right now." },
        { status: 400 }
      );
    }

    const rate = checkRateLimit(getClientIp(request));
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error:
            "Too many applications submitted recently. Please wait a few minutes and try again.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSec) },
        }
      );
    }

    const wing = String(body.wing ?? "").trim() as JoinWingId;
    const wingLabel = WING_LABELS[wing];
    if (!wingLabel) {
      return NextResponse.json(
        { error: "Please choose the ACM wing you want to join." },
        { status: 400 }
      );
    }

    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const phone = String(body.phone ?? "").trim();
    const phoneDigits = phone.replace(/\D/g, "");
    const rollNumber = String(body.rollNumber ?? "").trim().toUpperCase();
    const department = String(body.department ?? "").trim();
    const semester = String(body.semester ?? "").trim();
    const portfolioUrl = String(body.portfolioUrl ?? "").trim() || null;
    const motivation = String(body.motivation ?? "").trim();

    if (fullName.length < 2 || fullName.length > 100 || !/[A-Za-z]{2,}/.test(fullName)) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }
    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (phoneDigits.length < 10 || phoneDigits.length > 15 || phone.length > 25) {
      return NextResponse.json(
        { error: "Please enter a valid WhatsApp / phone number (10–15 digits)." },
        { status: 400 }
      );
    }
    if (
      rollNumber.length < 3 ||
      rollNumber.length > 40 ||
      department.length < 2 ||
      department.length > 80 ||
      !/[A-Za-z]{2,}/.test(department) ||
      semester.length < 1 ||
      semester.length > 20
    ) {
      return NextResponse.json(
        { error: "Please enter a valid roll number, department, and semester." },
        { status: 400 }
      );
    }
    if (portfolioUrl && (portfolioUrl.length > 300 || !isValidHttpUrl(portfolioUrl))) {
      return NextResponse.json(
        { error: "Portfolio link must be a valid http(s) URL." },
        { status: 400 }
      );
    }
    if (motivation.length < 10 || motivation.length > 2000) {
      return NextResponse.json(
        {
          error:
            "Please share a brief note (10–2000 characters) on what you want to build or lead in ACM UET NC.",
        },
        { status: 400 }
      );
    }

    const memberCode = `MEM26-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    const record: StoredMembershipApplication = {
      memberCode,
      submittedAt: new Date().toISOString(),
      wing,
      wingLabel,
      fullName,
      email,
      phone,
      rollNumber,
      department,
      semester,
      portfolioUrl,
      motivation,
    };

    const supabase = getSupabaseAdmin();
    let storageBackend: "supabase" | "local" = "local";

    if (supabase) {
      const [byEmail, byRoll] = await Promise.all([
        supabase
          .from("membership_applications")
          .select("member_code, status, submitted_at")
          .ilike("email", escapeLike(email))
          .order("submitted_at", { ascending: false })
          .limit(1),
        supabase
          .from("membership_applications")
          .select("member_code, status, submitted_at")
          .ilike("roll_number", escapeLike(rollNumber))
          .order("submitted_at", { ascending: false })
          .limit(1),
      ]);

      const existing = byEmail.data?.[0] ?? byRoll.data?.[0];
      if (existing) {
        if (existing.status !== "REJECTED") {
          return NextResponse.json(
            {
              error: `An application for this email or roll number is already on file (Code: ${existing.member_code}).`,
            },
            { status: 409 }
          );
        }
        const elapsed = Date.now() - Date.parse(existing.submitted_at);
        if (Number.isFinite(elapsed) && elapsed < RATE_WINDOW_MS) {
          return NextResponse.json(
            {
              error:
                "Please wait a few minutes before submitting another application.",
            },
            { status: 429 }
          );
        }
      }

      const { error: insertError } = await supabase
        .from("membership_applications")
        .insert({
          member_code: record.memberCode,
          submitted_at: record.submittedAt,
          wing: record.wing,
          wing_label: record.wingLabel,
          full_name: record.fullName,
          email: record.email,
          phone: record.phone,
          roll_number: record.rollNumber,
          department: record.department,
          semester: record.semester,
          portfolio_url: record.portfolioUrl,
          motivation: record.motivation,
        });

      if (insertError) {
        console.error(
          "Supabase insert membership_applications error:",
          insertError
        );
        return NextResponse.json(
          {
            error:
              "Could not record your membership application in the database. Please try again.",
          },
          { status: 500 }
        );
      }

      storageBackend = "supabase";
    } else {
      await mkdir(DATA_DIR, { recursive: true });
      const existing = await readLocalApplications();
      const dup = existing.find(
        (item) =>
          item.email.toLowerCase() === email ||
          item.rollNumber.toUpperCase() === rollNumber
      );
      if (dup) {
        return NextResponse.json(
          {
            error: `An application for this email or roll number is already on file (Code: ${dup.memberCode}).`,
          },
          { status: 409 }
        );
      }
      existing.unshift(record);
      await writeFile(INDEX_FILE, JSON.stringify(existing, null, 2), "utf8");
    }

    const notification = buildJoinApplicationEmail({
      memberCode: record.memberCode,
      submittedAt: record.submittedAt,
      wingLabel: record.wingLabel,
      fullName: record.fullName,
      email: record.email,
      phone: record.phone,
      rollNumber: record.rollNumber,
      department: record.department,
      semester: record.semester,
      portfolioUrl: record.portfolioUrl,
      motivation: record.motivation,
    });

    const emailDelivery = await sendChapterEmail({
      to: CHAPTER_INFO_EMAIL,
      subject: notification.subject,
      replyTo: record.email,
      text: notification.text,
      html: notification.html,
      attachments: [logoAttachment()],
    });

    if (supabase && emailDelivery.sent) {
      await supabase
        .from("membership_applications")
        .update({ email_delivered: true })
        .eq("member_code", record.memberCode);
    }

    return NextResponse.json(
      {
        ok: true,
        storageBackend,
        application: record,
        emailDelivery,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Membership join error:", err);
    return NextResponse.json(
      { error: "Unable to process membership application right now." },
      { status: 500 }
    );
  }
}
