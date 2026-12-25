"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, MapPin, Search } from "lucide-react";
import {
  CrayonHeroComposition,
  CrayonUnderline,
} from "@/components/crayon/CrayonPrimitives";

const CATEGORY_LINKS = [
  { label: "Tech", bg: "bg-[#EDE9FE] dark:bg-[#7C3AED]/25" },
  { label: "Design", bg: "bg-[#FFE4E0] dark:bg-[#FF6B6B]/25" },
  { label: "Music", bg: "bg-[#FFEDD5] dark:bg-[#FF8C42]/25" },
  { label: "Workshop", bg: "bg-[#D1FAE5] dark:bg-[#2EC4B6]/25" },
  { label: "Community", bg: "bg-[#E0F2FE] dark:bg-[#38BDF8]/25" },
  { label: "Business", bg: "bg-[#FEF3C7] dark:bg-[#FFD166]/25" },
];

export default function AttendeeHero() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (city.trim()) params.set("location", city.trim());
    const qs = params.toString();
    router.push(qs ? `/events?${qs}` : "/events");
  };

  return (
    <section className="crayon-paper relative overflow-hidden border-b-2 border-foreground/15 bg-background pt-12 pb-16 sm:pt-16 sm:pb-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-7">
          <p className="font-hand text-xl font-bold text-[#FF6B6B]">
            Welcome to the community sketchbook
          </p>

          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-foreground sm:text-6xl lg:leading-[1.06]">
            Good things happen when people{" "}
            <span className="relative inline-block">
              <span className="relative z-10 text-[#7C3AED] dark:text-[#9878FF]">
                come together
              </span>
              <CrayonUnderline color="#FFD166" className="mt-0.5 h-3" />
            </span>
            .
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Discover events, find your people, and build communities around the things you love.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              href="/events"
              className="crayon-btn inline-flex h-12 items-center gap-2 rounded-lg bg-[#7C3AED] px-6 text-sm font-semibold text-white"
            >
              <span>Explore Events</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard/groups"
              className="crayon-btn inline-flex h-12 items-center rounded-lg bg-[#FFD166] px-6 text-sm font-semibold text-[#1E1E24]"
            >
              Start a Community
            </Link>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="crayon-box-sm mt-8 flex max-w-2xl flex-col gap-2 rounded-xl bg-surface p-2 sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-center gap-2 px-3 py-1.5">
              <Search className="h-4 w-4 shrink-0 text-[#7C3AED]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search meetups, workshops, topics..."
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
            </div>

            <div className="hidden h-6 w-px bg-border sm:block" />

            <div className="flex items-center gap-2 px-3 py-1.5 sm:w-44">
              <MapPin className="h-4 w-4 shrink-0 text-[#FF6B6B]" />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City or Online"
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-foreground px-5 text-xs font-semibold text-background hover:opacity-90"
            >
              Find
            </button>
          </form>

          {/* Category links */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {CATEGORY_LINKS.map((cat) => (
              <Link
                key={cat.label}
                href={`/events?category=${encodeURIComponent(cat.label)}`}
                className={`rounded-md border border-foreground/20 px-3 py-1 text-xs font-semibold text-foreground transition-transform hover:-translate-y-0.5 ${cat.bg}`}
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <CrayonHeroComposition />
        </div>
      </div>
    </section>
  );
}
