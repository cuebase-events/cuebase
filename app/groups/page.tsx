"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, Search, Users } from "lucide-react";
import { apiFetch, type GroupItem, type SuperGroupItem } from "@/lib/api";

const CATEGORIES = ["All", "Tech", "Design", "Hackathon", "Workshop", "Community", "Music", "Business"];

function GroupsDirectoryContent() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [superGroups, setSuperGroups] = useState<SuperGroupItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async (qVal: string, catVal: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (qVal.trim()) params.set("q", qVal.trim());
      if (catVal !== "All") params.set("category", catVal);
      const [gData, sgData] = await Promise.all([
        apiFetch<GroupItem[]>(`/groups?${params.toString()}`, { requireAuth: false }),
        apiFetch<SuperGroupItem[]>("/super-groups", { requireAuth: false }),
      ]);
      setGroups(gData);
      setSuperGroups(sgData);
    } catch {
      setGroups([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData("", "All");
  }, []);

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#09090B] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/8 pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C4F05A]">
              Communities
            </p>
            <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#F5F5F0] sm:text-5xl">
              Explore Groups
            </h1>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadData(query, category);
            }}
            className="flex w-full max-w-md items-center gap-3 border-b border-white/16 pb-2 focus-within:border-[#C4F05A]"
          >
            <Search className="h-4 w-4 shrink-0 text-[#92918F]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search groups by name or city..."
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

        {/* Category Filter Strip */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  loadData(query, cat);
                }}
                className={`shrink-0 rounded-full px-4 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                  active
                    ? "bg-[#C4F05A] font-semibold text-black"
                    : "border border-white/10 text-[#92918F] hover:text-[#F5F5F0]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Super Group Networks */}
        {superGroups.length > 0 && (
          <div className="mt-10 border-b border-white/8 pb-10">
            <p className="font-mono text-xs uppercase tracking-widest text-[#9878FF]">
              Super Group Networks
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {superGroups.map((sg) => (
                <Link
                  key={sg.id}
                  href={`/super-groups/${sg.slug}`}
                  className="group flex items-center gap-4 border border-white/10 bg-[#121116] p-4 transition-colors hover:border-[#9878FF]/60"
                >
                  {sg.logo_url ? (
                    <img
                      src={sg.logo_url}
                      alt={sg.name}
                      className="h-12 w-12 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#9878FF]/20 font-mono text-sm font-semibold text-[#9878FF]">
                      {sg.name[0]?.toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-[#F5F5F0] group-hover:text-[#9878FF]">
                      {sg.name}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-[#92918F]">
                      {sg.groups_used} group(s)
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#92918F] group-hover:text-[#9878FF]" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Groups List */}
        {loading ? (
          <div className="py-12 font-mono text-xs text-[#92918F]">
            Loading groups...
          </div>
        ) : groups.length === 0 ? (
          <div className="border-b border-white/8 py-14">
            <p className="text-lg font-medium text-[#F5F5F0]">
              No community groups found.
            </p>
            <p className="mt-1 text-sm text-[#92918F]">
              Start your own group or Super Group network from the dashboard.
            </p>
          </div>
        ) : (
          <div className="mt-8 divide-y divide-white/8 border-y border-white/8">
            {groups.map((g) => (
              <Link
                key={g.id}
                href={`/groups/${g.slug}`}
                className="group flex flex-col justify-between gap-5 py-6 transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center sm:px-3"
              >
                <div className="flex items-center gap-4">
                  {g.thumbnail_url || g.logo_url ? (
                    <img
                      src={g.thumbnail_url || g.logo_url || ""}
                      alt={g.name}
                      className="h-16 w-16 shrink-0 border border-white/10 object-cover"
                    />
                  ) : (
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center border border-white/10 bg-[#121116] font-mono text-lg font-semibold text-[#C4F05A]">
                      {g.name[0]?.toUpperCase()}
                    </span>
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
                      <span className="text-[#C4F05A]">{g.category}</span>
                      {g.super_group_name && (
                        <>
                          <span className="text-[#92918F]">•</span>
                          <span className="text-[#9878FF]">
                            {g.super_group_name}
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-1 text-xl font-semibold text-[#F5F5F0] group-hover:text-[#C4F05A]">
                      {g.name}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-[#92918F]">
                      {g.city && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {g.city}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Users className="h-3.5 w-3.5" />
                        {g.members_count} member(s)
                      </span>
                    </div>
                  </div>
                </div>

                <ArrowUpRight className="h-5 w-5 shrink-0 text-[#92918F] group-hover:text-[#C4F05A]" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function GroupsPage() {
  return (
    <Suspense
      fallback={<div className="min-h-[calc(100svh-5rem)] bg-[#09090B]" />}
    >
      <GroupsDirectoryContent />
    </Suspense>
  );
}
