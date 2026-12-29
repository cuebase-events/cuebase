"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "@phosphor-icons/react";
import { v1Fetch, type EventOut } from "@/lib/api";
import { BentoCard, StatusPill } from "@/components/ui/BentoPrimitives";

export interface EventMyAccess {
  event_id: string;
  role: "OWNER" | "EVENT_MANAGER" | "VOLUNTEER";
  permissions: string[];
  assigned_venue_ids: string[];
  assigned_session_ids: string[];
  assigned_checkpoint_ids: string[];
}

function EventWorkspaceShellInner({
  eventId,
  children,
}: {
  eventId: string;
  children: (ctx: {
    event: EventOut;
    access: EventMyAccess | null;
    reload: () => Promise<void>;
  }) => ReactNode;
}) {
  const pathname = usePathname();
  const [event, setEvent] = useState<EventOut | null>(null);
  const [access, setAccess] = useState<EventMyAccess | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const [data, acc] = await Promise.all([
        v1Fetch<EventOut>(`/events/manage/${eventId}`),
        v1Fetch<EventMyAccess>(`/events/${eventId}/access/me`).catch(() => null),
      ]);
      setEvent(data);
      setAccess(acc);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load event");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  if (loading) {
    return (
      <div className="space-y-4 p-8">
        <div className="h-6 w-32 animate-pulse bg-muted" />
        <div className="h-10 w-72 animate-pulse bg-muted" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <BentoCard className="p-8">
        <p className="text-sm font-semibold text-red-600">
          {error || "Event not found"}
        </p>
        <Link
          href="/dashboard"
          className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#18181B] underline"
        >
          <ArrowLeft size={14} />
          <span>Back to Dashboard</span>
        </Link>
      </BentoCard>
    );
  }

  const perms = new Set(access?.permissions || ["*"]);
  const isOwner = !access || access.role === "OWNER" || perms.has("*");
  const isVolunteer = access?.role === "VOLUNTEER";
  const has = (p: string) => isOwner || perms.has(p);

  const base = `/dashboard/events/${event.id}`;
  const tabs = isVolunteer
    ? [
        {
          key: "checkin",
          label: "Attendance & QR",
          href: `${base}/checkin`,
          show: true,
        },
      ]
    : [
        { key: "overview", label: "Overview", href: base, show: true },
        { key: "attendees", label: "Registrations & Attendees", href: `${base}/attendees`, show: has("manage_attendees") || has("manage_registrations") },
        { key: "tickets", label: "Tickets", href: `${base}/tickets`, show: !event.is_free && has("manage_tickets") },
        { key: "venues", label: "Venues", href: `${base}/venues`, show: has("manage_venues") },
        { key: "sessions", label: "Sessions", href: `${base}/sessions`, show: has("manage_sessions") },
        { key: "checkpoints", label: "Checkpoints", href: `${base}/checkpoints`, show: has("manage_checkpoints") },
        { key: "checkin", label: "Attendance & QR", href: `${base}/checkin`, show: has("scan_qr") || has("manage_checkin") || has("view_attendance") },
        { key: "team", label: "Team", href: `${base}/team`, show: isOwner || has("manage_team") },
        { key: "volunteers", label: "Volunteers", href: `${base}/volunteers`, show: has("manage_volunteers") || has("assign_volunteers") },
        { key: "analytics", label: "Analytics", href: `${base}/analytics`, show: has("view_analytics") },
        { key: "settings", label: "Settings", href: `${base}/settings`, show: isOwner || has("edit_event") },
      ].filter((t) => t.show);

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex h-9 items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#18181B] hover:border-[#18181B]/30"
        >
          <ArrowLeft size={14} />
          <span>All Events</span>
        </Link>

        <Link
          href={`/events/${event.slug}`}
          target="_blank"
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#18181B] px-4 text-xs font-semibold text-white"
        >
          <span>View Public Page</span>
          <ArrowUpRight size={14} weight="bold" />
        </Link>
      </div>

      <BentoCard className="p-6">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill tone={event.status === "PUBLISHED" ? "lime" : "lavender"}>
            {event.status}
          </StatusPill>
          <StatusPill tone="neutral">{event.visibility}</StatusPill>
          {access && <StatusPill tone="charcoal">{access.role}</StatusPill>}
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
          {event.title}
        </h1>

        <nav className="mt-5 flex items-center gap-2 overflow-x-auto border-t border-[#E5E7EB] pt-4">
          {tabs.map((tab) => {
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.key}
                href={tab.href}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#18181B] text-white"
                    : "bg-[#F3F4F6] text-[#6B7280] hover:text-[#18181B]"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </BentoCard>

      <div>{children({ event, access, reload: load })}</div>
    </div>
  );
}

export function EventWorkspaceShell({
  eventId,
  children,
}: {
  eventId: string;
  children: (ctx: {
    event: EventOut;
    access: EventMyAccess | null;
    reload: () => Promise<void>;
  }) => ReactNode;
}) {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse bg-muted" />}>
      <EventWorkspaceShellInner eventId={eventId}>
        {children}
      </EventWorkspaceShellInner>
    </Suspense>
  );
}
