import type { Metadata } from "next";
import { GamathonHub } from "@/components/gamathon/gamathon-hub";

export const metadata: Metadata = {
  title: "Gamathon 4.0 Arena | ACM Student Chapter — UET-NC",
  description:
    "Play & Win at Gamathon 4.0 hosted by ACM UET New Campus. Register for PUBG (Squad), Tekken 7, FIFA, BLUR, Table Tennis, Chess, Ludo, Scavenger Hunt, Human Ludo, and Dart.",
};

export default function GamathonHubPage() {
  return (
    <main className="flex-1 flex flex-col">
      <GamathonHub />
    </main>
  );
}
