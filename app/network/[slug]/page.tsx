"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Buildings,
  Globe,
  MapPin,
  UsersThree,
} from "@phosphor-icons/react";
import { v1Fetch } from "@/lib/api";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";
import { WorldMapPins, type MapPinItem } from "@/components/WorldMapPins";

interface NetworkGroupBrief {
  id: string;
  name: string;
  slug: string;
  location: string;
  country?: string;
  latitude?: number | null;
  longitude?: number | null;
  members_count: number;
}

interface OrganizationPublic {
  id: string;
  name: string;
  slug: string;
  description: string;
  logo_url?: string | null;
  cover_url?: string | null;
  brand_color: string;
  custom_domain?: string | null;
  total_groups?: number;
  total_members?: number;
  total_events?: number;
  countries_covered?: string[];
  groups: NetworkGroupBrief[];
}

function PublicNetworkContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const [org, setOrg] = useState<OrganizationPublic | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    v1Fetch<OrganizationPublic>(`/organizations/${slug}`, { requireAuth: false })
      .then(setOrg)
      .catch((e: unknown) =>
        setErr(e instanceof Error ? e.message : "Network not found")
      )
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-10 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-48 animate-pulse rounded-3xl bg-white" />
          <div className="h-64 animate-pulse rounded-3xl bg-white" />
        </div>
      </div>
    );
  }

  if (err || !org) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-4 py-20">
        <BentoCard className="mx-auto max-w-xl p-10 text-center">
          <StatusPill tone="lavender">Cuebase Network</StatusPill>
          <h1 className="mt-4 text-2xl font-bold text-[#18181B]">
            {err || "Network not found"}
          </h1>
          <Link
            href="/groups"
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-[#18181B] px-5 text-xs font-semibold text-white"
          >
            <ArrowLeft size={14} />
            Explore Communities
          </Link>
        </BentoCard>
      </div>
    );
  }

  const totalMembers = org.groups.reduce((acc, g) => acc + g.members_count, 0);
  const mapPins: MapPinItem[] = org.groups
    .filter(
      (g): g is NetworkGroupBrief & { latitude: number; longitude: number } =>
        typeof g.latitude === "number" && typeof g.longitude === "number"
    )
    .map((g) => ({
      id: g.id,
      name: g.name,
      slug: g.slug,
      location: g.location,
      country: g.country,
      members_count: g.members_count,
      latitude: g.latitude,
      longitude: g.longitude,
      networkName: org.name,
    }));

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-6xl space-y-6">
        <Link
          href="/groups"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B] hover:text-[#18181B]"
        >
          <ArrowLeft size={14} />
          All Communities
        </Link>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <BentoCard className="p-7 sm:p-9 lg:col-span-8">
            <StatusPill tone="lavender">
              <Buildings size={14} weight="duotone" />
              <span>Community Network</span>
            </StatusPill>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#18181B] sm:text-5xl">
              {org.name}
            </h1>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#52525B]">
              {org.description || "An independent network of communities on Cuebase."}
            </p>
            {org.custom_domain && (
              <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#18181B]">
                <Globe size={14} />
                {org.custom_domain}
              </p>
            )}
          </BentoCard>

          <DarkAnchorCard className="flex flex-col justify-between p-7 lg:col-span-4">
            <StatusPill tone="lime">Network Stats</StatusPill>
            <div className="mt-6 grid grid-cols-2 gap-4 tabular-nums">
              <div>
                <p className="text-3xl font-bold text-white">
                  {org.total_groups ?? org.groups.length}
                </p>
                <p className="text-xs text-zinc-400">Groups</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-[#D4F65A]">
                  {org.total_members ?? totalMembers}
                </p>
                <p className="text-xs text-zinc-400">Members</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-white">
                  {org.total_events ?? 0}
                </p>
                <p className="text-xs text-zinc-400">Events</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-white">
                  {org.countries_covered?.length ?? 0}
                </p>
                <p className="text-xs text-zinc-400">Countries</p>
              </div>
            </div>
          </DarkAnchorCard>
        </div>

        {mapPins.length > 0 && (
          <WorldMapPins
            mode="display"
            pins={mapPins}
            title={`${org.name} — Group Locations`}
          />
        )}

        <BentoCard className="p-6 sm:p-8">
          <h2 className="text-lg font-bold tracking-tight text-[#18181B]">
            Communities under {org.name} ({org.groups.length})
          </h2>

          {org.groups.length === 0 ? (
            <p className="mt-4 text-xs text-[#6B7280]">
              No communities linked to this network yet.
            </p>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {org.groups.map((g) => (
                <Link
                  key={g.id}
                  href={`/groups/${g.slug}`}
                  className="group rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-5 transition-colors hover:border-[#18181B]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-[#18181B] group-hover:underline">
                      {g.name}
                    </h3>
                    <ArrowUpRight size={16} className="shrink-0 text-[#52525B]" />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-[#52525B] tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={13} />
                      {g.location || "Global"}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#18181B]">
                      <UsersThree size={13} weight="duotone" />
                      {g.members_count} members
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </BentoCard>
      </div>
    </div>
  );
}

export default function PublicNetworkPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3F4F6]" />}>
      <PublicNetworkContent />
    </Suspense>
  );
}
