"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { apiFetch, type EventManage } from "@/lib/api";

const ROLE_ALLOWANCE: Record<string, Set<string>> = {
  OWNER: new Set(["overview", "sessions", "attendees", "tickets", "checkin", "analytics", "certificates", "team", "builder", "settings"]),
  EVENT_MANAGEMENT: new Set(["overview", "sessions", "attendees", "tickets", "checkin", "analytics", "certificates", "team", "builder", "settings"]),
  TICKET_MANAGEMENT: new Set(["overview", "attendees", "tickets"]),
  ANALYTICS: new Set(["overview", "attendees", "analytics"]),
  ATTENDANCE: new Set(["overview", "attendees", "checkin"]),
};

function EventWorkspaceShellInner({
  eventId,
  children,
}: {
  eventId: string;
  children: (ctx: { event: EventManage; reload: () => Promise<void> }) => ReactNode;
}) {
  const pathname = usePathname();
  const [event, setEvent] = useState<EventManage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const data = await apiFetch<EventManage>(`/events/${eventId}/manage`);
      setEvent(data);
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
      <div className="space-y-4">
        <div className="h-6 w-32 animate-pulse bg-white/6" />
        <div className="h-10 w-72 animate-pulse bg-white/6" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="border-y border-white/8 py-12">
        <p className="text-red-300">{error || "Event not found"}</p>
        <Link
          href="/dashboard"
          className="mt-4 inline-flex items-center gap-2 text-sm text-[#C4F05A] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>
    );
  }

  const allowed = ROLE_ALLOWANCE[event.role] || ROLE_ALLOWANCE.ATTENDANCE;
  const base = `/dashboard/events/${event.id}`;

  const tabs = [
    { key: "overview", label: "Overview", href: base },
    { key: "sessions", label: "Sessions", href: `${base}/sessions` },
    { key: "attendees", label: "Attendees", href: `${base}/attendees` },
    ...(!event.is_free ? [{ key: "tickets", label: "Tickets & Coupons", href: `${base}/tickets` }] : []),
    { key: "checkin", label: "Check-In", href: `${base}/checkin` },
    { key: "analytics", label: "Analytics", href: `${base}/analytics` },
    { key: "certificates", label: "Certificates", href: `${base}/certificates` },
    { key: "team", label: "Team", href: `${base}/team` },
    { key: "builder", label: "Page Builder", href: `${base}/builder` },
    { key: "settings", label: "Settings", href: `${base}/settings` },
  ].filter((t) => allowed.has(t.key));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#92918F] hover:text-[#F5F5F0]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Events</span>
        </Link>

        <Link
          href={`/events/${event.slug}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[#C4F05A] hover:underline"
        >
          <span>Public Page</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-4">
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-wider">
          <span className="text-[#C4F05A]">{event.role}</span>
          <span className="text-[#92918F]">•</span>
          <span className="text-[#92918F]">{event.status}</span>
          <span className="text-[#92918F]">•</span>
          <span className="text-[#92918F]">
            {event.is_free
              ? event.has_extension_pack
                ? "FREE + EXTENSION PACK"
                : "FREE"
              : "PAID"}
          </span>
        </div>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#F5F5F0] sm:text-3xl">
          {event.title}
        </h1>
      </div>

      {/* Role-gated Tab Bar */}
      <nav className="mt-6 flex items-center gap-6 overflow-x-auto border-b border-white/8 pb-px">
        {tabs.map((tab) => {
          const isActive =
            tab.key === "overview"
              ? pathname === base
              : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.key}
              href={tab.href}
              className={`shrink-0 border-b-2 pb-3 text-sm transition-colors ${
                isActive
                  ? "border-[#C4F05A] font-medium text-[#F5F5F0]"
                  : "border-transparent text-[#92918F] hover:text-[#F5F5F0]"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-8">{children({ event, reload: load })}</div>
    </div>
  );
}

export function EventWorkspaceShell({
  eventId,
  children,
}: {
  eventId: string;
  children: (ctx: { event: EventManage; reload: () => Promise<void> }) => ReactNode;
}) {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse bg-white/4" />}>
      <EventWorkspaceShellInner eventId={eventId}>
        {children}
      </EventWorkspaceShellInner>
    </Suspense>
  );
}
