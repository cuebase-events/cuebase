"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Buildings,
  CalendarBlank,
  GlobeHemisphereWest,
  MagnifyingGlass,
  UsersThree,
} from "@phosphor-icons/react";
import { v1Fetch } from "@/lib/api";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";
import { WorldMapPins, type MapPinItem } from "@/components/WorldMapPins";

interface CommunityNetwork {
  id: string;
  name: string;
  slug: string;
  description: string;
  logo_url?: string | null;
  cover_url?: string | null;
  brand_color: string;
  total_groups: number;
  total_members: number;
  total_events: number;
  countries_covered: string[];
  groups: {
    id: string;
    name: string;
    slug: string;
    location: string;
    country?: string;
    latitude?: number | null;
    longitude?: number | null;
    members_count: number;
  }[];
}

export default function CommunitiesPage() {
  const [networks, setNetworks] = useState<CommunityNetwork[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    v1Fetch<CommunityNetwork[]>("/organizations?limit=20", {
      requireAuth: false,
    })
      .then(setNetworks)
      .catch(() => setNetworks([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return networks;
    return networks.filter(
      (n) =>
        n.name.toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q) ||
        n.countries_covered.some((c) => c.toLowerCase().includes(q))
    );
  }, [networks, query]);

  const totals = useMemo(() => {
    let groups = 0;
    let members = 0;
    let events = 0;
    const countries = new Set<string>();
    for (const n of networks) {
      groups += n.total_groups || n.groups.length;
      members += n.total_members || 0;
      events += n.total_events || 0;
      for (const c of n.countries_covered || []) {
        countries.add(c);
      }
    }
    return {
      networks: networks.length,
      groups,
      members,
      events,
      countries: countries.size,
    };
  }, [networks]);

  const mapPins = useMemo<MapPinItem[]>(() => {
    const list: MapPinItem[] = [];
    for (const n of filtered) {
      for (const g of n.groups) {
        if (typeof g.latitude === "number" && typeof g.longitude === "number") {
          list.push({
            id: g.id,
            name: g.name,
            slug: g.slug,
            location: g.location,
            country: g.country,
            members_count: g.members_count,
            latitude: g.latitude,
            longitude: g.longitude,
            networkName: n.name,
          });
        }
      }
    }
    return list;
  }, [filtered]);

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Hero & Network Stats Bento */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <BentoCard className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-8">
            <div>
              <StatusPill tone="lavender">
                <Buildings size={14} weight="duotone" />
                <span>Communities &amp; Networks</span>
              </StatusPill>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#18181B] sm:text-5xl">
                Multi-city &amp; global networks.
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-[#6B7280]">
                Explore organized networks connecting independent groups, members, and events across cities and countries.
              </p>
            </div>

            <div className="relative mt-6 max-w-md">
              <MagnifyingGlass
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6B7280]"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search networks or countries..."
                className="h-11 w-full rounded-full border border-[#E5E7EB] bg-[#F3F4F6] pl-11 pr-4 text-sm text-[#18181B] outline-none focus:border-[#18181B]"
              />
            </div>
          </BentoCard>

          <DarkAnchorCard className="flex flex-col justify-between p-7 lg:col-span-4">
            <StatusPill tone="lime">Platform Reach</StatusPill>
            <div className="mt-5 grid grid-cols-2 gap-4 tabular-nums">
              <div>
                <p className="text-2xl font-bold text-white">{totals.networks}</p>
                <p className="text-[11px] text-zinc-400">Networks</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{totals.groups}</p>
                <p className="text-[11px] text-zinc-400">Groups</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#D4F65A]">{totals.members}</p>
                <p className="text-[11px] text-zinc-400">Members</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{totals.countries}</p>
                <p className="text-[11px] text-zinc-400">Countries</p>
              </div>
            </div>
            <Link
              href="/dashboard/network"
              className="mt-6 inline-flex h-10 items-center justify-center rounded-full bg-[#D4F65A] px-5 text-xs font-bold text-[#18181B] transition-transform hover:scale-[1.01]"
            >
              Launch a Network
            </Link>
          </DarkAnchorCard>
        </div>

        {/* World Map of Pinned Network Groups */}
        {!loading && (
          <WorldMapPins
            mode="display"
            pins={mapPins}
            title="Global Network Communities Map"
          />
        )}

        {/* Networks Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-3xl border border-[#E5E7EB] bg-white"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <BentoCard className="p-12 text-center">
            <Buildings
              size={34}
              weight="duotone"
              className="mx-auto text-[#6B7280]"
            />
            <h2 className="mt-3 text-base font-bold text-[#18181B]">
              No community networks found
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Try a different search or launch the first Network from your dashboard.
            </p>
          </BentoCard>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((n) => (
              <Link
                key={n.id}
                href={`/network/${n.slug}`}
                className="group block"
              >
                <BentoCard className="flex h-full flex-col justify-between overflow-hidden transition-transform duration-150 group-hover:-translate-y-0.5">
                  <div>
                    <div className="relative h-32 w-full bg-[#18181B]">
                      {n.cover_url ? (
                        <img
                          src={n.cover_url}
                          alt={n.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <span className="text-3xl font-bold text-white/15">
                            {n.name.slice(0, 2).toUpperCase()}
                          </span>
                        </div>
                      )}
                      {n.logo_url && (
                        <img
                          src={n.logo_url}
                          alt={n.name}
                          className="absolute -bottom-5 left-6 h-12 w-12 rounded-2xl border-2 border-white bg-white object-cover shadow-sm"
                        />
                      )}
                    </div>

                    <div className={`p-6 ${n.logo_url ? "pt-8" : ""}`}>
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-lg font-bold tracking-tight text-[#18181B] group-hover:underline">
                          {n.name}
                        </h2>
                        <ArrowUpRight
                          size={16}
                          className="mt-1 shrink-0 text-[#6B7280] group-hover:text-[#18181B]"
                        />
                      </div>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#6B7280]">
                        {n.description || "Independent communities united under one network."}
                      </p>

                      {n.countries_covered.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {n.countries_covered.slice(0, 4).map((c) => (
                            <StatusPill
                              key={c}
                              tone="lavender"
                              className="px-2.5 py-0.5 text-[10px]"
                            >
                              <GlobeHemisphereWest size={11} />
                              {c}
                            </StatusPill>
                          ))}
                          {n.countries_covered.length > 4 && (
                            <StatusPill
                              tone="neutral"
                              className="px-2 py-0.5 text-[10px]"
                            >
                              +{n.countries_covered.length - 4}
                            </StatusPill>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 border-t border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 text-center text-xs tabular-nums">
                    <div>
                      <p className="font-bold text-[#18181B]">
                        {n.total_groups ?? n.groups.length}
                      </p>
                      <p className="text-[10px] text-[#6B7280]">Groups</p>
                    </div>
                    <div className="border-x border-[#E5E7EB]">
                      <p className="inline-flex items-center justify-center gap-1 font-bold text-[#18181B]">
                        <UsersThree size={12} weight="duotone" />
                        {n.total_members}
                      </p>
                      <p className="text-[10px] text-[#6B7280]">Members</p>
                    </div>
                    <div>
                      <p className="inline-flex items-center justify-center gap-1 font-bold text-[#18181B]">
                        <CalendarBlank size={12} weight="duotone" />
                        {n.total_events}
                      </p>
                      <p className="text-[10px] text-[#6B7280]">Events</p>
                    </div>
                  </div>
                </BentoCard>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
