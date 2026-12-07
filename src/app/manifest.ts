import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ACM Student Chapter — UET New Campus",
    short_name: "ACM UET NC",
    description:
      "Official platform of ACM Student Chapter at UET Lahore — New Campus (KSK). Register for Gamathon 4.0, explore events, meet the 2026–27 cabinet, and join the chapter.",
    start_url: "/",
    display: "standalone",
    background_color: "#111111",
    theme_color: "#1B0E2A",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
