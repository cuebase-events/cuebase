"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";

const CATEGORIES = [
  "Tech",
  "Hackathon",
  "Workshop",
  "Design",
  "Community",
  "Music",
  "Business",
];

export default function AttendeeHero() {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/events?q=${encodeURIComponent(trimmed)}` : "/events");
  };

  return (
    <section className="relative bg-[#09090B] pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-72 w-full max-w-200 -translate-x-1/2 rounded-full bg-[#C4F05A]/[0.06] blur-[130px]"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C4F05A] sm:text-xs">
          Live Events Near You
        </p>

        <h1 className="mt-4 max-w-4xl text-[40px] leading-[1.03] font-semibold tracking-tight text-[#F5F5F0] sm:mt-5 sm:text-6xl lg:text-[76px] lg:leading-[0.98]">
          Discover events{" "}
          <span className="text-[#C4F05A]">worth showing up for.</span>
        </h1>

        <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[#92918F] sm:mt-6 sm:text-lg">
          Explore upcoming hackathons, workshops, conferences, and community
          meetups. Grab free or paid tickets in seconds and keep your passes
          and certificates in one place.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href="/events"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#C4F05A] px-7 text-sm font-semibold text-black transition-colors hover:bg-[#A5D94B] hover:text-black sm:w-auto"
          >
            <span>Explore Events</span>
            <ArrowRight className="h-4 w-4 text-black" />
          </Link>

          <Link
            href="/my-events"
            className="inline-flex h-12 w-full items-center justify-center rounded-full border border-white/[0.14] px-6 text-sm font-medium text-[#F5F5F0] transition-colors hover:border-[#C4F05A] hover:text-[#C4F05A] sm:w-auto"
          >
            View My Tickets
          </Link>
        </div>

        {/* Search & Swipeable Category Strip */}
        <div className="mt-12 border-t border-white/8 pt-8">
          <form
            onSubmit={handleSearch}
            className="group flex items-center gap-3 border-b border-white/16 pb-3 transition-colors focus-within:border-[#C4F05A]"
          >
            <Search className="h-4 w-4 shrink-0 text-[#92918F]" />
            <input
              type="search"
              enterKeyHint="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by event name, city, or venue..."
              className="w-full bg-transparent text-base text-[#F5F5F0] placeholder-[#92918F]/60 focus:outline-none sm:text-xl"
            />
            <button
              type="submit"
              className="shrink-0 py-1 pl-2 font-mono text-xs uppercase tracking-wider text-[#C4F05A] hover:text-[#A5D94B]"
            >
              Search →
            </button>
          </form>

          <div className="-mx-4 mt-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 whitespace-nowrap [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            <Link
              href="/events"
              className="shrink-0 rounded-full border border-white/16 px-4 py-1.5 font-mono text-xs uppercase tracking-wider text-[#F5F5F0] transition-colors hover:border-[#C4F05A] hover:text-[#C4F05A]"
            >
              All
            </Link>
            {CATEGORIES.map((category) => (
              <Link
                key={category}
                href={`/events?category=${encodeURIComponent(category)}`}
                className="shrink-0 rounded-full border border-white/8 px-4 py-1.5 font-mono text-xs uppercase tracking-wider text-[#92918F] transition-colors hover:border-[#C4F05A]/50 hover:text-[#F5F5F0]"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
