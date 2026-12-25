"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { v1Fetch, type EventOut } from "@/lib/api";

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
      <div className="border-y border-border p-8">
        <p className="text-[#FF6B6B]">{error || "Event not found"}</p>
        <Link
          href="/dashboard"
          className="mt-4 inline-flex items-center gap-2 text-sm text-[#7C3AED] hover:underline dark:text-[#9878FF]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>
    );
  }

  const perms = new Set(access?.permissions || ["*"]);
  const isOwner = !access || access.role === "OWNER" || perms.has("*");
  const isVolunteer = access?.role === "VOLUNTEER";
  const has = (p: string) => isOwner || perms.has(p);

  const base = `/dashboard/events/${event.id}`;
  const tabs = [
    { key: "overview", label: "Overview", href: base, show: true },
    { key: "attendees", label: "Registrations & Attendees", href: `${base}/attendees`, show: !isVolunteer && (has("manage_attendees") || has("manage_registrations")) },
    { key: "tickets", label: "Tickets", href: `${base}/tickets`, show: !event.is_free && !isVolunteer && has("manage_tickets") },
    { key: "venues", label: "Venues", href: `${base}/venues`, show: !isVolunteer && has("manage_venues") },
    { key: "sessions", label: "Sessions", href: `${base}/sessions`, show: !isVolunteer && has("manage_sessions") },
    { key: "checkpoints", label: "Checkpoints", href: `${base}/checkpoints`, show: !isVolunteer && has("manage_checkpoints") },
    { key: "checkin", label: "Attendance & QR", href: `${base}/checkin`, show: has("scan_qr") || has("manage_checkin") || has("view_attendance") },
    { key: "team", label: "Team", href: `${base}/team`, show: isOwner || has("manage_team") },
    { key: "volunteers", label: "Volunteers", href: `${base}/volunteers`, show: isVolunteer || has("manage_volunteers") || has("assign_volunteers") },
    { key: "analytics", label: "Analytics", href: `${base}/analytics`, show: !isVolunteer && has("view_analytics") },
    { key: "settings", label: "Settings", href: `${base}/settings`, show: isOwner || has("edit_event") },
  ].filter((t) => t.show);

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Events</span>
        </Link>

        <Link
          href={`/events/${event.slug}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[#7C3AED] hover:underline dark:text-[#9878FF]"
        >
          <span>View Public Page</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#7C3AED] dark:text-[#9878FF]">
            {event.status} · {event.visibility}
            {access ? ` · ${access.role}` : ""}
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold text-foreground sm:text-3xl">
            {event.title}
          </h1>
        </div>
      </div>

      <nav className="mt-6 flex items-center gap-5 overflow-x-auto border-b border-border">
        {tabs.map((tab) => {
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.key}
              href={tab.href}
              className={`shrink-0 border-b-2 pb-3 font-mono text-xs uppercase tracking-wider transition-colors ${
                active
                  ? "border-[#7C3AED] font-semibold text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-8">{children({ event, access, reload: load })}</div>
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
