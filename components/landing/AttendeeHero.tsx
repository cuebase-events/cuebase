"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";

const CATEGORIES = [
  "Hackathons",
  "Workshops",
  "Conferences",
  "Meetups",
  "Campus Fests",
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
    <section className="relative flex min-h-[calc(100svh-5rem)] flex-col justify-between bg-[#09090B] pt-10 pb-12 sm:pt-20 sm:pb-16 lg:pt-16 lg:pb-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-70 w-full max-w-195 -translate-x-1/2 rounded-full bg-[#C4F05A]/[0.07] blur-[120px] sm:h-90"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C4F05A] sm:text-xs">
          Live Events &amp; Ticketing
        </p>

        <h1 className="mt-4 max-w-5xl text-[40px] leading-[1.04] font-semibold tracking-tight text-[#F5F5F0] sm:mt-6 sm:text-6xl lg:text-[82px] lg:leading-[0.98]">
          Discover live events.{" "}
          <span className="block text-[#C4F05A]">Book your spot.</span>
        </h1>

        <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-[#92918F] sm:mt-6 sm:text-lg">
          Explore upcoming hackathons, conferences, workshops, and fests.
          Register for free or paid passes, track your attendance, and
          download your event certificates.
        </p>

        {/* Primary Mobile-First CTA + Search */}
        <div className="mt-8 flex flex-col gap-6 lg:mt-12 lg:grid lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:col-span-5">
            <Link
              href="/events"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#C4F05A] px-7 text-sm font-semibold text-black transition-colors hover:bg-[#A5D94B] hover:text-black sm:w-auto"
            >
              <span>Browse Events</span>
              <ArrowRight className="h-4 w-4 text-black" />
            </Link>

            <Link
              href="/my-events"
              className="inline-flex h-12 w-full items-center justify-center rounded-full border border-white/12 px-6 text-sm font-medium text-[#F5F5F0] transition-colors hover:border-[#C4F05A]/50 hover:text-[#C4F05A] sm:w-auto"
            >
              My Passes
            </Link>
          </div>

          <div className="lg:col-span-7">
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
                placeholder="Search events, venues, or cities..."
                className="w-full bg-transparent text-base text-[#F5F5F0] placeholder-[#92918F]/60 focus:outline-none sm:text-xl"
              />
              <button
                type="submit"
                className="shrink-0 py-1 pl-2 text-sm font-semibold text-[#C4F05A] transition-transform group-hover:translate-x-0.5 hover:text-[#A5D94B]"
              >
                Search
              </button>
            </form>

            <div className="-mx-4 mt-4 flex items-center gap-5 overflow-x-auto px-4 pb-1 text-sm whitespace-nowrap text-[#92918F] scrollbar-none [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              <Link
                href="/events"
                className="py-1 font-medium text-[#F5F5F0] transition-colors hover:text-[#C4F05A]"
              >
                All Events
              </Link>
              {CATEGORIES.map((category) => (
                <Link
                  key={category}
                  href={`/events?category=${encodeURIComponent(category.toLowerCase())}`}
                  className="py-1 transition-colors hover:text-[#C4F05A]"
                >
                  {category}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="relative mx-auto mt-12 w-full max-w-7xl px-4 sm:mt-20 sm:px-6 lg:px-8">
        <div className="flex flex-col divide-y divide-white/6 border-t border-white/8 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-10 sm:gap-y-3 sm:divide-y-0 sm:pt-8">
          <Link
            href="/events"
            className="flex items-center justify-between py-3.5 text-sm text-[#F5F5F0] transition-colors hover:text-[#C4F05A] sm:justify-start sm:gap-2.5 sm:py-0"
          >
            <span className="inline-flex items-center gap-3 sm:gap-2.5">
              <span className="font-mono text-xs text-[#C4F05A]">01</span>
              <span>Register for Free &amp; Paid Events</span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-[#92918F] sm:hidden" />
          </Link>

          <Link
            href="/my-events"
            className="flex items-center justify-between py-3.5 text-sm text-[#F5F5F0] transition-colors hover:text-[#C4F05A] sm:justify-start sm:gap-2.5 sm:py-0"
          >
            <span className="inline-flex items-center gap-3 sm:gap-2.5">
              <span className="font-mono text-xs text-[#C4F05A]">02</span>
              <span>View Your Attendance</span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-[#92918F] sm:hidden" />
          </Link>

          <Link
            href="/certificates"
            className="flex items-center justify-between py-3.5 text-sm text-[#F5F5F0] transition-colors hover:text-[#9878FF] sm:justify-start sm:gap-2.5 sm:py-0"
          >
            <span className="inline-flex items-center gap-3 sm:gap-2.5">
              <span className="font-mono text-xs text-[#9878FF]">03</span>
              <span>Download Certificates</span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-[#92918F] sm:hidden" />
          </Link>
        </div>
      </div>
    </section>
  );
}