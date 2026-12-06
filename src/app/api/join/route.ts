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

    const wing = String(body.wing ?? "").trim() as JoinWingId;
    const wingLabel = WING_LABELS[wing];
    if (!wingLabel) {
      return NextResponse.json(
        { error: "Please choose the ACM wing you want to join." },
        { status: 400 }
      );
    }

    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const rollNumber = String(body.rollNumber ?? "").trim();
    const department = String(body.department ?? "").trim();
    const semester = String(body.semester ?? "").trim();
    const portfolioUrl = String(body.portfolioUrl ?? "").trim() || null;
    const motivation = String(body.motivation ?? "").trim();

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (phone.length < 7) {
      return NextResponse.json(
        { error: "Please enter your active WhatsApp / phone number." },
        { status: 400 }
      );
    }
    if (rollNumber.length < 3 || department.length < 2 || semester.length < 1) {
      return NextResponse.json(
        { error: "Please enter your roll number, department, and semester." },
        { status: 400 }
      );
    }
    if (motivation.length < 10) {
      return NextResponse.json(
        {
          error:
            "Please share a brief note (at least 10 characters) on what you want to build or lead in ACM UET-NC.",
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
