"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";

export function GamathonHeader() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/gamathon?q=${encodeURIComponent(trimmed)}#brackets`);
    } else {
      router.push("/gamathon#brackets");
    }
  };

  return (
    <header className="relative z-40 w-full border-b border-white/15 bg-[#2d1f86]/70 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 h-18 py-3 flex items-center justify-between gap-4">
        <Link
          href="/gamathon"
          className="inline-flex items-center gap-2.5 shrink-0"
        >
          <span className="font-bold italic tracking-tight text-white text-lg sm:text-xl">
            Gamathon 4.0
          </span>
        </Link>

        <nav
          aria-label="Gamathon navigation"
          className="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-[0.16em] text-white/90"
        >
          <Link href="/" className="hover:text-[#FFD6B8] transition-colors">
            Home
          </Link>
          <Link
            href="/gamathon#brackets"
            className="hover:text-[#FFD6B8] transition-colors"
          >
            Brackets
          </Link>
          <Link
            href="/gamathon/status"
            className="hover:text-[#FFD6B8] transition-colors"
          >
            Pass Status
          </Link>
          <Link
            href="/events"
            className="hover:text-[#FFD6B8] transition-colors"
          >
            Events
          </Link>
          <Link
            href="/contact"
            className="hover:text-[#FFD6B8] transition-colors"
          >
            Contact
          </Link>
        </nav>

        <form
          onSubmit={handleSearch}
          role="search"
          aria-label="Search Gamathon brackets"
          className="flex items-center w-44 sm:w-64 rounded-full bg-white px-3.5 py-1.5 text-[#24196b] shadow-sm"
        >
          <button
            type="submit"
            aria-label="Search brackets"
            className="mr-2 text-[#24196b]/70 hover:text-[#24196b]"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search bracket..."
            className="w-full bg-transparent text-xs font-medium text-[#24196b] placeholder:text-[#24196b]/55 focus:outline-none"
          />
        </form>
      </div>
    </header>
  );
}
