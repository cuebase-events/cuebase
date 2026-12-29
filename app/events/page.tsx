"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  CalendarBlank,
  Globe,
  MagnifyingGlass,
  MapPin,
  UsersThree,
} from "@phosphor-icons/react";
import { v1Fetch, type EventOut, type PaginatedResponse } from "@/lib/api";
import { BentoCard, StatusPill } from "@/components/ui/BentoPrimitives";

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
  const initialLocation = searchParams.get("location") || "";
  const initialFormat = searchParams.get("format") || "ALL";
  const initialPrice = searchParams.get("price") || "ALL";
  const initialSort = searchParams.get("sort") || "upcoming";
  const initialPage = Number(searchParams.get("page") || "1") || 1;

  const [query, setQuery] = useState(initialQ);
  const [location, setLocation] = useState(initialLocation);
  const [data, setData] = useState<PaginatedResponse<EventOut>>({
    items: [],
    total: 0,
    page: 1,
    page_size: 20,
    total_pages: 1,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (initialQ.trim()) params.set("q", initialQ.trim());
        if (initialCategory && initialCategory !== "All") {
          params.set("category", initialCategory);
        }
        if (initialLocation.trim()) params.set("location", initialLocation.trim());
        if (initialFormat !== "ALL") params.set("format", initialFormat);
        if (initialPrice === "FREE") params.set("is_free", "true");
        if (initialPrice === "PAID") params.set("is_free", "false");
        params.set("sort", initialSort);
        params.set("page", String(initialPage));
        params.set("page_size", "20");

        const res = await v1Fetch<PaginatedResponse<EventOut>>(
          `/events?${params.toString()}`,
          { requireAuth: false }
        );
        if (active) setData(res);
      } catch {
        if (active) {
          setData({ items: [], total: 0, page: 1, page_size: 20, total_pages: 1 });
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [
    initialQ,
    initialCategory,
    initialLocation,
    initialFormat,
    initialPrice,
    initialSort,
    initialPage,
  ]);

  const updateParams = (updates: Record<string, string>) => {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (!v || v === "All" || v === "ALL") {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    });
    if (!("page" in updates)) next.delete("page");
    router.push(`/events?${next.toString()}`);
  };

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
              Event Discovery
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl">
              Explore Events
            </h1>
          </div>
          <p className="text-xs font-semibold text-[#6B7280] tabular-nums">
            {data.total} {data.total === 1 ? "event" : "events"} available
          </p>
        </div>

        {/* Search & Filters Bento Bar */}
        <BentoCard className="p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-4 py-2.5 md:col-span-5">
              <MagnifyingGlass size={16} className="text-[#6B7280]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") updateParams({ q: query });
                }}
                placeholder="Search events, topics, speakers..."
                className="w-full bg-transparent text-sm text-[#18181B] placeholder:text-[#6B7280] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-4 py-2.5 md:col-span-3">
              <MapPin size={16} className="text-[#6B7280]" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") updateParams({ location });
                }}
                placeholder="City..."
                className="w-full bg-transparent text-sm text-[#18181B] placeholder:text-[#6B7280] focus:outline-none"
              />
            </div>

            <select
              value={initialFormat}
              onChange={(e) => updateParams({ format: e.target.value })}
              className="h-11 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-4 text-xs font-semibold text-[#18181B] md:col-span-2"
            >
              <option value="ALL">All Formats</option>
              <option value="IN_PERSON">In Person</option>
              <option value="ONLINE">Online</option>
              <option value="HYBRID">Hybrid</option>
            </select>

            <select
              value={initialPrice}
              onChange={(e) => updateParams({ price: e.target.value })}
              className="h-11 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-4 text-xs font-semibold text-[#18181B] md:col-span-2"
            >
              <option value="ALL">All Prices</option>
              <option value="FREE">Free Only</option>
              <option value="PAID">Paid Only</option>
            </select>
          </div>

          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = initialCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => updateParams({ category: cat })}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#18181B] text-white"
                      : "bg-[#F3F4F6] text-[#6B7280] hover:text-[#18181B]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </BentoCard>

        {/* Events Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-3xl border border-[#E5E7EB] bg-white"
              />
            ))}
          </div>
        ) : data.items.length === 0 ? (
          <BentoCard className="p-12 text-center">
            <p className="text-base font-semibold text-[#18181B]">
              No matching events found
            </p>
            <p className="mt-1 text-sm text-[#6B7280]">
              Try clearing your filters or search for a different city or topic.
            </p>
          </BentoCard>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.items.map((ev) => {
              const dt = new Date(ev.start_at);
              const dateLabel = dt.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              });

              return (
                <Link key={ev.id} href={`/events/${ev.slug}`} className="group">
                  <BentoCard className="flex h-full flex-col justify-between overflow-hidden p-5 transition-colors group-hover:border-[#18181B]/40">
                    <div>
                      {ev.cover_url && (
                        <div className="-mx-5 -mt-5 mb-4 h-36 overflow-hidden border-b border-[#E5E7EB] bg-[#18181B]">
                          <img
                            src={ev.cover_url}
                            alt={ev.title}
                            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                          />
                        </div>
                      )}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusPill tone="lavender">{ev.category}</StatusPill>
                          {ev.city && (
                            <StatusPill tone="lavender">{ev.city}</StatusPill>
                          )}
                        </div>
                        {ev.is_free ? (
                          <StatusPill tone="lime">Free</StatusPill>
                        ) : (
                          <StatusPill tone="charcoal">₹ Paid</StatusPill>
                        )}
                      </div>

                      <h2 className="mt-4 line-clamp-2 text-lg font-bold tracking-tight text-[#18181B]">
                        {ev.title}
                      </h2>
                      {ev.network && (
                        <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#52525B]">
                          {ev.network.logo_url && (
                            <img
                              src={ev.network.logo_url}
                              alt={ev.network.name}
                              className="h-4 w-4 rounded-full object-cover"
                            />
                          )}
                          <span>{ev.network.name}</span>
                        </div>
                      )}
                      <p className="mt-2 line-clamp-2 text-sm text-[#6B7280]">
                        {ev.description}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#E5E7EB] pt-4 text-xs text-[#6B7280] tabular-nums">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#18181B]">
                        <CalendarBlank size={14} weight="duotone" />
                        {dateLabel}
                      </span>

                      <span className="inline-flex items-center gap-1">
                        {ev.format === "ONLINE" ? (
                          <>
                            <Globe size={14} />
                            <span>Online</span>
                          </>
                        ) : (
                          <>
                            <MapPin size={14} />
                            <span>{ev.venue_name || ev.city || "In Person"}</span>
                          </>
                        )}
                      </span>

                      <span className="inline-flex items-center gap-1 font-medium text-[#18181B]">
                        <UsersThree size={14} />
                        <span>{ev.registered_count}</span>
                        <ArrowUpRight size={13} weight="bold" />
                      </span>
                    </div>
                  </BentoCard>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function EventsDirectoryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3F4F6]" />}>
      <EventsDirectoryContent />
    </Suspense>
  );
}
