import type { Metadata } from "next";
import { GallerySection } from "@/components/gallery-section";
import { OchiNavbar } from "@/components/ochi/navbar";
import { OchiMarquee } from "@/components/ochi/marquee";
import { OchiReady } from "@/components/ochi/ready";
import { OchiFooter } from "@/components/ochi/footer";
import { EVENT_GALLERIES, TOTAL_GALLERY_PHOTOS } from "@/data/gallery";

import { MAIN_ORIGIN } from "@/lib/domains";

export const metadata: Metadata = {
  title: "Events Gallery | ACM Student Chapter — UET NC",
  description:
    "Curated campus archive from Gamathon arenas, 24-hour Hackathons, Octoberfest open-source sprints, and Tech Wing workshops at UET New Campus (KSK).",
  alternates: {
    canonical: `${MAIN_ORIGIN}/gallery`,
  },
  openGraph: {
    title: "Events Gallery | ACM UET NC",
    description:
      "Campus photography archive from Gamathon arenas, Hackathons, Octoberfest, and workshops at UET New Campus.",
    url: `${MAIN_ORIGIN}/gallery`,
  },
};

export default function GalleryPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#111111] text-[#F1F1F1]">
      <OchiNavbar />

      <main className="flex-1">
        <GallerySection />
        <OchiMarquee
          title={`${TOTAL_GALLERY_PHOTOS} photos · ${EVENT_GALLERIES.length} folders`}
        />
        <OchiReady
          phrases={["Ready", "to make", "memories?"]}
          primaryCta={{ href: "/events", title: "see upcoming events", variant: "dark" }}
          secondaryCta={{ href: "/join", title: "join the chapter", variant: "outline-dark" }}
        />
      </main>

      <OchiFooter />
    </div>
  );
}
