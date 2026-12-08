import type { Metadata } from "next";
import { GamathonHub } from "@/components/gamathon/gamathon-hub";
import { GAMATHON_ORIGIN } from "@/lib/domains";
import { getGamathonConfig } from "@/lib/gamathon-config";
import { buildGamathonEventJsonLd, serializeJsonLd } from "@/lib/seo";

const GAMATHON_TITLE = "Gamathon 4.0 Arena | ACM Student Chapter — UET NC";

export async function generateMetadata(): Promise<Metadata> {
  const { tournaments } = await getGamathonConfig();
  const names = tournaments.map((t) => t.shortName).filter(Boolean);
  const description =
    names.length > 0
      ? `Play & Win at Gamathon 4.0 hosted by ACM UET New Campus. Register for ${names.join(", ")}.`
      : "Play & Win at Gamathon 4.0 hosted by ACM UET New Campus. Browse tournament brackets and register online.";

  return {
    title: GAMATHON_TITLE,
    description,
    alternates: {
      canonical: `${GAMATHON_ORIGIN}/`,
    },
    openGraph: {
      title: GAMATHON_TITLE,
      description,
      url: `${GAMATHON_ORIGIN}/`,
    },
    twitter: {
      card: "summary_large_image",
      title: GAMATHON_TITLE,
      description,
    },
  };
}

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
