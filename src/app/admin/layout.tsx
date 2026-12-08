import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { Climate_Crisis, Montserrat, Pacifico } from "next/font/google";
import { Loader2 } from "lucide-react";
import { AdminDashboard } from "@/components/admin/admin-dashboard";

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

export const metadata: Metadata = {
  title: "Core Team Admin | ACM Student Chapter — UET NC",
  description:
    "Authenticated ACM UET NC core member console for verifying and managing event registrations.",
  robots: {
    index: false,
    follow: false,
  },
};

function AdminShellFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#111111]">
      <Loader2
        className="h-5 w-5 animate-spin text-[#FF6B1A]"
        aria-label="Loading admin console"
      />
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div
      data-gamathon-fonts
      className={`${climateCrisis.variable} ${pacifico.variable} ${montserrat.variable}`}
    >
      <Suspense fallback={<AdminShellFallback />}>
        <AdminDashboard />
      </Suspense>
      {children}
    </div>
  );
}
