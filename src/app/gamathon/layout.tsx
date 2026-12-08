import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Climate_Crisis, Montserrat, Pacifico } from "next/font/google";
import { AcmLogo } from "@/components/acm-logo";
import { OchiNavbar } from "@/components/ochi/navbar";
import { CHAPTER_CONTACT_EMAIL } from "@/data/contact";
import { SITE_DEVELOPER } from "@/data/credits";
import { hierarchyData } from "@/data/hierarchy";
import { GAMATHON_ORIGIN } from "@/lib/domains";
import { GAMATHON_KEYWORDS } from "@/lib/seo";

export const viewport: Viewport = {
  themeColor: "#24196b",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(GAMATHON_ORIGIN),
  keywords: GAMATHON_KEYWORDS,
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: "Gamathon 4.0 — ACM UET New Campus",
    url: `${GAMATHON_ORIGIN}/`,
  },
  twitter: {
    card: "summary_large_image",
  },
};

const climateCrisis = Climate_Crisis({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-climate-crisis",
  display: "swap",
});

const pacifico = Pacifico({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-gamathon-script",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-gamathon-sans",
  display: "swap",
});

export default function GamathonLayout({
  children,
}: LayoutProps<"/gamathon">) {
  return (
    <div
      className={`${climateCrisis.variable} ${pacifico.variable} ${montserrat.variable} gamathon-arena-scope gamathon-grid-bg min-h-screen flex flex-col relative`}
    >
      {/* Perspective Cosmic Grid Lines matching gamathon.psd */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="pointer-events-none fixed inset-0 h-full w-full opacity-20 z-0"
      >
        <g stroke="#ffffff" strokeWidth="1" fill="none">
          <line x1="0" y1="140" x2="1440" y2="80" />
          <line x1="0" y1="290" x2="1440" y2="230" />
          <line x1="0" y1="440" x2="1440" y2="390" />
          <line x1="0" y1="590" x2="1440" y2="550" />
          <line x1="0" y1="740" x2="1440" y2="710" />
          <line x1="180" y1="0" x2="120" y2="900" />
          <line x1="360" y1="0" x2="310" y2="900" />
          <line x1="540" y1="0" x2="500" y2="900" />
          <line x1="720" y1="0" x2="695" y2="900" />
          <line x1="900" y1="0" x2="890" y2="900" />
          <line x1="1080" y1="0" x2="1085" y2="900" />
          <line x1="1260" y1="0" x2="1285" y2="900" />
        </g>
      </svg>

      <OchiNavbar isGamathonSurface />

      <div className="relative z-10 flex-1 flex flex-col pt-[68px] lg:pt-[74px]">
        {children}
      </div>

      {/* Clean White PSD Bottom Strip */}
      <footer className="relative z-20 bg-[#E9E9EE] text-[#24196b] border-t border-white/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-semibold">
          <div className="flex items-center gap-3">
            <AcmLogo variant="color-dark-text" className="h-8 w-auto" />
            <span>
              More info at{" "}
              <a
                href={hierarchyData.meta.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#FF2E88] hover:underline"
              >
                @acmuetnewcampus
              </a>{" "}
              &middot;{" "}
              <a
                href={`mailto:${CHAPTER_CONTACT_EMAIL}`}
                className="hover:underline"
              >
                {CHAPTER_CONTACT_EMAIL}
              </a>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 uppercase tracking-wider">
            <a
              href="https://acmuetnc.tech/"
              className="hover:text-[#FF2E88] transition-colors"
            >
              &larr; ACM Chapter Home
            </a>
            <Link
              href="/events"
              className="hover:text-[#FF2E88] transition-colors"
            >
              Other Events
            </Link>
            <Link
              href="/contact"
              className="hover:text-[#FF2E88] transition-colors"
            >
              Contact
            </Link>
            <Link
              href="/admin/overview"
              className="hover:text-[#FF2E88] transition-colors"
            >
              Admin
            </Link>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 pb-5 pt-3 border-t border-[#24196b]/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[11px] font-medium text-[#24196b]/70">
          <p>
            Designed &amp; built by{" "}
            <a
              href={SITE_DEVELOPER.portfolio.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#24196b] hover:text-[#FF2E88] transition-colors"
            >
              {SITE_DEVELOPER.name}
            </a>
          </p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            <li className="whitespace-nowrap">
              <a href={SITE_DEVELOPER.portfolio.href} target="_blank" rel="noopener noreferrer" className="hover:text-[#FF2E88] transition-colors">{SITE_DEVELOPER.portfolio.label}</a>
            </li>
            <li className="whitespace-nowrap">
              <a href={SITE_DEVELOPER.github.href} target="_blank" rel="noopener noreferrer" className="hover:text-[#FF2E88] transition-colors">{SITE_DEVELOPER.github.label}</a>
            </li>
            <li className="whitespace-nowrap">
              <a href={SITE_DEVELOPER.linkedin.href} target="_blank" rel="noopener noreferrer" className="hover:text-[#FF2E88] transition-colors">{SITE_DEVELOPER.linkedin.label}</a>
            </li>
            <li className="whitespace-nowrap">
              <a href={`mailto:${SITE_DEVELOPER.email}`} className="hover:text-[#FF2E88] transition-colors">{SITE_DEVELOPER.email}</a>
            </li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
