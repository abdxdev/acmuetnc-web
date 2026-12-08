import type { Metadata } from "next";
import { Suspense } from "react";
import GamathonLayout from "@/app/gamathon/layout";
import {
  PassStatusClient,
  PassStatusFallback,
} from "@/components/gamathon/pass-status-client";
import { GAMATHON_ORIGIN } from "@/lib/domains";
import { getGamathonConfig } from "@/lib/gamathon-config";

export const metadata: Metadata = {
  title: "Check Pass Status & Photo Frame | ACM UET NC",
  description:
    "Check your event registration verification status by pass code, print your event-themed pass slip, and unlock your Verified Player Photo Frame.",
  alternates: {
    canonical: `${GAMATHON_ORIGIN}/status`,
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default async function StatusPage() {
  const { eventInfo } = await getGamathonConfig();
  return (
    <GamathonLayout params={Promise.resolve({})}>
      <Suspense fallback={<PassStatusFallback />}>
        <PassStatusClient eventInfo={eventInfo} />
      </Suspense>
    </GamathonLayout>
  );
}
