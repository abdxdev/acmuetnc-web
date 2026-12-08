import type { Metadata } from "next";
import { Suspense } from "react";
import {
  PassStatusClient,
  PassStatusFallback,
} from "@/components/gamathon/pass-status-client";
import { GAMATHON_ORIGIN } from "@/lib/domains";
import { getGamathonConfig } from "@/lib/gamathon-config";

const STATUS_TITLE =
  "Check Pass Status & Photo Frame | Gamathon 4.0 — ACM UET NC";
const STATUS_DESCRIPTION =
  "Check your Gamathon 4.0 registration verification status by pass code, print your event-themed pass slip, and unlock the Verified Player Photo Frame — most-liked post gets free games all day.";

export const metadata: Metadata = {
  title: STATUS_TITLE,
  description: STATUS_DESCRIPTION,
  alternates: {
    canonical: `${GAMATHON_ORIGIN}/status`,
  },
  openGraph: {
    title: STATUS_TITLE,
    description: STATUS_DESCRIPTION,
    url: `${GAMATHON_ORIGIN}/status`,
  },
  twitter: {
    card: "summary_large_image",
    title: STATUS_TITLE,
    description: STATUS_DESCRIPTION,
  },
};

export default async function GamathonStatusPage() {
  const { eventInfo } = await getGamathonConfig();
  return (
    <Suspense fallback={<PassStatusFallback />}>
      <PassStatusClient eventInfo={eventInfo} />
    </Suspense>
  );
}
