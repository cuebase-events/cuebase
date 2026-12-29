"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarBlank,
  Check,
  Copy,
  MapPin,
  Microphone,
  Plus,
  QrCode,
  Trash,
  UsersThree,
  Warning,
  X,
  XCircle,
} from "@phosphor-icons/react";
import { v1Fetch, type EventOut } from "@/lib/api";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";

interface OrganizerOverview {
  total_events: number;
  published_events: number;
  total_registrations: number;
  unique_attendees: number;
  attendance_rate_pct: number;
  ticket_revenue_paise: number;
  pending_team_invitations: number;
  active_volunteers: number;
  warnings: { event_id: string; event_title: string; message: string }[];
}

interface TeamInvitation {
  id: string;
  event_id: string;
  event_title: string;
  role: string;
  status: string;
}

export default function DashboardOverviewPage() {
  const [overview, setOverview] = useState<OrganizerOverview | null>(null);
  const [events, setEvents] = useState<EventOut[]>([]);
  const [invitations, setInvitations] = useState<TeamInvitation[]>([]);
  const [feeBps, setFeeBps] = useState<number>(450);
  const [filter, setFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT" | "CANCELLED">("ALL");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const [ov, evData, invs, subs, plans] = await Promise.all([
        v1Fetch<OrganizerOverview>("/organizer/overview"),
        v1Fetch<EventOut[]>("/events/me"),
        v1Fetch<TeamInvitation[]>("/events/team/invitations/me").catch(() => []),
        v1Fetch<{ plan_code: string; status: string }[]>("/subscriptions/me").catch(
          () => []
        ),
        v1Fetch<{ code: string; transaction_fee_bps: number }[]>(
          "/subscriptions/plans",
          { requireAuth: false }
        ).catch(() => []),
      ]);
      setOverview(ov);
      setEvents(evData);
      setInvitations(invs.filter((i) => i.status === "PENDING"));
      const activeSub = subs.find((s) => s.status === "ACTIVE");
      const activeCode = activeSub?.plan_code || "FREE";
      const matchedPlan = plans.find((p) => p.code === activeCode);
      if (matchedPlan) {
        setFeeBps(matchedPlan.transaction_fee_bps);
      } else {
        setFeeBps(activeCode === "NETWORK" ? 250 : activeCode === "ORGANIZER_PLUS" ? 300 : 450);
      }
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load organizer workspace");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleInvitation = async (id: string, action: "accept" | "decline") => {
    await v1Fetch(`/events/team/invitations/${id}/${action}`, { method: "POST" });
    await loadData();
  };

  const handlePublishToggle = async (ev: EventOut) => {
    const action = ev.status === "PUBLISHED" ? "unpublish" : "publish";
    await v1Fetch(`/events/${ev.id}/${action}`, { method: "POST" });
    await loadData();
  };

  const handleDuplicate = async (ev: EventOut) => {
    await v1Fetch(`/events/${ev.id}/duplicate`, { method: "POST" });
    await loadData();
  };

  const handleCancel = async (ev: EventOut) => {
    if (!window.confirm(`Cancel "${ev.title}"?`)) return;
    await v1Fetch(`/events/${ev.id}/cancel`, { method: "POST" });
    await loadData();
  };

  const handleDelete = async (ev: EventOut) => {
    if (!window.confirm(`Delete "${ev.title}"?`)) return;
    await v1Fetch(`/events/${ev.id}`, { method: "DELETE" });
    await loadData();
  };

  const filteredEvents = events.filter((ev) =>
    filter === "ALL" ? true : ev.status === filter
  );

  const freeRegs = events
    .filter((e) => e.is_free)
    .reduce((acc, e) => acc + (e.registered_count || 0), 0);
  const paidRegs = events
    .filter((e) => !e.is_free)
    .reduce((acc, e) => acc + (e.registered_count || 0), 0);
  const totalRegs = overview?.total_registrations ?? freeRegs + paidRegs;
  const freePct = totalRegs > 0 ? Math.round((freeRegs / totalRegs) * 100) : 0;
  const paidPct = totalRegs > 0 ? 100 - freePct : 0;

  const feePctLabel = (feeBps / 100).toFixed(1);
  const grossPaise = overview?.ticket_revenue_paise ?? 0;
  const netPaise = Math.round(grossPaise * (1 - feeBps / 10000));

  // Category breakdown (top 3)
  const catCounts = new Map<string, number>();
  events.forEach((ev) => {
    catCounts.set(ev.category, (catCounts.get(ev.category) || 0) + ev.registered_count);
  });
  const topCategories = Array.from(catCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  // Dot-matrix check-in velocity (7 cols x 5 rows = 35 cells)
  const attendanceRate = overview?.attendance_rate_pct ?? 0;
  const filledDots = Math.round((attendanceRate / 100) * 35);

  // Registrations over time (up to 7 recent events as bars)
  const seriesSource = events.slice(0, 7).reverse();
  const maxBar = Math.max(1, ...seriesSource.map((e) => e.registered_count || 0));

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#18181B]">
            Event Overview
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Real-time registrations, gate check-ins, and event operations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/venues"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#18181B] hover:border-[#18181B]/30"
          >
            <MapPin size={15} weight="duotone" />
            <span>Venues</span>
          </Link>
          <Link
            href="/dashboard/speakers"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#18181B] hover:border-[#18181B]/30"
          >
            <Microphone size={15} weight="duotone" />
            <span>Speakers</span>
          </Link>
          <Link
            href="/dashboard/groups"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#18181B] hover:border-[#18181B]/30"
          >
            <UsersThree size={15} weight="duotone" />
            <span>Groups</span>
          </Link>
          <Link
            href="/dashboard/events/new"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#D4F65B] px-5 text-xs font-semibold text-[#18181B] hover:opacity-90"
          >
            <Plus size={14} weight="bold" />
            <span>Create Event</span>
          </Link>
        </div>
      </div>

      {err && (
        <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {err}
        </div>
      )}

      {/* Pending Invitations */}
      {invitations.length > 0 && (
        <BentoCard className="border-[#D4F65B] bg-[#D4F65B]/15 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#18181B]">
            Pending Team Invitations ({invitations.length})
          </p>
          <div className="mt-3 space-y-2">
            {invitations.map((inv) => (
              <div
                key={inv.id}
                className="flex flex-col justify-between gap-2 rounded-2xl bg-white p-3.5 sm:flex-row sm:items-center"
              >
                <div className="text-xs">
                  <span className="font-bold text-[#18181B]">
                    {inv.event_title}
                  </span>{" "}
                  <span className="text-[#6B7280]">
                    · Role: {inv.role.replace("_", " ")}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleInvitation(inv.id, "accept")}
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-[#D4F65B] px-3.5 text-xs font-semibold text-[#18181B]"
                  >
                    <Check size={13} weight="bold" />
                    <span>Accept</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInvitation(inv.id, "decline")}
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-[#E5E7EB] px-3 text-xs font-semibold text-[#6B7280]"
                  >
                    <X size={13} />
                    <span>Decline</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </BentoCard>
      )}

      {/* Overview Bento Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="h-72 animate-pulse rounded-3xl bg-white lg:col-span-5" />
          <div className="h-72 animate-pulse rounded-3xl bg-white lg:col-span-3" />
          <div className="h-72 animate-pulse rounded-3xl bg-white lg:col-span-4" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left Wide White Card: Registration Breakdown */}
          <BentoCard className="flex flex-col justify-between p-6 lg:col-span-5 lg:row-span-2">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#18181B]">
                  Registration Breakdown
                </span>
                <StatusPill tone="lime" className="tabular-nums">
                  {overview?.total_events ?? 0} events
                </StatusPill>
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-bold tracking-tight text-[#18181B] tabular-nums">
                  {totalRegs}
                </span>
                <span className="text-xs font-medium text-[#6B7280]">
                  total registrations
                </span>
              </div>

              {/* Horizontal Stacked Progress Bar: Free vs Paid */}
              <div className="mt-5">
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#F3F4F6]">
                  <div
                    className="h-full bg-[#B7B1F2]"
                    style={{ width: `${freePct}%` }}
                  />
                  <div
                    className="h-full bg-[#18181B]"
                    style={{ width: `${paidPct}%` }}
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs text-[#6B7280] tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#B7B1F2]" />
                    Free ({freeRegs})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#18181B]" />
                    Paid ({paidRegs})
                  </span>
                </div>
              </div>
            </div>

            {/* 3 Horizontal Progress Bars for Top Categories */}
            <div className="mt-6 space-y-3.5 border-t border-[#E5E7EB] pt-5">
              {topCategories.length === 0 ? (
                <p className="text-xs text-[#6B7280]">
                  Category breakdown appears once events receive registrations.
                </p>
              ) : (
                topCategories.map(([cat, count], idx) => {
                  const pct =
                    totalRegs > 0 ? Math.round((count / totalRegs) * 100) : 0;
                  const barColor =
                    idx === 0
                      ? "bg-[#B7B1F2]"
                      : idx === 1
                        ? "bg-[#18181B]"
                        : "bg-[#D4F65B]";
                  return (
                    <div key={cat}>
                      <div className="flex items-center justify-between text-xs tabular-nums">
                        <span className="font-semibold text-[#18181B]">
                          {cat}
                        </span>
                        <span className="font-semibold text-[#6B7280]">
                          {pct}% ({count})
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F3F4F6]">
                        <div
                          className={`h-full rounded-full ${barColor}`}
                          style={{ width: `${Math.max(pct, 4)}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </BentoCard>

          {/* Center Stacked White Cards: Checked In + Net Revenue */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-1">
            <BentoCard className="flex flex-col justify-between p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7280]">
                  <QrCode size={15} weight="duotone" />
                  <span>Checked In</span>
                </span>
                <StatusPill tone="lime" className="tabular-nums">
                  {attendanceRate.toFixed(0)}%
                </StatusPill>
              </div>
              <div className="mt-4">
                <p className="text-3xl font-bold tracking-tight text-[#18181B] tabular-nums">
                  {overview?.unique_attendees ?? 0}{" "}
                  <span className="text-base font-medium text-[#6B7280]">
                    / {totalRegs}
                  </span>
                </p>
                <p className="mt-1 text-xs text-[#6B7280] tabular-nums">
                  {overview?.active_volunteers ?? 0} active volunteers
                </p>
              </div>
            </BentoCard>

            <BentoCard className="flex flex-col justify-between p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6B7280]">
                  Net Revenue
                </span>
                <StatusPill tone="neutral">After {feePctLabel}% fee</StatusPill>
              </div>
              <div className="mt-4">
                <p className="text-3xl font-bold tracking-tight text-[#18181B] tabular-nums">
                  ₹{(netPaise / 100).toFixed(0)}
                </p>
                <p className="mt-1 text-xs text-[#6B7280] tabular-nums">
                  Gross ₹{(grossPaise / 100).toFixed(0)}
                </p>
              </div>
            </BentoCard>
          </div>

          {/* Right White Card: Check-in Velocity Dot-Matrix */}
          <BentoCard className="flex flex-col justify-between p-6 lg:col-span-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#18181B]">
                Check-in Velocity
              </span>
              <StatusPill tone="lime" className="tabular-nums">
                {attendanceRate.toFixed(0)}% rate
              </StatusPill>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-2">
              {Array.from({ length: 35 }).map((_, idx) => {
                const active = idx < filledDots;
                return (
                  <span
                    key={idx}
                    className={`h-4 w-4 rounded-full ${
                      active ? "bg-[#B7B1F2]" : "bg-[#F3F4F6]"
                    }`}
                  />
                );
              })}
            </div>

            <p className="mt-4 text-xs text-[#6B7280]">
              Checkpoint verification density across active events.
            </p>
          </BentoCard>

          {/* Bottom-Right Dark Charcoal Anchor Card: Registrations Over Time */}
          <DarkAnchorCard className="flex flex-col justify-between p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-bold text-white">
                  Registrations by Event
                </span>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Recent events · Peak highlighted in lavender · Latest in lime
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-[#D4F65B] tabular-nums">
                {overview?.published_events ?? 0} live
              </span>
            </div>

            <div className="mt-6 flex h-32 items-end gap-3">
              {seriesSource.length === 0 ? (
                <p className="text-xs text-zinc-400">
                  Create an event to track registration activity.
                </p>
              ) : (
                seriesSource.map((ev, idx) => {
                  const isLatest = idx === seriesSource.length - 1;
                  const isPeak =
                    ev.registered_count === maxBar &&
                    ev.registered_count > 0 &&
                    !isLatest;
                  const pct = Math.max(
                    16,
                    Math.round(((ev.registered_count || 0) / maxBar) * 100)
                  );
                  return (
                    <div
                      key={ev.id}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <div className="flex h-24 w-full items-end">
                        <div
                          className={`w-full rounded-xl ${
                            isLatest
                              ? "bg-[#D4F65B]"
                              : isPeak
                                ? "bg-[#B7B1F2]"
                                : "bar-striped"
                          }`}
                          style={{ height: `${pct}%` }}
                          title={`${ev.title}: ${ev.registered_count}`}
                        />
                      </div>
                      <span className="w-full truncate text-center text-[10px] text-zinc-400 tabular-nums">
                        {ev.title.slice(0, 6)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </DarkAnchorCard>
        </div>
      )}

      {/* Operational Warnings */}
      {overview && overview.warnings.length > 0 && (
        <BentoCard className="p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#18181B]">
            <Warning size={16} weight="duotone" />
            <span>Operational Attention ({overview.warnings.length})</span>
          </div>
          <div className="mt-3 divide-y divide-[#E5E7EB]">
            {overview.warnings.slice(0, 4).map((w, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between py-2.5 text-xs"
              >
                <span className="text-[#6B7280]">
                  <strong className="text-[#18181B]">{w.event_title}:</strong>{" "}
                  {w.message}
                </span>
                <Link
                  href={`/dashboard/events/${w.event_id}`}
                  className="font-semibold text-[#18181B] underline"
                >
                  Open
                </Link>
              </div>
            ))}
          </div>
        </BentoCard>
      )}

      {/* Events List */}
      <BentoCard className="p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-[#E5E7EB] pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <CalendarBlank size={18} weight="duotone" />
            <h2 className="text-lg font-bold tracking-tight text-[#18181B]">
              Your Events ({filteredEvents.length})
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "PUBLISHED", "DRAFT", "CANCELLED"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  filter === f
                    ? "bg-[#18181B] text-white"
                    : "bg-[#F3F4F6] text-[#6B7280] hover:text-[#18181B]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-semibold text-[#18181B]">
              No events in this filter
            </p>
            <Link
              href="/dashboard/events/new"
              className="mt-4 inline-flex h-10 items-center rounded-full bg-[#D4F65B] px-5 text-xs font-semibold text-[#18181B]"
            >
              Create Your First Event
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#E5E7EB]">
            {filteredEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/dashboard/events/${ev.id}`}
                      className="text-base font-bold text-[#18181B] hover:underline"
                    >
                      {ev.title}
                    </Link>
                    <StatusPill
                      tone={
                        ev.status === "PUBLISHED"
                          ? "lime"
                          : ev.status === "DRAFT"
                            ? "lavender"
                            : "charcoal"
                      }
                      className="px-2.5 py-0.5 text-[10px]"
                    >
                      {ev.status}
                    </StatusPill>
                  </div>
                  <p className="mt-1 text-xs text-[#6B7280] tabular-nums">
                    {new Date(ev.start_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    · {ev.registered_count} registered ·{" "}
                    {ev.is_free ? "Free" : "Paid"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/dashboard/events/${ev.id}`}
                    className="inline-flex h-8 items-center rounded-full bg-[#18181B] px-3.5 text-xs font-semibold text-white"
                  >
                    Manage
                  </Link>
                  <button
                    type="button"
                    onClick={() => handlePublishToggle(ev)}
                    className="inline-flex h-8 items-center rounded-full border border-[#E5E7EB] px-3 text-xs font-semibold text-[#18181B] hover:border-[#18181B]/40"
                  >
                    {ev.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(ev)}
                    title="Duplicate"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] text-[#6B7280] hover:text-[#18181B]"
                  >
                    <Copy size={14} />
                  </button>
                  <Link
                    href={`/events/${ev.slug}`}
                    title="Public Page"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] text-[#6B7280] hover:text-[#18181B]"
                  >
                    <ArrowUpRight size={14} />
                  </Link>
                  {ev.status !== "CANCELLED" && (
                    <button
                      type="button"
                      onClick={() => handleCancel(ev)}
                      title="Cancel Event"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] text-[#6B7280] hover:text-amber-600"
                    >
                      <XCircle size={14} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(ev)}
                    title="Delete Event"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] text-[#6B7280] hover:text-red-600"
                  >
                    <Trash size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </BentoCard>
    </div>
  );
}
