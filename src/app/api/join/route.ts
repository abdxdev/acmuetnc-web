import { NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { getAdminInquiryEmail, sendChapterEmail } from "@/lib/mailer";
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

    const esc = (s: string) =>
      s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const emailDelivery = await sendChapterEmail({
      to: getAdminInquiryEmail(),
      subject: `[ACM Join Application ${record.memberCode}] ${record.fullName} — ${record.wingLabel}`,
      replyTo: record.email,
      text: [
        `Application ID: ${record.memberCode}`,
        `Wing: ${record.wingLabel}`,
        `Name: ${record.fullName}`,
        `Roll No: ${record.rollNumber} | Dept: ${record.department} | Semester: ${record.semester}`,
        `Email: ${record.email}`,
        `Phone: ${record.phone}`,
        `Portfolio/GitHub: ${record.portfolioUrl || "N/A"}`,
        "",
        "Statement:",
        record.motivation,
      ].join("\n"),
      html: `<div style="font-family:sans-serif;max-width:600px;padding:16px;">
        <h2 style="margin:0 0 8px;">New ACM Society Application (${esc(record.memberCode)})</h2>
        <p style="color:#555;margin:0 0 16px;">Preferred Wing: <strong>${esc(record.wingLabel)}</strong></p>
        <table style="border-collapse:collapse;width:100%;font-size:14px;">
          <tr><td style="padding:6px 0;color:#666;">Name</td><td><strong>${esc(record.fullName)}</strong></td></tr>
          <tr><td style="padding:6px 0;color:#666;">Student ID</td><td>${esc(record.rollNumber)} · ${esc(record.department)} (Sem ${esc(record.semester)})</td></tr>
          <tr><td style="padding:6px 0;color:#666;">Email</td><td>${esc(record.email)}</td></tr>
          <tr><td style="padding:6px 0;color:#666;">WhatsApp</td><td>${esc(record.phone)}</td></tr>
          <tr><td style="padding:6px 0;color:#666;">Portfolio</td><td>${esc(record.portfolioUrl || "N/A")}</td></tr>
        </table>
        <div style="margin-top:16px;padding:12px;background:#f5f5f5;border-radius:8px;white-space:pre-wrap;">${esc(record.motivation)}</div>
      </div>`,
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
