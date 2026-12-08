import type { Metadata } from "next";
import { GamathonHub } from "@/components/gamathon/gamathon-hub";
import { GAMATHON_ORIGIN } from "@/lib/domains";
import { getGamathonConfig } from "@/lib/gamathon-config";
import { buildGamathonEventJsonLd, serializeJsonLd } from "@/lib/seo";

const GAMATHON_TITLE = "Gamathon 4.0 Arena | ACM Student Chapter — UET-NC";
const GAMATHON_DESCRIPTION =
  "Play & Win at Gamathon 4.0 hosted by ACM UET New Campus. Register for PUBG Mobile, Tekken 7, FIFA, BLUR, Table Tennis, Chess, Ludo, Scavenger Hunt, Human Ludo, and Dart.";

export const metadata: Metadata = {
  title: GAMATHON_TITLE,
  description: GAMATHON_DESCRIPTION,
  alternates: {
    canonical: `${GAMATHON_ORIGIN}/`,
  },
  openGraph: {
    title: GAMATHON_TITLE,
    description: GAMATHON_DESCRIPTION,
    url: `${GAMATHON_ORIGIN}/`,
  },
  twitter: {
    card: "summary_large_image",
    title: GAMATHON_TITLE,
    description: GAMATHON_DESCRIPTION,
  },
};

export default async function GamathonHubPage() {
  const config = await getGamathonConfig();

  return (
    <main className="flex-1 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildGamathonEventJsonLd(config)),
        }}
      />
      <GamathonHub
        eventInfo={config.eventInfo}
        tournaments={config.tournaments}
      />
    </main>
  );
}
