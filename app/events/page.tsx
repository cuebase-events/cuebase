"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Calendar, MapPin, Search } from "lucide-react";
import EventThumbnail from "@/components/EventThumbnail";
import { apiFetch, type EventPublicItem } from "@/lib/api";

const CATEGORIES = [
  "All",
  "Tech",
  "Design",
  "Hackathon",
  "Workshop",
  "Community",
  "Music",
  "Business",
];

function EventsDirectoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const initialCategory = searchParams.get("category") || "All";

  const [query, setQuery] = useState(initialQ);
  const [category, setCategory] = useState(initialCategory);
  const [events, setEvents] = useState<EventPublicItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set("status", "upcoming");
        if (initialQ.trim()) params.set("q", initialQ.trim());
        if (initialCategory && initialCategory !== "All") {
          params.set("category", initialCategory);
        }
        const data = await apiFetch<EventPublicItem[]>(
          `/events?${params.toString()}`,
          { requireAuth: false }
        );
        if (active) setEvents(data);
      } catch {
        if (active) setEvents([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [initialQ, initialCategory]);

  const applyFilters = (nextQ: string, nextCat: string) => {
    const params = new URLSearchParams();
    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextCat && nextCat !== "All") params.set("category", nextCat);
    const qs = params.toString();
    router.push(qs ? `/events?${qs}` : "/events");
  };

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#09090B] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/8 pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C4F05A]">
              Live Directory
            </p>
            <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#F5F5F0] sm:text-5xl">
              Browse Events
            </h1>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              applyFilters(query, category);
            }}
            className="flex w-full max-w-md items-center gap-3 border-b border-white/16 pb-2 focus-within:border-[#C4F05A]"
          >
            <Search className="h-4 w-4 shrink-0 text-[#92918F]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, city, or venue..."
              className="w-full bg-transparent text-sm text-[#F5F5F0] placeholder-[#92918F]/60 focus:outline-none"
            />
            <button
              type="submit"
              className="font-mono text-xs uppercase tracking-wider text-[#C4F05A] hover:underline"
            >
              Search
            </button>
          </form>
        </div>

        {/* Horizontal swipeable category strip */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {CATEGORIES.map((cat) => {
            const active = category.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  applyFilters(query, cat);
                }}
                className={`shrink-0 rounded-full px-4 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                  active
                    ? "bg-[#C4F05A] font-semibold text-black"
                    : "border border-white/10 text-[#92918F] hover:border-white/25 hover:text-[#F5F5F0]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="mt-10 divide-y divide-white/8 border-y border-white/8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="py-8">
                <div className="h-5 w-48 animate-pulse bg-white/6" />
                <div className="mt-3 h-4 w-72 animate-pulse bg-white/4" />
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="mt-10 border-y border-white/8 py-16 text-left">
            <p className="text-lg font-medium text-[#F5F5F0]">
              No matching events found.
            </p>
            <p className="mt-1 text-sm text-[#92918F]">
              Try clearing your search filter or check back soon as organizers
              publish new events.
            </p>
          </div>
        ) : (
          <div className="mt-8 divide-y divide-white/8 border-y border-white/8">
            {events.map((ev) => (
              <Link
                key={ev.id}
                href={`/events/${ev.slug}`}
                className="group flex flex-col justify-between gap-5 py-6 transition-colors hover:bg-white/[0.02] lg:flex-row lg:items-center lg:gap-8 lg:px-4"
              >
                <div className="flex items-center gap-4 lg:w-52 lg:shrink-0">
                  <EventThumbnail
                    preset={ev.thumbnail_preset}
                    imageUrl={ev.thumbnail_url}
                    title={ev.title}
                    className="h-14 w-14 shrink-0"
                  />
                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-xs font-medium tracking-wider text-[#C4F05A]">
                      {ev.end_date && ev.end_date !== ev.start_date
                        ? `${ev.start_date} → ${ev.end_date}`
                        : ev.start_date}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                      {ev.category}
                    </span>
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-semibold tracking-tight text-[#F5F5F0] transition-colors group-hover:text-[#C4F05A] sm:text-2xl">
                    {ev.title}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#92918F] sm:text-sm">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      {ev.venue_name}
                      {ev.city ? `, ${ev.city}` : ""}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                      <Calendar className="h-3.5 w-3.5 shrink-0" />
                      {ev.start_time}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-6 border-t border-white/6 pt-4 lg:w-52 lg:shrink-0 lg:justify-end lg:border-t-0 lg:pt-0">
                  <div className="text-left lg:text-right">
                    <p className="font-mono text-sm font-semibold text-[#F5F5F0]">
                      {ev.is_free
                        ? "Free"
                        : ev.min_price_inr !== null && ev.min_price_inr !== undefined
                        ? `From ₹${ev.min_price_inr}`
                        : "Paid"}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#92918F]">
                      {ev.spots_remaining > 0
                        ? `${ev.spots_remaining} spots left`
                        : "Sold out"}
                    </p>
                  </div>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/12 text-[#F5F5F0] transition-all group-hover:border-[#C4F05A] group-hover:bg-[#C4F05A] group-hover:text-black">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function EventsPage() {
  return (
    <Suspense
      fallback={<div className="min-h-[calc(100svh-5rem)] bg-[#09090B]" />}
    >
      <EventsDirectoryContent />
    </Suspense>
  );
}
