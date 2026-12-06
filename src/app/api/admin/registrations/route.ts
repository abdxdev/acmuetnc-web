import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { listAllRegistrations } from "@/lib/registration-store";

export async function GET(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const { registrations, storageBackend } = await listAllRegistrations();

    const stats = {
      total: registrations.length,
      pending: 0,
      verified: 0,
      freeConfirmed: 0,
      declined: 0,
      verifiedRevenuePkr: 0,
    };

    for (const r of registrations) {
      if (r.paymentStatus === "PROOF_SUBMITTED_PENDING_VERIFY") {
        stats.pending += 1;
      } else if (r.paymentStatus === "PAYMENT_VERIFIED") {
        stats.verified += 1;
        stats.verifiedRevenuePkr += r.feePkr;
      } else if (r.paymentStatus === "FREE_CONFIRMED") {
        stats.freeConfirmed += 1;
      } else if (r.paymentStatus === "PAYMENT_REJECTED") {
        stats.declined += 1;
      }
    }

    return NextResponse.json(
      {
        ok: true,
        adminEmail: auth.user.email,
        storageBackend,
        stats,
        registrations,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[admin] GET /api/admin/registrations error:", err);
    return NextResponse.json(
      { error: "Could not load registrations from the database." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
