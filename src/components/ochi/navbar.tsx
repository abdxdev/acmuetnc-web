"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Gamepad2, Menu, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import { AcmLogo } from "@/components/acm-logo";
import { GamathonCountdown } from "@/components/gamathon/gamathon-countdown";
import { TextHover } from "./animations";
import { hierarchyData } from "@/data/hierarchy";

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

export function OchiNavbar() {
  const pathname = usePathname();
  const isGamathonRoute = pathname.startsWith("/gamathon");
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    if (latest > 90 && latest > previous) {
      setHidden(true);
    } else {
      setHidden(false);
    }
  });

  return (
    <>
      <motion.nav
        aria-label="Primary navigation"
        variants={navVariants}
        animate={hidden ? "hidden" : "visible"}
        className={`hidden lg:flex w-full h-[74px] ochi-px fixed top-0 left-0 z-50 backdrop-blur-md border-b items-center justify-between transition-colors duration-300 ${
          isGamathonRoute
            ? "bg-[#2d1f86]/75 border-white/15"
            : "bg-[#111111]/82 border-white/10"
        }`}
      >
        <div className="shrink-0 lg:w-[22%] xl:w-[28%]">
          <Link href="/" className="inline-flex items-center">
            <AcmLogo variant="color-light-text" className="h-10 w-auto" />
          </Link>
        </div>

        <div className="flex-1 flex items-center gap-x-4 xl:gap-x-6">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            if (item.isGamathon) {
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  title="Gamathon 4.0 — 22 December, 9:00 AM · Dept. of CS, UET New Campus"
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
                    <GamathonCountdown variant="pill" />
                  </span>
                </Link>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                className={`w-fit ochi-small font-medium font-neue capitalize flex flex-col ochi-hover transition-colors whitespace-nowrap ${
                  active ? "text-[#FF6B1A]" : "text-[#F1F1F1]"
                } ${item.isRightAligned ? "ml-auto" : ""}`}
              >
                <TextHover title1={item.title} title2={item.title} />
              </Link>
            );
          })}
        </div>
      </motion.nav>

      {/* Mobile Header */}
      <div
        className={`flex lg:hidden w-full h-[68px] ochi-px fixed top-0 left-0 z-50 backdrop-blur-md border-b items-center justify-between gap-3 transition-colors duration-300 ${
          isGamathonRoute
            ? "bg-[#2d1f86]/88 border-white/15"
            : "bg-[#111111]/90 border-white/10"
        }`}
      >
        <Link href="/" className="inline-flex items-center shrink-0">
          <AcmLogo variant="color-light-text" className="h-9 w-auto" />
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            href="/gamathon"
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
            className={`fixed inset-0 z-50 w-full min-h-screen flex flex-col justify-between text-[#F1F1F1] ${
              isGamathonRoute ? "bg-[#1D1554]" : "bg-[#111111]"
            }`}
          >
            <div className="w-full h-[68px] flex justify-between items-center border-b border-white/15 ochi-px">
              <Link href="/" onClick={() => setMobileOpen(false)}>
                <AcmLogo variant="color-light-text" className="h-9 w-auto" />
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
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                if (item.isGamathon) {
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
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
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`font-founders uppercase font-bold tracking-[-0.02em] text-[46px] leading-[40px] sm:text-[64px] sm:leading-[56px] transition-colors ${
                      active
                        ? "text-[#FF6B1A]"
                        : "text-[#F1F1F1] hover:text-[#FF6B1A]"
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
                className="text-[#FF6B1A] hover:underline"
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
