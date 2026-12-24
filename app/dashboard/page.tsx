"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import {
  apiFetch,
  type EventManage,
  type Speaker,
  type Venue,
} from "@/lib/api";

export default function DashboardOverviewPage() {
  const [events, setEvents] = useState<EventManage[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const [evData, vData, spData] = await Promise.all([
          apiFetch<EventManage[]>("/dashboard/events"),
          apiFetch<Venue[]>("/venues"),
          apiFetch<Speaker[]>("/speakers"),
        ]);
        if (!active) return;
        setEvents(evData);
        setVenues(vData);
        setSpeakers(spData);
      } catch {
        // leave empty on error
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const totalRegistrations = events.reduce(
    (sum, ev) => sum + ev.registrations_count,
    0
  );

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 border-b border-white/8 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C4F05A]">
            Dashboard
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#F5F5F0]">
            Your Events
          </h1>
        </div>

        <Link
          href="/dashboard/events/new"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#C4F05A] px-5 text-sm font-semibold text-black transition-colors hover:bg-[#A5D94B] hover:text-black"
        >
          <Plus className="h-4 w-4 text-black" />
          <span>Create Event</span>
        </Link>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 divide-x divide-white/8 border-b border-white/8 sm:grid-cols-4">
        <div className="py-5 pr-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Events
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-[#F5F5F0]">
            {events.length}
          </p>
        </div>
        <div className="px-4 py-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Registrations
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-[#C4F05A]">
            {totalRegistrations}
          </p>
        </div>
        <div className="border-t border-white/8 py-5 pr-4 sm:border-t-0 sm:px-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Venues
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-[#F5F5F0]">
            {venues.length}
          </p>
        </div>
        <div className="border-t border-white/8 py-5 pl-4 sm:border-t-0">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Speakers
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-[#F5F5F0]">
            {speakers.length}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="divide-y divide-white/8 border-b border-white/8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="py-6">
              <div className="h-5 w-56 animate-pulse bg-white/6" />
              <div className="mt-2 h-4 w-40 animate-pulse bg-white/4" />
            </div>
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="border-b border-white/8 py-14">
          <p className="text-lg font-medium text-[#F5F5F0]">
            No events yet.
          </p>
          <p className="mt-1 text-sm text-[#92918F]">
            Create your first free or paid event, or accept a volunteer invite
            to start managing check-ins.
          </p>
          <Link
            href="/dashboard/events/new"
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#C4F05A] px-6 text-sm font-semibold text-black hover:bg-[#A5D94B] hover:text-black"
          >
            <Plus className="h-4 w-4 text-black" />
            <span>Create Event</span>
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-white/8 border-b border-white/8">
          {events.map((ev) => (
            <Link
              key={ev.id}
              href={`/dashboard/events/${ev.id}`}
              className="group flex flex-col justify-between gap-4 py-6 transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center sm:px-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-wider">
                  <span className="text-[#C4F05A]">{ev.role}</span>
                  <span className="text-[#92918F]">•</span>
                  <span className="text-[#92918F]">{ev.status}</span>
                  <span className="text-[#92918F]">•</span>
                  <span className="text-[#92918F]">
                    {ev.is_free ? "FREE" : "PAID"}
                  </span>
                </div>
                <h2 className="mt-1.5 truncate text-xl font-semibold text-[#F5F5F0] group-hover:text-[#C4F05A]">
                  {ev.title}
                </h2>
                <p className="mt-1 font-mono text-xs text-[#92918F]">
                  {ev.start_date} · {ev.start_time} · {ev.venue_name || "Venue TBA"}
                </p>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-left sm:text-right">
                  <p className="font-mono text-sm font-semibold text-[#F5F5F0]">
                    {ev.registrations_count} / {ev.max_capacity}
                  </p>
                  <p className="font-mono text-[11px] text-[#92918F]">
                    {ev.checked_in_count} checked in
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#92918F] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C4F05A]" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
