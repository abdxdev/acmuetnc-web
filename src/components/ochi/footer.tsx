"use client";

import Link from "next/link";
import { AcmLogo } from "@/components/acm-logo";
import { CHAPTER_CONTACT_EMAIL } from "@/data/contact";
import { SITE_DEVELOPER, SITE_REPO } from "@/data/credits";
import { hierarchyData } from "@/data/hierarchy";
import { LinkHover, TextMask } from "./animations";

const GET_INVOLVED_LINKS = [
  {
    title: "Instagram (@acmuetnewcampus)",
    href: hierarchyData.meta.instagram,
    external: true,
  },
  { title: "Join ACM Society", href: "/join", external: false },
  { title: "Register for events", href: "/events", external: false },
  { title: "Ask the chapter", href: "/contact", external: false },
];

const EXPLORE_LINKS = [
  { title: "Home", href: "/" },
  { title: "Events & Forms", href: "/events" },
  { title: "Gamathon 4.0", href: "/gamathon" },
  { title: "Hierarchy 26–27", href: "/hierarchy" },
  { title: "Gallery", href: "/gallery" },
  { title: "Logo Kit", href: "/logo" },
  { title: "Join Society", href: "/join" },
  { title: "Contact", href: "/contact" },
  { title: "Admin", href: "/admin/overview" },
];

const CREDIT_LINKS = [
  { title: SITE_DEVELOPER.portfolio.label, href: SITE_DEVELOPER.portfolio.href },
  { title: SITE_DEVELOPER.github.label, href: SITE_DEVELOPER.github.href },
  { title: SITE_DEVELOPER.linkedin.label, href: SITE_DEVELOPER.linkedin.href },
  { title: SITE_DEVELOPER.email, href: `mailto:${SITE_DEVELOPER.email}` },
];

const LABEL = "ochi-paragraph font-medium font-neue text-[#A3A3A3] pb-3";

export function OchiFooter() {
  const leftPhrase = ["Computing"];
  const rightPhrase = ["together."];

  return (
    <footer className="w-full min-h-[75vh] ochi-px z-40 relative pt-14 md:pt-20 pb-8 bg-[#111111] text-[#F1F1F1] border-t border-white/15 flex flex-col justify-between rounded-t-[20px] -mt-5">
      <div className="w-full flex flex-col lg:flex-row justify-between gap-10">
        <div className="lg:w-1/2 flex flex-col justify-between gap-10">
          <h2 className="ochi-heading font-founders text-[#F1F1F1] uppercase">
            <TextMask phrases={leftPhrase} />
          </h2>
          <p className="ochi-paragraph font-neue text-[#A3A3A3] max-w-md">
            ACM Student Chapter at UET Lahore — New Campus. Workshops,
            hackathons and the Gamathon arena, run by students for students.
          </p>
        </div>

        <div className="lg:w-1/2 flex flex-col justify-between">
          <h2 className="ochi-heading font-founders text-[#F1F1F1] uppercase">
            <TextMask phrases={rightPhrase} />
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-10">
            <div>
              <p className={LABEL}>Get involved</p>
              <div className="flex flex-col gap-1.5">
                {GET_INVOLVED_LINKS.map((item) => (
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
              <p className={LABEL}>Explore</p>
              <div className="flex flex-col gap-1.5">
                {EXPLORE_LINKS.map((item) => (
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
            <p className={`${LABEL} !pb-1`}>Write to us</p>
            <a
              href={`mailto:${CHAPTER_CONTACT_EMAIL}`}
              className="link-flash font-neue ochi-paragraph font-medium text-[#FF6B1A] w-fit"
            >
              {CHAPTER_CONTACT_EMAIL}
            </a>
            <p className="whitespace-nowrap text-[11px] min-[380px]:text-xs sm:text-sm font-neue text-[#A3A3A3]">
              UET Lahore — New Campus (KSK), Sheikhupura, Punjab
            </p>
          </div>
        </div>
      </div>

      <div className="w-full pt-12 mt-10 border-t border-white/10 flex flex-col gap-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
          <Link href="/" className="inline-flex items-center">
            <AcmLogo variant="color-light-text" className="h-12 w-auto" />
          </Link>
          <p className="text-sm text-[#A3A3A3]">
            &copy; 2026–27 ACM Student Chapter — UET New Campus.
          </p>
        </div>

        <div className="pt-6 border-t border-white/10 flex flex-col gap-3 text-sm text-[#A3A3A3]">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <p>
              Designed &amp; built by{" "}
              <a
                href={SITE_DEVELOPER.portfolio.href}
                target="_blank"
                rel="noopener noreferrer"
                className="link-flash text-[#F1F1F1]"
              >
                {SITE_DEVELOPER.name}
              </a>
            </p>
            <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
              {CREDIT_LINKS.map((item) => (
                <li key={item.href} className="whitespace-nowrap">
                  <LinkHover
                    title={item.title}
                    href={item.href}
                    external={!item.href.startsWith("mailto:")}
                    className="text-sm text-[#A3A3A3] hover:text-[#F1F1F1]"
                  />
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <p>
              Want to contribute to this website? You&apos;re welcome — open a PR
              and show your skills on GitHub.
            </p>
            <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
              <li className="whitespace-nowrap">
                <LinkHover
                  title={SITE_REPO.label}
                  href={SITE_REPO.href}
                  external
                  className="text-sm text-[#A3A3A3] hover:text-[#F1F1F1]"
                />
              </li>
              <li className="whitespace-nowrap">
                <LinkHover
                  title={SITE_REPO.issues.label}
                  href={SITE_REPO.issues.href}
                  external
                  className="text-sm text-[#A3A3A3] hover:text-[#F1F1F1]"
                />
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
