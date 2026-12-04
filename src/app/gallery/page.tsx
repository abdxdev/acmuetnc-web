import type { Metadata } from "next";
import { GallerySection } from "@/components/gallery-section";
import { OchiNavbar } from "@/components/ochi/navbar";
import { OchiReady } from "@/components/ochi/ready";
import { OchiFooter } from "@/components/ochi/footer";

export const metadata: Metadata = {
  title: "Events Gallery | ACM Student Chapter — UET-NC",
  description:
    "Curated campus archive from Gamathon arenas, 24-hour Hackathons, Octoberfest open-source sprints, and Tech Wing workshops at UET New Campus.",
};

export default function GalleryPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#111111] text-[#F1F1F1]">
      <OchiNavbar />

      <main className="flex-1 pt-24">
        <GallerySection />
        <OchiReady />
      </main>

      <OchiFooter />
    </div>
  );
}
