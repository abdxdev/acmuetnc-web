import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { MAIN_ORIGIN } from "@/lib/domains";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("max");

  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: MAIN_ORIGIN,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${MAIN_ORIGIN}/events`,
      lastModified,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${MAIN_ORIGIN}/hierarchy`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${MAIN_ORIGIN}/gallery`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${MAIN_ORIGIN}/join`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${MAIN_ORIGIN}/contact`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${MAIN_ORIGIN}/logo`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.65,
    },
  ];

  return staticRoutes;
}
