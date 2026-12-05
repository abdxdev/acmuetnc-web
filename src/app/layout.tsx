import type { Metadata } from "next";
import localFont from "next/font/local";
import { JetBrains_Mono } from "next/font/google";
import { OchiPageTransition } from "@/components/ochi/page-transition";
import { SmoothScroll } from "@/components/ochi/smooth-scroll";
import "./globals.css";

const foundersGrotesk = localFont({
  src: "./fonts/FoundersGrotesk.woff",
  variable: "--font-founders",
  display: "swap",
});

const neueMontreal = localFont({
  src: "./fonts/NeueMontreal.woff",
  variable: "--font-neue",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ACM Student Chapter — UET New Campus | Gamathon 4.0 & Chapter Hub",
  description:
    "Official platform of ACM UET New Campus (Term 2026-27). Register for Gamathon 4.0, Hackathons, Octoberfest, and hands-on workshops, join our student wings, and meet our 24-member chapter hierarchy.",
  icons: {
    icon: "/brand/color-transparent-bg-white-text.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${foundersGrotesk.variable} ${neueMontreal.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#111111] text-[#F1F1F1]">
        <SmoothScroll />
        <OchiPageTransition />
        {children}
      </body>
    </html>
  );
}
