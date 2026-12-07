import type { MetadataRoute } from "next";
import { GAMATHON_ORIGIN, MAIN_ORIGIN } from "@/lib/domains";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/"],
      },
    ],
    sitemap: [
      `${MAIN_ORIGIN}/sitemap.xml`,
      `${GAMATHON_ORIGIN}/gamathon/sitemap.xml`,
    ],
    host: MAIN_ORIGIN,
  };
}
