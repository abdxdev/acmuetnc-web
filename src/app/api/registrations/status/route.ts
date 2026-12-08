import { NextResponse } from "next/server";
import { UPCOMING_CHAPTER_EVENTS } from "@/data/events";
import { getGamathonConfigUncached } from "@/lib/gamathon-config";
import { findRegistration } from "@/lib/registration-store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawCode = (searchParams.get("code") ?? "").trim().toUpperCase();

  if (!rawCode || rawCode.length < 4 || rawCode.length > 32) {
    return NextResponse.json(
      { error: "Please enter a valid pass code (for example, GM26-A1B2C3)." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const reg = await findRegistration(rawCode);
  if (!reg) {
    return NextResponse.json(
      {
        error: `No registration found for pass code "${rawCode}". Double-check the serial from your slip or email.`,
      },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { config } = await getGamathonConfigUncached();
  const allEvents = [...config.tournaments, ...UPCOMING_CHAPTER_EVENTS];
  const eventMeta = allEvents.find((ev) => ev.id === reg.eventId) ?? null;

  const isVerified =
    reg.paymentStatus === "PAYMENT_VERIFIED" ||
    reg.paymentStatus === "FREE_CONFIRMED";

  // Return only non-sensitive pass details on this public lookup endpoint.
  return NextResponse.json(
    {
      ok: true,
      registration: {
        passCode: reg.passCode,
        submittedAt: reg.submittedAt,
        eventId: reg.eventId,
        eventName: reg.eventName,
        category: reg.category,
        trackLabel: reg.trackLabel,
        feePkr: reg.feePkr,
        paymentStatus: reg.paymentStatus,
        isVerified,
        fullName: reg.fullName,
        university: reg.university,
        teamName: reg.teamName,
        gameTag: reg.gameTag,
        verifiedAt: reg.verifiedAt ?? null,
        adminNotes:
          reg.paymentStatus === "PAYMENT_REJECTED"
            ? reg.adminNotes ?? null
            : null,
        eventImage: eventMeta?.image ?? "/gamathon/hero-hardware.png",
        eventDateLabel: eventMeta?.dateLabel ?? config.eventInfo.dateLabel,
        eventVenue: eventMeta?.venue ?? config.eventInfo.venue,
        isTbd: Boolean(eventMeta?.feeIsTbd),
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
