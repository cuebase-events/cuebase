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
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";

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
    <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Hero Bento Header */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <BentoCard className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-8">
            <div>
              <StatusPill tone="lavender">
                <UsersThree size={14} weight="duotone" />
                <span>Communities</span>
              </StatusPill>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#18181B] sm:text-5xl">
                Find your people.
              </h1>
              <p className="mt-3 max-w-xl text-sm text-[#6B7280]">
                Join local meetups, developer chapters, and interest communities. Get notified when groups publish new events and announcements.
              </p>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="mt-6 flex flex-col gap-2 sm:flex-row"
            >
              <div className="relative flex-1">
                <MagnifyingGlass
                  size={16}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6B7280]"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search groups, topics, or chapters..."
                  className="h-11 w-full rounded-full border border-[#E5E7EB] bg-[#F3F4F6] pl-11 pr-4 text-sm text-[#18181B] outline-none focus:border-[#18181B]"
                />
              </div>
              <div className="relative sm:w-48">
                <MapPin
                  size={15}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6B7280]"
                />
                <input
                  type="text"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  placeholder="City..."
                  className="h-11 w-full rounded-full border border-[#E5E7EB] bg-[#F3F4F6] pl-10 pr-4 text-sm text-[#18181B] outline-none focus:border-[#18181B]"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-[#18181B] px-6 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              >
                Search
              </button>
            </form>
          </BentoCard>

          <DarkAnchorCard className="flex flex-col justify-between p-7 sm:p-8 lg:col-span-4">
            <div>
              <StatusPill tone="lime">Host Under a Group</StatusPill>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-white">
                Start a community
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                Every event on Cuebase lives inside a community group. Add leaders, managers, and volunteers, and notify members automatically.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
              <div>
                <p className="text-2xl font-bold tabular-nums text-white">
                  {data.total}
                </p>
                <p className="text-[11px] text-zinc-400">Active communities</p>
              </div>
              <Link
                href="/dashboard/groups"
                className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[#D4F65A] px-5 text-xs font-bold text-[#18181B] transition-transform hover:scale-[1.02]"
              >
                <Plus size={14} weight="bold" />
                Start a Group
              </Link>
            </div>
          </DarkAnchorCard>
        </div>

        {/* Category Filter Strip */}
        <BentoCard className="p-3 sm:p-4">
          <div className="flex items-center gap-2 overflow-x-auto">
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
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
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

        {/* Groups Grid */}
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
            <UsersThree
              size={34}
              weight="duotone"
              className="mx-auto text-[#6B7280]"
            />
            <h2 className="mt-3 text-base font-bold text-[#18181B]">
              No communities found
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Try adjusting your search or start the first community in this topic.
            </p>
            <Link
              href="/dashboard/groups"
              className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-full bg-[#D4F65A] px-5 text-xs font-bold text-[#18181B]"
            >
              <Plus size={14} weight="bold" />
              Create a Group
            </Link>
          </BentoCard>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.items.map((g) => (
              <Link key={g.id} href={`/groups/${g.slug}`} className="group block">
                <BentoCard className="flex h-full flex-col justify-between overflow-hidden transition-transform duration-150 group-hover:-translate-y-0.5">
                  <div>
                    <div className="relative h-32 w-full bg-[#18181B]">
                      {g.cover_url ? (
                        <img
                          src={g.cover_url}
                          alt={g.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-between px-6">
                          <span className="text-3xl font-bold text-white/15">
                            {g.name.slice(0, 2).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div className="absolute left-4 top-4 flex items-center gap-1.5">
                        <StatusPill tone="lavender">{g.category}</StatusPill>
                        {g.visibility === "PRIVATE" && (
                          <StatusPill tone="charcoal">
                            <Lock size={11} />
                            Private
                          </StatusPill>
                        )}
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-lg font-bold tracking-tight text-[#18181B] group-hover:underline">
                          {g.name}
                        </h3>
                        <ArrowUpRight
                          size={16}
                          className="mt-1 shrink-0 text-[#6B7280] group-hover:text-[#18181B]"
                        />
                      </div>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#6B7280]">
                        {g.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#E5E7EB] px-6 py-4 text-xs text-[#52525B] tabular-nums">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <MapPin size={14} />
                      {g.location || "Global"}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#18181B]">
                      <UsersThree size={14} weight="duotone" />
                      {g.members_count} members
                    </span>
                  </div>
                </BentoCard>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {(data.total_pages ?? 1) > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => {
                const next = page - 1;
                setPage(next);
                loadData(query, category, locationFilter, next);
              }}
              className="h-9 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#18181B] disabled:opacity-40"
            >
              Previous
            </button>
            <span className="px-3 text-xs font-medium tabular-nums text-[#6B7280]">
              Page {page} of {data.total_pages}
            </span>
            <button
              type="button"
              disabled={page >= (data.total_pages ?? 1)}
              onClick={() => {
                const next = page + 1;
                setPage(next);
                loadData(query, category, locationFilter, next);
              }}
              className="h-9 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#18181B] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function GroupsDirectoryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3F4F6]" />}>
      <GroupsDirectoryContent />
    </Suspense>
  );
}
