import type { Metadata } from "next";
import { BrandHero, BrandManifesto, BrandReadyCta } from "@/components/brand/brand-hero";
import { LogoConstructionSection } from "@/components/brand/logo-construction-section";
import { BrandKitStudio } from "@/components/brand-kit-studio";
import { OchiNavbar } from "@/components/ochi/navbar";
import { OchiMarquee } from "@/components/ochi/marquee";
import { OchiFooter } from "@/components/ochi/footer";

export const metadata: Metadata = {
  title: "Official Visual Identity & Brand Kit | ACM Student Chapter — UET-NC",
  description:
    "Official 2026–27 brand guidelines for ACM Student Chapter — UET New Campus: geometric construction blueprint, interactive SVG mark studio, 10 downloadable logo files, color system, typography specimens, and usage standards.",
};

export default function LogoBrandKitPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#111111] text-[#F1F1F1]">
      <OchiNavbar />

      <main className="flex-1">
        <BrandHero />
        <OchiMarquee title="acm uet-nc brand system" />
        <BrandManifesto />
        <LogoConstructionSection />
        <BrandKitStudio />
        <BrandReadyCta />
      </main>

      <OchiFooter />
    </div>
  );
}
