"use client";

import Link from "next/link";
import { AcmLogo } from "@/components/acm-logo";
import { CHAPTER_CONTACT_EMAIL } from "@/data/contact";
import { hierarchyData } from "@/data/hierarchy";
import { LinkHover, TextMask } from "./animations";

const SOCIAL_LINKS = [
  {
    title: "Instagram (@acmuetnewcampus)",
    href: hierarchyData.meta.instagram,
    external: true,
  },
  { title: "Join ACM Society", href: "/join", external: false },
  { title: "Official Hierarchy", href: "/hierarchy", external: false },
  { title: "Gamathon 4.0 Arena", href: "/gamathon", external: false },
];

const MENU_LINKS = [
  { title: "Home", href: "/" },
  { title: "Events & Forms", href: "/events" },
  { title: "Gamathon 4.0", href: "/gamathon" },
  { title: "Hierarchy 26–27", href: "/hierarchy" },
  { title: "Gallery", href: "/gallery" },
  { title: "Logo Kit", href: "/logo" },
  { title: "Join Society", href: "/join" },
  { title: "Contact", href: "/contact" },
];

export function OchiFooter() {
  const leftPhrase = ["Eye-", "opening"];
  const rightPhrase = ["Computing"];

  return (
    <footer className="w-full min-h-[75vh] ochi-px z-30 relative pt-14 md:pt-20 pb-8 bg-[#111111] text-[#F1F1F1] border-t border-white/15 flex flex-col justify-between rounded-t-[20px] -mt-5">
      <div className="w-full flex flex-col lg:flex-row justify-between gap-10">
        <div className="lg:w-1/2 flex flex-col justify-between">
          <h2 className="ochi-heading font-founders text-[#F1F1F1] uppercase">
            <TextMask phrases={leftPhrase} />
          </h2>
        </div>

        <div className="lg:w-1/2 flex flex-col justify-between">
          <h2 className="ochi-heading font-founders text-[#F1F1F1] uppercase">
            <TextMask phrases={rightPhrase} />
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-10">
            <div>
              <p className="ochi-paragraph font-medium font-neue text-[#A3A3A3] pb-3">
                S:
              </p>
              <div className="flex flex-col gap-1.5">
                {SOCIAL_LINKS.map((item) => (
                  <LinkHover
                    key={item.title}
                    title={item.title}
                    href={item.href}
                    external={item.external}
                    className="ochi-paragraph font-normal text-[#F1F1F1]"
                  />
                ))}
              </div>
            </div>

            <div>
              <p className="ochi-paragraph font-medium font-neue text-[#A3A3A3] pb-3">
                M:
              </p>
              <div className="flex flex-col gap-1.5">
                {MENU_LINKS.map((item) => (
                  <LinkHover
                    key={item.href}
                    title={item.title}
                    href={item.href}
                    className="ochi-paragraph font-normal text-[#F1F1F1]"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="pt-10 flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="ochi-paragraph font-medium font-neue text-[#A3A3A3]">
                E:
              </span>
              <a
                href={`mailto:${CHAPTER_CONTACT_EMAIL}`}
                className="link-flash font-neue ochi-paragraph font-medium text-[#FF6B1A]"
              >
                {CHAPTER_CONTACT_EMAIL}
              </a>
            </div>
            <p className="text-sm font-neue text-[#A3A3A3]">
              UET Lahore — New Campus (KSK), Sheikhupura, Punjab
            </p>
          </div>
        </div>
      </div>

      <div className="w-full pt-12 mt-10 border-t border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
        <div className="sm:w-1/2">
          <Link href="/" className="inline-flex items-center">
            <AcmLogo variant="color-light-text" className="h-12 w-auto" />
          </Link>
        </div>

        <div className="sm:w-1/2 flex flex-wrap gap-4 justify-between items-center text-sm text-[#A3A3A3]">
          <p>&copy; ACM Student Chapter — UET New Campus 2026–27.</p>
          <div className="flex items-center gap-6">
            <LinkHover
              title="Join Society"
              href="/join"
              className="text-sm text-[#A3A3A3] hover:text-[#F1F1F1]"
            />
            <LinkHover
              title="Brand Kit"
              href="/logo"
              className="text-sm text-[#A3A3A3] hover:text-[#F1F1F1]"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
