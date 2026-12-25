"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  Calendar,
  Globe,
  MapPin,
  Search,
  Users,
} from "lucide-react";
import { v1Fetch, type EventOut, type PaginatedResponse } from "@/lib/api";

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

  const updateUrl = (overrides: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(overrides)) {
      if (!v || v === "All" || v === "ALL") {
        params.delete(k);
      } else {
        params.set(k, v);
      }
    }
    if (!("page" in overrides)) params.delete("page");
    const qs = params.toString();
    router.push(qs ? `/events?${qs}` : "/events");
  };

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF]">
              Discover Events
            </p>
            <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
              Upcoming Events
            </h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Standalone workshops, community meetups, and conferences near you or online.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateUrl({ q: query.trim() || null, location: location.trim() || null });
            }}
            className="flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-2.5 border-b border-border pb-2 focus-within:border-[#7C3AED] sm:w-64">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search events or topics..."
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 border-b border-border pb-2 focus-within:border-[#7C3AED] sm:w-44">
              <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or venue..."
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-[#7C3AED] px-5 text-xs font-semibold text-white hover:bg-[#6D28D9]"
            >
              Search
            </button>
          </form>
        </div>

        {/* Category Strip */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
          {CATEGORIES.map((cat) => {
            const active = initialCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => updateUrl({ category: cat })}
                className={`shrink-0 rounded-xl px-4 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                  active
                    ? "bg-[#7C3AED] font-semibold text-white"
                    : "border border-border text-muted-foreground hover:border-white/20 hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Secondary Filters */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            {(["ALL", "IN_PERSON", "ONLINE", "HYBRID"] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => updateUrl({ format: fmt })}
                className={`border px-3 py-1 uppercase tracking-wider transition-colors ${
                  initialFormat === fmt
                    ? "border-[#9878FF] text-[#9878FF]"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {fmt.replace("_", " ")}
              </button>
            ))}

            <span className="mx-1 text-white/10">|</span>

            {(["ALL", "FREE", "PAID"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => updateUrl({ price: p })}
                className={`border px-3 py-1 uppercase tracking-wider transition-colors ${
                  initialPrice === p
                    ? "border-[#7C3AED] text-[#7C3AED] dark:text-[#9878FF]"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
            <span>Sort:</span>
            <select
              value={initialSort}
              onChange={(e) => updateUrl({ sort: e.target.value })}
              className="border border-border bg-background px-2.5 py-1 text-xs text-foreground focus:border-[#7C3AED] focus:outline-none"
            >
              <option value="upcoming">Upcoming</option>
              <option value="popular">Popular</option>
              <option value="recent">Recently Published</option>
            </select>
          </div>
        </div>

        {/* Events List */}
        {loading ? (
          <div className="mt-6 divide-y divide-border">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 animate-pulse bg-muted/40 py-6" />
            ))}
          </div>
        ) : data.items.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-base font-medium text-foreground">
              No matching events found
            </p>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Try clearing your filters or host an event yourself.
            </p>
            <Link
              href="/dashboard/events/new"
              className="mt-6 inline-flex h-10 items-center rounded-xl bg-[#7C3AED] px-6 text-xs font-semibold text-white hover:bg-[#6D28D9]"
            >
              Host an Event
            </Link>
          </div>
        ) : (
          <>
            <div className="divide-y divide-border border-b border-border">
              {data.items.map((ev) => {
                const start = new Date(ev.start_at);
                const dateStr = start.toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                });
                const timeStr = start.toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                });

                return (
                  <Link
                    key={ev.id}
                    href={`/events/${ev.slug}`}
                    className="group flex flex-col justify-between gap-4 py-6 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:px-2"
                  >
                    <div className="flex items-start gap-4">
                      {ev.cover_url ? (
                        <img
                          src={ev.cover_url}
                          alt={ev.title}
                          className="h-20 w-28 shrink-0 rounded-lg border border-border object-cover"
                        />
                      ) : (
                        <div className="flex h-20 w-28 shrink-0 flex-col items-center justify-center rounded-lg border border-border bg-surface font-mono">
                          <span className="text-[11px] uppercase text-[#7C3AED] dark:text-[#9878FF]">
                            {start.toLocaleDateString("en-IN", { month: "short" })}
                          </span>
                          <span className="text-xl font-semibold text-foreground">
                            {start.getDate()}
                          </span>
                        </div>
                      )}

                      <div>
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
                          <span className="text-[#9878FF]">{ev.category}</span>
                          <span className="text-muted-foreground/40">·</span>
                          <span className="text-[#7C3AED] dark:text-[#9878FF]">
                            {ev.is_free ? "Free" : "Paid"}
                          </span>
                          {ev.group && (
                            <>
                              <span className="text-muted-foreground/40">·</span>
                              <span className="text-muted-foreground">
                                {ev.group.name}
                              </span>
                            </>
                          )}
                        </div>

                        <h2 className="mt-1 text-lg font-semibold text-foreground group-hover:text-[#7C3AED] dark:text-[#9878FF]">
                          {ev.title}
                        </h2>

                        <div className="mt-2 flex flex-wrap items-center gap-4 font-mono text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5" />
                            {dateStr} · {timeStr}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            {ev.format === "ONLINE" ? (
                              <>
                                <Globe className="h-3.5 w-3.5" />
                                Online
                              </>
                            ) : (
                              <>
                                <MapPin className="h-3.5 w-3.5" />
                                {[ev.venue_name, ev.city]
                                  .filter(Boolean)
                                  .join(", ") || "In-Person"}
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-5 sm:pl-6">
                      <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                        <Users className="h-3.5 w-3.5" />
                        <span>
                          {ev.capacity != null
                            ? `${ev.registered_count}/${ev.capacity}`
                            : `${ev.registered_count} going`}
                        </span>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#7C3AED] dark:text-[#9878FF]" />
                    </div>
                  </Link>
                );
              })}
            </div>

            {data.total_pages > 1 && (
              <div className="mt-8 flex items-center justify-between font-mono text-xs text-muted-foreground">
                <span>
                  Page {data.page} of {data.total_pages} ({data.total} events)
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={data.page <= 1}
                    onClick={() => updateUrl({ page: String(data.page - 1) })}
                    className="border border-border px-3 py-1.5 text-foreground disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={data.page >= data.total_pages}
                    onClick={() => updateUrl({ page: String(data.page + 1) })}
                    className="border border-border px-3 py-1.5 text-foreground disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function EventsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100svh-5rem)] bg-background py-16" />
      }
    >
      <EventsDirectoryContent />
    </Suspense>
  );
}
