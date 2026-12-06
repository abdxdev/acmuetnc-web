import type { Metadata } from "next";
import { Suspense } from "react";
import {
  PassStatusClient,
  PassStatusFallback,
} from "@/components/gamathon/pass-status-client";

export const metadata: Metadata = {
  title: "Check Pass Status & Photo Frame | Gamathon 4.0 — ACM UET NC",
  description:
    "Check your Gamathon 4.0 registration verification status by pass code, print your event-themed pass slip, and unlock the Verified Player Photo Frame — most-liked post gets free games all day.",
};

export default function GamathonStatusPage() {
  return (
    <Suspense fallback={<PassStatusFallback />}>
      <PassStatusClient />
    </Suspense>
  );
}
