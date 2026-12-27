"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarBlank,
  MapPin,
  UsersThree,
} from "@phosphor-icons/react";
import { BentoCard, StatusPill } from "@/components/ui/BentoPrimitives";

export interface PublicEvent {
  id: string;
  slug: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  city: string;
  category: string;
  isFree: boolean;
  startingPriceInr?: number;
  spotsRemaining?: number;
  thumbnailPreset?: string;
  thumbnailUrl?: string | null;
}

export default function UpcomingEventsSection({
  events,
}: {
  events: PublicEvent[];
}) {
  return (
    <section className="px-3 py-6 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
              Live Directory
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
              Upcoming Events
            </h2>
          </div>
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#18181B] hover:opacity-75"
          >
            <span>Browse all events</span>
            <ArrowRight size={15} weight="bold" />
          </Link>
        </div>

        {events.length === 0 ? (
          <BentoCard className="p-10 text-center">
            <p className="text-base font-semibold text-[#18181B]">
              No upcoming events published yet
            </p>
            <p className="mt-1 text-sm text-[#6B7280]">
              Be the first to host a free meetup or ticketed conference on Cuebase.
            </p>
            <Link
              href="/dashboard/events/new"
              className="mt-5 inline-flex h-11 items-center rounded-full bg-[#D4F65B] px-6 text-xs font-semibold text-[#18181B]"
            >
              Host Free Event
            </Link>
          </BentoCard>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {events.slice(0, 6).map((ev) => (
              <Link key={ev.id} href={`/events/${ev.slug}`} className="group">
                <BentoCard className="flex h-full flex-col justify-between p-5 transition-colors group-hover:border-[#18181B]/40">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <StatusPill tone="lavender">{ev.category}</StatusPill>
                      {ev.isFree ? (
                        <StatusPill tone="lime">Free</StatusPill>
                      ) : (
                        <StatusPill tone="charcoal">
                          {ev.startingPriceInr ? `₹${ev.startingPriceInr}` : "Paid"}
                        </StatusPill>
                      )}
                    </div>

                    <h3 className="mt-4 line-clamp-2 text-lg font-bold tracking-tight text-[#18181B]">
                      {ev.title}
                    </h3>
                    <p className="mt-1.5 text-xs font-medium text-[#6B7280] tabular-nums">
                      {ev.timeLabel}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-4 text-xs text-[#6B7280] tabular-nums">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#18181B]">
                      <CalendarBlank size={14} weight="duotone" />
                      {ev.dateLabel}
                    </span>

                    <span className="inline-flex items-center gap-1">
                      <MapPin size={14} />
                      <span>{ev.city || ev.venue || "Online"}</span>
                    </span>

                    {typeof ev.spotsRemaining === "number" && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#18181B]">
                        <UsersThree size={14} />
                        <span>{ev.spotsRemaining} left</span>
                      </span>
                    )}
                  </div>
                </BentoCard>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
