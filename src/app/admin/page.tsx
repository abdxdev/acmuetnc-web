import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/admin-dashboard";

export const metadata: Metadata = {
  title: "Core Team Admin | ACM Student Chapter — UET-NC",
  description:
    "Authenticated ACM UET-NC core member console for verifying and managing event registrations.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminDashboard />;
}
