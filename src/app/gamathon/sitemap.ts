import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { GAMATHON_ORIGIN } from "@/lib/domains";
import {
  GAMATHON_CONFIG_TAG,
  getGamathonConfig,
} from "@/lib/gamathon-config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheTag(GAMATHON_CONFIG_TAG);
  cacheLife("minutes");

  const { tournaments } = await getGamathonConfig();
  const lastModified = new Date();

  const hubRoutes: MetadataRoute.Sitemap = [
    {
      url: `${GAMATHON_ORIGIN}/`,
      lastModified,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${GAMATHON_ORIGIN}/status`,
      lastModified,
      changeFrequency: "daily",
      priority: 0.7,
    },
  ];

  const tournamentRoutes: MetadataRoute.Sitemap = tournaments.map((game) => ({
    url: `${GAMATHON_ORIGIN}/${game.slug}`,
    lastModified,
    changeFrequency: "daily",
    priority: 0.9,
    images: game.image
      ? [
          game.image.startsWith("http")
            ? game.image
            : `${GAMATHON_ORIGIN}${game.image}`,
        ]
      : undefined,
  }));

  return [...hubRoutes, ...tournamentRoutes];
}
