"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Gamepad2, Menu, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import { AcmLogo } from "@/components/acm-logo";
import { GamathonCountdown } from "@/components/gamathon/gamathon-countdown";
import type { GamathonEventInfo } from "@/data/events";
import { emptyGamathonEventInfo } from "@/lib/gamathon-config-types";
import { TextHover } from "./animations";
import { hierarchyData } from "@/data/hierarchy";
import {
  GAMATHON_ORIGIN,
  MAIN_ORIGIN,
  isGamathonHost,
  isMainProductionHost,
} from "@/lib/domains";

const NAV_LINKS = [
  { id: 1, title: "Gamathon 4.0", href: "/gamathon", isGamathon: true },
  { id: 2, title: "Home", href: "/" },
  { id: 3, title: "Events", href: "/events" },
  { id: 4, title: "Hierarchy", href: "/hierarchy" },
  { id: 5, title: "Gallery", href: "/gallery" },
  { id: 6, title: "Logo", href: "/logo" },
  { id: 7, title: "Join Us", href: "/join" },
  { id: 8, title: "Contact us", href: "/contact", isRightAligned: true },
];

const MOBILE_LINKS = [
  { title: "Gamathon 4.0", href: "/gamathon", isGamathon: true },
  { title: "Home", href: "/" },
  { title: "Events", href: "/events" },
  { title: "Hierarchy", href: "/hierarchy" },
  { title: "Gallery", href: "/gallery" },
  { title: "Logo", href: "/logo" },
  { title: "Join Society", href: "/join" },
  { title: "Contact us", href: "/contact" },
];

const navVariants = {
  visible: {
    y: 0,
    transition: { ease: [0.76, 0, 0.24, 1] as const, duration: 0.6 },
  },
  hidden: {
    y: "-100%",
    transition: { ease: [0.76, 0, 0.24, 1] as const, duration: 0.6 },
  },
};

export function OchiNavbarClient({
  isGamathonSurface = false,
  eventInfo = emptyGamathonEventInfo(),
}: {
  isGamathonSurface?: boolean;
  eventInfo?: GamathonEventInfo;
} = {}) {
  const pathname = usePathname();
  const [host, setHost] = useState("");
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollY } = useScroll();

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setHost(window.location.host);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const onGamathonSubdomain = isGamathonHost(host);
  const onMainProduction = isMainProductionHost(host);
  const isGamathonRoute =
    isGamathonSurface || onGamathonSubdomain || pathname.startsWith("/gamathon");

  const mainOrigin =
    onGamathonSubdomain && host.toLowerCase().startsWith("gamathon.localhost")
      ? `http://localhost${host.includes(":") ? `:${host.split(":")[1]}` : ""}`
      : MAIN_ORIGIN;

  const resolveNavHref = (href: string, isGamathon?: boolean): string => {
    if (isGamathon) {
      if (onGamathonSubdomain) return "/";
      if (onMainProduction) return `${GAMATHON_ORIGIN}/`;
      return href;
    }
    if (onGamathonSubdomain) {
      return `${mainOrigin}${href}`;
    }
    return href;
  };

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    if (latest > 90 && latest > previous) {
      setHidden(true);
    } else {
      setHidden(false);
    }
  });

  const gamathonTitle = [
    "Gamathon 4.0",
    eventInfo.dateLabel,
    eventInfo.shortVenue || eventInfo.venue,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <motion.nav
        aria-label="Primary navigation"
        variants={navVariants}
        animate={hidden ? "hidden" : "visible"}
        className="hidden lg:flex w-full h-[74px] ochi-px fixed top-0 left-0 z-50 bg-[#111111]/55 backdrop-blur-[7px] items-center justify-between transition-colors duration-300"
      >
        <div className="shrink-0 lg:w-[22%] xl:w-[28%]">
          <Link
            href={resolveNavHref("/")}
            className="inline-flex items-center"
          >
            <AcmLogo variant="mono-white" className="h-10 w-auto" />
          </Link>
        </div>

        <div className="flex-1 flex items-center gap-x-4 xl:gap-x-6">
          {NAV_LINKS.map((item) => {
            const active = item.isGamathon
              ? isGamathonRoute
              : !isGamathonRoute &&
                (item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href));

            const targetHref = resolveNavHref(item.href, item.isGamathon);

            if (item.isGamathon) {
              return (
                <Link
                  key={item.id}
                  href={targetHref}
                  title={gamathonTitle}
                  className="group relative inline-flex shrink-0 rounded-full bg-gradient-to-r from-[#FFC2A9] via-[#FF2E88] to-[#7938B9] p-[1.5px] shadow-[0_4px_14px_rgba(255,46,136,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(255,46,136,0.45)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#FFC2A9]"
                >
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs xl:text-sm font-bold italic tracking-tight text-white transition-colors duration-300 whitespace-nowrap ${
                      active
                        ? "bg-gradient-to-r from-[#FF2E88] via-[#7938B9] to-[#4633B0]"
                        : "bg-gradient-to-r from-[#24196B] via-[#34238F] to-[#24196B] group-hover:from-[#31218A] group-hover:via-[#4633B0] group-hover:to-[#2B1D7B]"
                    }`}
                  >
                    <Gamepad2
                      className="h-3.5 w-3.5 text-[#FFC2A9] transition-transform duration-300 group-hover:rotate-[-10deg]"
                      aria-hidden="true"
                    />
                    <span>Gamathon</span>
                    <span className="rounded-full bg-[#FF2E88] px-1.5 py-0.5 font-mono not-italic text-[10px] leading-none font-semibold text-white tabular-data">
                      4.0
                    </span>
                    <GamathonCountdown variant="pill" eventInfo={eventInfo} />
                  </span>
                </Link>
              );
            }

            return (
              <Link
                key={item.id}
                href={targetHref}
                aria-current={active ? "page" : undefined}
                className={`w-fit ochi-small font-medium font-neue capitalize flex flex-col ochi-hover transition-colors whitespace-nowrap ${
                  active
                    ? "text-[#F1F1F1]"
                    : "text-[#F1F1F1]/75 hover:text-[#F1F1F1]"
                } ${item.isRightAligned ? "ml-auto" : ""}`}
              >
                <TextHover title1={item.title} title2={item.title} />
              </Link>
            );
          })}
        </div>
      </motion.nav>

      {/* Mobile Header */}
      <div className="flex lg:hidden w-full h-[68px] ochi-px fixed top-0 left-0 z-50 bg-[#111111]/70 backdrop-blur-[7px] items-center justify-between gap-3 transition-colors duration-300">
        <Link
          href={resolveNavHref("/")}
          className="inline-flex items-center shrink-0"
        >
          <AcmLogo variant="mono-white" className="h-9 w-auto" />
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            href={resolveNavHref("/gamathon", true)}
            className="inline-flex shrink-0 rounded-full bg-gradient-to-r from-[#FFC2A9] via-[#FF2E88] to-[#7938B9] p-[1.5px] shadow-[0_4px_12px_rgba(255,46,136,0.28)]"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#24196B] via-[#34238F] to-[#24196B] px-3 py-1.5 text-xs font-bold italic tracking-tight text-white whitespace-nowrap">
              <Gamepad2
                className="h-3.5 w-3.5 text-[#FFC2A9]"
                aria-hidden="true"
              />
              <span>Gamathon</span>
              <span className="rounded-full bg-[#FF2E88] px-1.5 py-0.5 font-mono not-italic text-[10px] leading-none font-semibold text-white tabular-data">
                4.0
              </span>
            </span>
          </Link>

          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-[#F1F1F1]"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Full-Screen Sliding Mobile Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.75, ease: [0.3, 0.86, 0.36, 0.95] }}
            className="fixed inset-0 z-50 w-full min-h-screen flex flex-col justify-between bg-[#111111] text-[#F1F1F1]"
          >
            <div className="w-full h-[68px] flex justify-between items-center border-b border-white/20 ochi-px">
              <Link
                href={resolveNavHref("/")}
                onClick={() => setMobileOpen(false)}
              >
                <AcmLogo variant="mono-white" className="h-9 w-auto" />
              </Link>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-[#F1F1F1]"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label="Mobile navigation"
              className="flex-1 flex flex-col justify-center gap-1.5 ochi-px py-6"
            >
              {MOBILE_LINKS.map((item) => {
                const active = item.isGamathon
                  ? isGamathonRoute
                  : !isGamathonRoute &&
                    (item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href));

                const targetHref = resolveNavHref(item.href, item.isGamathon);

                if (item.isGamathon) {
                  return (
                    <Link
                      key={item.href}
                      href={targetHref}
                      onClick={() => setMobileOpen(false)}
                      className="my-2 inline-flex w-fit rounded-2xl bg-gradient-to-r from-[#FFC2A9] via-[#FF2E88] to-[#7938B9] p-[2px] shadow-[0_6px_20px_rgba(255,46,136,0.3)]"
                    >
                      <span className="inline-flex items-center gap-3 rounded-[14px] bg-gradient-to-r from-[#24196B] via-[#34238F] to-[#24196B] px-5 py-2.5">
                        <Gamepad2
                          className="h-7 w-7 sm:h-9 sm:w-9 text-[#FFC2A9] shrink-0"
                          aria-hidden="true"
                        />
                        <span className="font-founders uppercase font-bold tracking-[-0.02em] text-[38px] leading-[36px] sm:text-[54px] sm:leading-[50px] text-white">
                          {item.title}
                        </span>
                      </span>
                    </Link>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={targetHref}
                    onClick={() => setMobileOpen(false)}
                    className={`font-founders uppercase font-bold tracking-[-0.02em] text-[46px] leading-[40px] sm:text-[64px] sm:leading-[56px] transition-colors ${
                      active
                        ? "text-[#F1F1F1]"
                        : "text-[#F1F1F1]/65 hover:text-[#F1F1F1]"
                    }`}
                  >
                    {item.title}
                  </Link>
                );
              })}
            </nav>

            <div className="ochi-px py-6 border-t border-white/15 flex items-center justify-between text-xs text-[#A3A3A3]">
              <span>UET Lahore — New Campus (KSK)</span>
              <a
                href={hierarchyData.meta.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F1F1F1] hover:underline"
              >
                @acmuetnewcampus
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
