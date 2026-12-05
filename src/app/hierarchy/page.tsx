import type { Metadata } from "next";
import { HierarchySection } from "@/components/hierarchy-section";
import { OchiNavbar } from "@/components/ochi/navbar";
import { OchiMarquee } from "@/components/ochi/marquee";
import { OchiReady } from "@/components/ochi/ready";
import { OchiFooter } from "@/components/ochi/footer";

export const metadata: Metadata = {
  title: "2026–27 Chapter Hierarchy | ACM Student Chapter — UET-NC",
  description:
    "Interactive 3D holographic credential showcase for all 24 elected officers across Executive, Tech Wing, and Non-Tech Wing of ACM UET New Campus for Term 2026–27.",
};

export default function HierarchyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#111111] text-[#F1F1F1]">
      <OchiNavbar />

      <main className="flex-1 pt-[72px]">
        <HierarchySection />
        <OchiMarquee title="24 officers · 3 wings" />
        <OchiReady
          phrases={["Ready", "to lead", "with us?"]}
          primaryCta={{ href: "/join", title: "join acm society", variant: "dark" }}
          secondaryCta={{ href: "/contact", title: "talk to the cabinet", variant: "outline-dark" }}
        />
      </main>

      <OchiFooter />
    </div>
  );
}
