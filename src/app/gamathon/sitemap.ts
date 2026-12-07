import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { GAMATHON_TOURNAMENTS } from "@/data/events";
import { GAMATHON_ORIGIN } from "@/lib/domains";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("max");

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

  const tournamentRoutes: MetadataRoute.Sitemap = GAMATHON_TOURNAMENTS.map(
    (game) => ({
      url: `${GAMATHON_ORIGIN}/${game.slug}`,
      lastModified,
      changeFrequency: "daily",
      priority: 0.9,
      images: game.image ? [`${GAMATHON_ORIGIN}${game.image}`] : undefined,
    })
  );

  return [...hubRoutes, ...tournamentRoutes];
}
