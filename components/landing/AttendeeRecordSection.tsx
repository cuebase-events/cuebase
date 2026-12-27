"use client";

import Link from "next/link";
import {
  ArrowRight,
  Buildings,
  DoorOpen,
  Stack,
  RocketLaunch,
  UsersThree,
} from "@phosphor-icons/react";
import type { GroupOut } from "@/lib/api";
import type { PublicOrganization } from "@/lib/events";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";

export default function AttendeeRecordSection({
  groups,
  networks,
}: {
  groups: GroupOut[];
  networks: PublicOrganization[];
}) {
  return (
    <section className="px-3 py-6 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-10">
        {/* Top Groups */}
        <div>
          <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Communities
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
                Top Groups
              </h2>
            </div>
            <Link
              href="/groups"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#18181B] hover:opacity-75"
            >
              <span>Browse all groups</span>
              <ArrowRight size={14} weight="bold" />
            </Link>
          </div>

          {groups.length === 0 ? (
            <BentoCard className="p-8 text-center">
              <p className="text-sm font-semibold text-[#18181B]">
                No public groups yet
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                Create a community group to bring attendees together.
              </p>
            </BentoCard>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {groups.slice(0, 4).map((g) => (
                <Link key={g.id} href={`/groups/${g.slug}`} className="group">
                  <BentoCard className="flex h-full flex-col justify-between p-5 transition-colors group-hover:border-[#18181B]/40">
                    <div>
                      <StatusPill tone="lavender">{g.category}</StatusPill>
                      <h3 className="mt-3 text-base font-bold tracking-tight text-[#18181B]">
                        {g.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-[#6B7280]">
                        {g.description}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-xs text-[#6B7280] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <DoorOpen size={13} />
                        <span>{g.location}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#18181B]">
                        <UsersThree size={13} />
                        <span>{g.members_count}</span>
                      </span>
                    </div>
                  </BentoCard>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Top Networks */}
        <div>
          <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Multi-Community Organizations
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
                Top Networks
              </h2>
            </div>
            <Link
              href="/host"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#18181B] hover:opacity-75"
            >
              <span>Launch a Network</span>
              <ArrowRight size={14} weight="bold" />
            </Link>
          </div>

          {networks.length === 0 ? (
            <BentoCard className="p-8 text-center">
              <p className="text-sm font-semibold text-[#18181B]">
                No public networks listed yet
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                Organizations running multiple independent groups appear here.
              </p>
            </BentoCard>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {networks.slice(0, 4).map((net) => {
                const totalMembers = net.groups.reduce(
                  (acc, g) => acc + (g.members_count || 0),
                  0
                );
                return (
                  <BentoCard
                    key={net.id}
                    className="flex h-full flex-col justify-between p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#18181B]">
                          <span
                            className="h-3 w-3 rounded-full border border-[#E5E7EB]"
                            style={{ backgroundColor: net.brand_color }}
                          />
                          <Buildings size={14} weight="duotone" />
                          <span>Network</span>
                        </span>
                        <StatusPill tone="lime" className="tabular-nums">
                          {net.groups.length} groups
                        </StatusPill>
                      </div>
                      <h3 className="mt-3 text-base font-bold tracking-tight text-[#18181B]">
                        {net.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-[#6B7280]">
                        {net.description ||
                          "Multi-chapter community network on Cuebase."}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-xs text-[#6B7280] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Stack size={13} />
                        <span>{net.groups.length} chapters</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#18181B]">
                        <UsersThree size={13} />
                        <span>{totalMembers}</span>
                      </span>
                    </div>
                  </BentoCard>
                );
              })}
            </div>
          )}
        </div>

        {/* Dedicated Organizer CTA Strip -> /host */}
        <DarkAnchorCard className="flex flex-col justify-between gap-6 p-7 sm:flex-row sm:items-center sm:p-9">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D4F65B]">
              <RocketLaunch size={15} weight="duotone" />
              <span>For Event Organizers</span>
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Hosting an event or building a community?
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-zinc-400">
              See everything Cuebase offers for organizers—reusable venues &amp; speakers, Razorpay ticketing, 4 volunteer permission levels, and live QR check-ins.
            </p>
          </div>
          <Link
            href="/host"
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#D4F65B] px-6 text-sm font-bold text-[#18181B] hover:opacity-90"
          >
            <span>Explore Organizer Tools</span>
            <ArrowRight size={15} weight="bold" />
          </Link>
        </DarkAnchorCard>
      </div>
    </section>
  );
}
