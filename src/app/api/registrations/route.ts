import { NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { ALL_REGISTERABLE_EVENTS } from "@/data/events";
import {
  getSupabaseAdmin,
  PAYMENT_PROOFS_BUCKET,
} from "@/lib/supabase/admin";
import {
  getAdminInquiryEmail,
  getRegistrationNotificationRecipients,
  sendChapterEmail,
} from "@/lib/mailer";

const DATA_DIR = path.join(process.cwd(), ".data", "registrations");
const PROOFS_DIR = path.join(DATA_DIR, "proofs");
const INDEX_FILE = path.join(DATA_DIR, "records.json");

const ALLOWED_PROOF_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
]);
const MAX_PROOF_BYTES = 5 * 1024 * 1024; // 5 MB

export interface StoredRegistrationRecord {
  passCode: string;
  submittedAt: string;
  eventId: string;
  eventName: string;
  category: string;
  trackId: string | null;
  trackLabel: string | null;
  feePkr: number;
  paymentStatus: "FREE_CONFIRMED" | "PROOF_SUBMITTED_PENDING_VERIFY";
  fullName: string;
  email: string;
  phone: string;
  university: string;
  rollNumber: string;
  teamName: string | null;
  teammates: string[];
  gameTag: string | null;
  jazzCashTid: string | null;
  jazzCashSender: string | null;
  proofFilePath: string | null;
}

async function readLocalRecords(): Promise<StoredRegistrationRecord[]> {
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
    const { data, error } = await supabase
      .from("event_registrations")
      .select("event_id");

    if (error) {
      console.error("Supabase GET /api/registrations error:", error);
      return NextResponse.json(
        { error: "Could not load registration counts from Supabase." },
        { status: 500 }
      );
    }

    const countsByEvent: Record<string, number> = {};
    for (const row of data ?? []) {
      countsByEvent[row.event_id] = (countsByEvent[row.event_id] ?? 0) + 1;
    }

    return NextResponse.json({
      totalRegistrations: data?.length ?? 0,
      countsByEvent,
      storageBackend: "supabase",
    });
  }

  const records = await readLocalRecords();
  const countsByEvent: Record<string, number> = {};
  for (const record of records) {
    countsByEvent[record.eventId] = (countsByEvent[record.eventId] ?? 0) + 1;
  }

  return NextResponse.json({
    totalRegistrations: records.length,
    countsByEvent,
    storageBackend: "local",
  });
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const eventId = String(formData.get("eventId") ?? "").trim();
    const trackId = String(formData.get("trackId") ?? "").trim() || null;
    const fullName = String(formData.get("fullName") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const university = String(formData.get("university") ?? "").trim();
    const rollNumber = String(formData.get("rollNumber") ?? "").trim();
    const teamName = String(formData.get("teamName") ?? "").trim() || null;
    const gameTag = String(formData.get("gameTag") ?? "").trim() || null;
    const jazzCashTid = String(formData.get("jazzCashTid") ?? "").trim() || null;
    const jazzCashSender =
      String(formData.get("jazzCashSender") ?? "").trim() || null;
    const teammatesRaw = String(formData.get("teammates") ?? "").trim();
    const teammates = teammatesRaw
      ? teammatesRaw
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

    const event = ALL_REGISTERABLE_EVENTS.find((item) => item.id === eventId);
    if (!event) {
      return NextResponse.json(
        { error: "Selected event or tournament bracket was not found." },
        { status: 400 }
      );
    }

    if (!fullName || fullName.length < 2) {
      return NextResponse.json(
        { error: "Please enter the participant or team captain's full name." },
        { status: 400 }
      );
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address for your Event Pass." },
        { status: 400 }
      );
    }

    if (!phone || phone.replace(/\D/g, "").length < 10) {
      return NextResponse.json(
        {
          error:
            "Please provide a valid WhatsApp / mobile number (at least 10 digits).",
        },
        { status: 400 }
      );
    }

    if (!university || university.length < 2) {
      return NextResponse.json(
        { error: "Please specify your university or campus name." },
        { status: 400 }
      );
    }

    if (event.teamMode === "squad" && (!teamName || teamName.length < 2)) {
      return NextResponse.json(
        { error: `Please enter a squad or team name for ${event.shortName}.` },
        { status: 400 }
      );
    }

    const selectedTrack = event.tracks?.find((t) => t.id === trackId) ?? null;
    const effectiveFeePkr = selectedTrack ? selectedTrack.feePkr : event.feePkr;
    const requiresPayment = !event.feeIsTbd && effectiveFeePkr > 0;

    let proofBuffer: Buffer | null = null;
    let proofMimeType: string | null = null;
    let proofExt: string | null = null;

    if (requiresPayment) {
      if (!jazzCashTid || jazzCashTid.length < 5) {
        return NextResponse.json(
          {
            error:
              "Please enter your JazzCash Transaction ID (TID) from the payment receipt.",
          },
          { status: 400 }
        );
      }

      const proofEntry = formData.get("paymentProof");
      if (!(proofEntry instanceof File) || proofEntry.size === 0) {
        return NextResponse.json(
          {
            error:
              "Payment screenshot proof is required for paid registrations. Please upload your JazzCash receipt image.",
          },
          { status: 400 }
        );
      }

      if (!ALLOWED_PROOF_TYPES.has(proofEntry.type)) {
        return NextResponse.json(
          {
            error:
              "Unsupported proof format. Please upload a PNG, JPG, or WebP screenshot.",
          },
          { status: 400 }
        );
      }

      if (proofEntry.size > MAX_PROOF_BYTES) {
        return NextResponse.json(
          {
            error:
              "Screenshot exceeds 5 MB limit. Please upload a smaller image.",
          },
          { status: 400 }
        );
      }

      proofMimeType =
        proofEntry.type === "image/jpg" ? "image/jpeg" : proofEntry.type;
      proofExt =
        proofMimeType === "image/png"
          ? "png"
          : proofMimeType === "image/webp"
            ? "webp"
            : "jpg";
      proofBuffer = Buffer.from(await proofEntry.arrayBuffer());
    }

    const prefix = event.category === "gamathon" ? "GM26" : "ACM26";
    const passCode = `${prefix}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const submittedAt = new Date().toISOString();
    const paymentStatus: StoredRegistrationRecord["paymentStatus"] =
      requiresPayment ? "PROOF_SUBMITTED_PENDING_VERIFY" : "FREE_CONFIRMED";

    const esc = (s: string) =>
      s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const notifyChapterRegistration = async (hasProof: boolean) => {
      const feeLabel =
        effectiveFeePkr === 0 ? "Free / TBD" : `PKR ${effectiveFeePkr}`;
      const statusLabel =
        paymentStatus === "PROOF_SUBMITTED_PENDING_VERIFY"
          ? "Payment proof received — pending verification"
          : "Confirmed";
      const supportEmail = getAdminInquiryEmail();

      const adminSubject = `[ACM Registration ${passCode}] ${event.name} — ${fullName}`;
      const adminText = [
        `Pass Code: ${passCode}`,
        `Event: ${event.name}${selectedTrack ? ` (${selectedTrack.label})` : ""}`,
        `Fee: ${feeLabel}`,
        `Payment Status: ${paymentStatus}`,
        `Participant: ${fullName}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `University: ${university}${rollNumber ? ` · Roll No: ${rollNumber}` : ""}`,
        teamName ? `Team: ${teamName}` : null,
        teammates.length ? `Teammates: ${teammates.join(", ")}` : null,
        gameTag ? `Tag/Handle: ${gameTag}` : null,
        requiresPayment ? `Payment TID: ${jazzCashTid || "N/A"}` : null,
        requiresPayment && jazzCashSender
          ? `Payment Sender: ${jazzCashSender}`
          : null,
        `Payment Proof Uploaded: ${hasProof ? "Yes" : "No"}`,
      ]
        .filter(Boolean)
        .join("\n");
      const adminHtml = `<div style="font-family:sans-serif;max-width:600px;padding:16px;">
          <h2 style="margin:0 0 8px;">New Event Registration (${esc(passCode)})</h2>
          <p style="color:#555;margin:0 0 16px;"><strong>${esc(event.name)}</strong>${selectedTrack ? ` — ${esc(selectedTrack.label)}` : ""}</p>
          <table style="border-collapse:collapse;width:100%;font-size:14px;">
            <tr><td style="padding:6px 0;color:#666;">Participant</td><td><strong>${esc(fullName)}</strong></td></tr>
            <tr><td style="padding:6px 0;color:#666;">University</td><td>${esc(university)}${rollNumber ? ` · ${esc(rollNumber)}` : ""}</td></tr>
            <tr><td style="padding:6px 0;color:#666;">Email</td><td>${esc(email)}</td></tr>
            <tr><td style="padding:6px 0;color:#666;">Phone</td><td>${esc(phone)}</td></tr>
            ${teamName ? `<tr><td style="padding:6px 0;color:#666;">Team</td><td>${esc(teamName)}</td></tr>` : ""}
            ${teammates.length ? `<tr><td style="padding:6px 0;color:#666;">Teammates</td><td>${esc(teammates.join(", "))}</td></tr>` : ""}
            ${gameTag ? `<tr><td style="padding:6px 0;color:#666;">Tag / Handle</td><td>${esc(gameTag)}</td></tr>` : ""}
            <tr><td style="padding:6px 0;color:#666;">Fee</td><td><strong>${esc(feeLabel)}</strong> (${esc(paymentStatus)})</td></tr>
            ${requiresPayment ? `<tr><td style="padding:6px 0;color:#666;">Payment TID</td><td><strong>${esc(jazzCashTid || "N/A")}</strong>${jazzCashSender ? ` (${esc(jazzCashSender)})` : ""}</td></tr>` : ""}
            <tr><td style="padding:6px 0;color:#666;">Receipt Proof</td><td>${hasProof ? "Uploaded" : "Not required"}</td></tr>
          </table>
        </div>`;

      const chapterRecipients = getRegistrationNotificationRecipients();

      const [registrantResult, ...chapterResults] = await Promise.all([
        sendChapterEmail({
          to: email,
          replyTo: supportEmail,
          subject: `[ACM UET-NC ${passCode}] ${
            requiresPayment
              ? "Registration Received (Pending Verification)"
              : "Registration Confirmed"
          } — ${event.name}`,
          text: [
            `Hi ${fullName},`,
            "",
            `Your registration for ${event.name}${selectedTrack ? ` (${selectedTrack.label})` : ""} has been recorded by ACM Student Chapter — UET New Campus.`,
            "",
            `Pass Code: ${passCode}`,
            `Event: ${event.name}${selectedTrack ? ` (${selectedTrack.label})` : ""}`,
            `Status: ${statusLabel}`,
            `Fee: ${feeLabel}`,
            `University: ${university}${rollNumber ? ` · Roll No: ${rollNumber}` : ""}`,
            teamName ? `Team: ${teamName}` : null,
            teammates.length ? `Teammates: ${teammates.join(", ")}` : null,
            gameTag ? `Tag/Handle: ${gameTag}` : null,
            requiresPayment ? `Payment TID: ${jazzCashTid || "N/A"}` : null,
            "",
            requiresPayment
              ? "Our treasury desk will verify your payment proof shortly. Keep your Pass Code handy for check-in."
              : "Keep your Pass Code handy for event check-in.",
            `For registration inquiries, contact ${supportEmail}.`,
          ]
            .filter((line) => line !== null)
            .join("\n"),
          html: `<div style="font-family:sans-serif;max-width:600px;padding:16px;color:#111;">
            <h2 style="margin:0 0 8px;">ACM UET-NC Registration Pass (${esc(passCode)})</h2>
            <p style="color:#444;margin:0 0 16px;">Hi <strong>${esc(fullName)}</strong>, your registration for <strong>${esc(event.name)}</strong>${selectedTrack ? ` — ${esc(selectedTrack.label)}` : ""} has been received.</p>
            <table style="border-collapse:collapse;width:100%;font-size:14px;">
              <tr><td style="padding:6px 0;color:#666;">Pass Code</td><td><strong>${esc(passCode)}</strong></td></tr>
              <tr><td style="padding:6px 0;color:#666;">Status</td><td><strong>${esc(statusLabel)}</strong></td></tr>
              <tr><td style="padding:6px 0;color:#666;">Fee</td><td><strong>${esc(feeLabel)}</strong></td></tr>
              <tr><td style="padding:6px 0;color:#666;">University</td><td>${esc(university)}${rollNumber ? ` · ${esc(rollNumber)}` : ""}</td></tr>
              ${teamName ? `<tr><td style="padding:6px 0;color:#666;">Team</td><td>${esc(teamName)}</td></tr>` : ""}
              ${teammates.length ? `<tr><td style="padding:6px 0;color:#666;">Teammates</td><td>${esc(teammates.join(", "))}</td></tr>` : ""}
              ${gameTag ? `<tr><td style="padding:6px 0;color:#666;">Tag / Handle</td><td>${esc(gameTag)}</td></tr>` : ""}
              ${requiresPayment ? `<tr><td style="padding:6px 0;color:#666;">Payment TID</td><td><strong>${esc(jazzCashTid || "N/A")}</strong></td></tr>` : ""}
            </table>
            <p style="margin:16px 0 0;font-size:13px;color:#555;">${
              requiresPayment
                ? "Our treasury desk will verify your payment proof shortly. Keep your Pass Code ready for check-in."
                : "Keep your Pass Code ready for event check-in."
            } For registration inquiries, reach out to <a href="mailto:${esc(supportEmail)}">${esc(supportEmail)}</a>.</p>
          </div>`,
        }),
        ...chapterRecipients.map((recipient) =>
          sendChapterEmail({
            to: recipient,
            subject: adminSubject,
            replyTo: email,
            text: adminText,
            html: adminHtml,
          })
        ),
      ]);

      const allResults = [registrantResult, ...chapterResults];
      return {
        sent: allResults.every((r) => r.sent),
        configured: allResults.some((r) => r.configured),
        recipient: allResults
          .map((r) => r.recipient)
          .filter(Boolean)
          .join(", "),
        registrant: registrantResult,
        chapter: chapterResults,
      };
    };

    const supabase = getSupabaseAdmin();

    if (supabase) {
      let proofStoragePath: string | null = null;

      if (requiresPayment && proofBuffer && proofMimeType && proofExt) {
        proofStoragePath = `${event.id}/${passCode}.${proofExt}`;
        const { error: uploadError } = await supabase.storage
          .from(PAYMENT_PROOFS_BUCKET)
          .upload(proofStoragePath, proofBuffer, {
            contentType: proofMimeType,
            upsert: false,
          });

        if (uploadError) {
          console.error(
            "Supabase storage upload error (payment-proofs):",
            uploadError
          );
          return NextResponse.json(
            {
              error:
                "Could not upload your payment screenshot right now. Please try again.",
            },
            { status: 500 }
          );
        }
      }

      const { error: insertError } = await supabase
        .from("event_registrations")
        .insert({
          pass_code: passCode,
          submitted_at: submittedAt,
          event_id: event.id,
          event_name: event.name,
          category: event.category,
          track_id: selectedTrack?.id ?? null,
          track_label: selectedTrack?.label ?? null,
          fee_pkr: effectiveFeePkr,
          payment_status: paymentStatus,
          full_name: fullName,
          email,
          phone,
          university,
          roll_number: rollNumber,
          team_name: teamName,
          teammates,
          game_tag: gameTag,
          jazzcash_tid: requiresPayment ? jazzCashTid : null,
          jazzcash_sender: requiresPayment ? jazzCashSender : null,
          proof_storage_bucket: proofStoragePath ? PAYMENT_PROOFS_BUCKET : null,
          proof_storage_path: proofStoragePath,
        });

      if (insertError) {
        console.error("Supabase insert event_registrations error:", insertError);
        if (proofStoragePath) {
          await supabase.storage
            .from(PAYMENT_PROOFS_BUCKET)
            .remove([proofStoragePath]);
        }
        return NextResponse.json(
          {
            error:
              "Could not record your registration in the database. Please try again.",
          },
          { status: 500 }
        );
      }

      const emailDelivery = await notifyChapterRegistration(
        Boolean(proofStoragePath)
      );

      return NextResponse.json(
        {
          ok: true,
          storageBackend: "supabase",
          emailDelivery,
          pass: {
            passCode,
            submittedAt,
            eventId: event.id,
            eventName: event.name,
            trackLabel: selectedTrack?.label ?? null,
            feePkr: effectiveFeePkr,
            paymentStatus,
            fullName,
            university,
            teamName,
            gameTag,
            jazzCashTid: requiresPayment ? jazzCashTid : null,
            hasProofUpload: Boolean(proofStoragePath),
          },
        },
        { status: 201 }
      );
    }

    // Local filesystem fallback when Supabase env vars are not yet configured
    let savedProofRelative: string | null = null;
    if (requiresPayment && proofBuffer && proofExt) {
      await mkdir(PROOFS_DIR, { recursive: true });
      const fileSlug = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${proofExt}`;
      await writeFile(path.join(PROOFS_DIR, fileSlug), proofBuffer);
      savedProofRelative = `.data/registrations/proofs/${fileSlug}`;
    }

    const record: StoredRegistrationRecord = {
      passCode,
      submittedAt,
      eventId: event.id,
      eventName: event.name,
      category: event.category,
      trackId: selectedTrack?.id ?? null,
      trackLabel: selectedTrack?.label ?? null,
      feePkr: effectiveFeePkr,
      paymentStatus,
      fullName,
      email,
      phone,
      university,
      rollNumber,
      teamName,
      teammates,
      gameTag,
      jazzCashTid: requiresPayment ? jazzCashTid : null,
      jazzCashSender: requiresPayment ? jazzCashSender : null,
      proofFilePath: savedProofRelative,
    };

    await mkdir(DATA_DIR, { recursive: true });
    const existing = await readLocalRecords();
    existing.unshift(record);
    await writeFile(INDEX_FILE, JSON.stringify(existing, null, 2), "utf8");

    const emailDelivery = await notifyChapterRegistration(
      Boolean(record.proofFilePath)
    );

    return NextResponse.json(
      {
        ok: true,
        storageBackend: "local",
        emailDelivery,
        pass: {
          passCode: record.passCode,
          submittedAt: record.submittedAt,
          eventId: record.eventId,
          eventName: record.eventName,
          trackLabel: record.trackLabel,
          feePkr: record.feePkr,
          paymentStatus: record.paymentStatus,
          fullName: record.fullName,
          university: record.university,
          teamName: record.teamName,
          gameTag: record.gameTag,
          jazzCashTid: record.jazzCashTid,
          hasProofUpload: Boolean(record.proofFilePath),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      {
        error:
          "Could not save your registration right now. Please check your connection and try again.",
      },
      { status: 500 }
    );
  }
}
