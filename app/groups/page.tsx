"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Lock,
  MagnifyingGlass,
  MapPin,
  Plus,
  UsersThree,
} from "@phosphor-icons/react";
import { v1Fetch, type GroupOut, type PaginatedResponse } from "@/lib/api";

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

function GroupsDirectoryContent() {
  const [query, setQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PaginatedResponse<GroupOut>>({
    items: [],
    total: 0,
    page: 1,
    page_size: 20,
    total_pages: 1,
  });
  const [loading, setLoading] = useState(true);

  const loadData = async (
    qVal: string,
    catVal: string,
    locVal: string,
    pageVal: number
  ) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (qVal.trim()) params.set("q", qVal.trim());
      if (catVal !== "All") params.set("category", catVal);
      if (locVal.trim()) params.set("location", locVal.trim());
      params.set("page", String(pageVal));
      params.set("page_size", "20");

      const res = await v1Fetch<PaginatedResponse<GroupOut>>(
        `/groups?${params.toString()}`,
        { requireAuth: false }
      );
      setData(res);
    } catch {
      setData({ items: [], total: 0, page: 1, page_size: 20, total_pages: 1 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData("", "All", "", 1);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadData(query, category, locationFilter, 1);
  };

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF]">
              Communities
            </p>
            <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
              Explore Groups
            </h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Find local meetups, developer networks, and interest communities near you.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <form
              onSubmit={handleSearchSubmit}
              className="flex w-full items-center gap-3 border-b border-border pb-2 focus-within:border-[#7C3AED] sm:w-80"
            >
              <MagnifyingGlass size={16} className="shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search groups or topics..."
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
              />
              <button
                type="submit"
                className="font-mono text-xs uppercase tracking-wider text-[#7C3AED] dark:text-[#9878FF] hover:underline"
              >
                Search
              </button>
            </form>

            <Link
              href="/dashboard/groups"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#7C3AED] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9]"
            >
              <Plus className="h-3.5 w-3.5 text-white" />
              <span>Start a Group</span>
            </Link>
          </div>
        </div>

        {/* Filter Strip */}
        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setPage(1);
                    loadData(query, cat, locationFilter, 1);
                  }}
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

          <div className="flex items-center gap-2 border-b border-border pb-1.5 sm:w-52">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <input
              type="text"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  setPage(1);
                  loadData(query, category, locationFilter, 1);
                }
              }}
              placeholder="Filter by city..."
              className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
            />
          </div>
        </div>

        {/* Groups List */}
        {loading ? (
          <div className="mt-10 divide-y divide-border border-t border-border">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 animate-pulse bg-muted/40 py-6" />
            ))}
          </div>
        ) : data.items.length === 0 ? (
          <div className="mt-12 border-t border-border py-16 text-center">
            <p className="text-base font-medium text-foreground">
              No public groups found
            </p>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Try adjusting your search or start a new community on Cuebase.
            </p>
            <Link
              href="/dashboard/groups"
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-[#7C3AED] px-6 text-xs font-semibold text-white hover:bg-[#6D28D9]"
            >
              <Plus className="h-3.5 w-3.5 text-white" />
              <span>Create a Group</span>
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-8 divide-y divide-border border-y border-border">
              {data.items.map((group) => (
                <Link
                  key={group.id}
                  href={`/groups/${group.slug}`}
                  className="group flex flex-col justify-between gap-4 py-6 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:px-2"
                >
                  <div className="flex items-start gap-4">
                    {group.logo_url ? (
                      <img
                        src={group.logo_url}
                        alt={group.name}
                        className="h-14 w-14 shrink-0 rounded-lg border border-border object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-border bg-surface font-mono text-lg font-semibold text-[#7C3AED] dark:text-[#9878FF]">
                        {group.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}

                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[#9878FF]">
                          {group.category}
                        </span>
                        <span className="text-muted-foreground/40">·</span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          {group.location}
                        </span>
                        {group.visibility === "PRIVATE" && (
                          <>
                            <span className="text-muted-foreground/40">·</span>
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                              <Lock className="h-3 w-3" />
                              Private
                            </span>
                          </>
                        )}
                      </div>

                      <h2 className="mt-1 text-lg font-semibold text-foreground group-hover:text-[#7C3AED] dark:text-[#9878FF]">
                        {group.name}
                      </h2>
                      <p className="mt-1 line-clamp-2 max-w-2xl text-sm text-muted-foreground">
                        {group.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-6 sm:pl-6">
                    <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                      <UsersThree size={14} />
                      <span>
                        {group.members_count}{" "}
                        {group.members_count === 1 ? "member" : "members"}
                      </span>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#7C3AED] dark:text-[#9878FF]" />
                  </div>
                </Link>
              ))}
            </div>

            {data.total_pages > 1 && (
              <div className="mt-8 flex items-center justify-between font-mono text-xs text-muted-foreground">
                <span>
                  Page {data.page} of {data.total_pages} ({data.total} groups)
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => {
                      const next = page - 1;
                      setPage(next);
                      loadData(query, category, locationFilter, next);
                    }}
                    className="border border-border px-3 py-1.5 text-foreground disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={page >= data.total_pages}
                    onClick={() => {
                      const next = page + 1;
                      setPage(next);
                      loadData(query, category, locationFilter, next);
                    }}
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

export default function GroupsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100svh-5rem)] bg-background py-16" />
      }
    >
      <GroupsDirectoryContent />
    </Suspense>
  );
}
