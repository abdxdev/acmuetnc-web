import type { Metadata } from "next";
import { OchiNavbar } from "@/components/ochi/navbar";
import { OchiMarquee } from "@/components/ochi/marquee";
import { OchiJoinForm } from "@/components/ochi/join-form";
import { OchiFooter } from "@/components/ochi/footer";

export const metadata: Metadata = {
  title: "Join ACM Society | ACM Student Chapter — UET-NC",
  description:
    "Apply to join ACM Student Chapter — UET New Campus (Term 2026–27) across Tech Wing, Non-Tech Wing, Creative Media, or PR & Sponsorship.",
};

export default function JoinSocietyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#111111] text-[#F1F1F1]">
      <OchiNavbar />

      <main className="flex-1 pt-24">
        <div className="ochi-px pt-8 pb-10">
          <h1 className="ochi-heading text-[#F1F1F1]">
            join acm society <br /> uet new campus
          </h1>
          <p className="mt-5 max-w-2xl ochi-paragraph text-[#A3A3A3] leading-relaxed">
            Become part of the 2026–27 organizing community. Help run
            hackathons, robotics workshops, Gamathon 4.0 arenas, and creative
            media across KSK.
          </p>
        </div>

        <OchiMarquee title="term 2026–27 recruitment" />

        <section className="ochi-px py-14 md:py-20">
          <OchiJoinForm />
        </section>
      </main>

      <OchiFooter />
    </div>
  );
}
