"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Building2,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Plus,
  Trash2,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { v1Fetch, type EventOut } from "@/lib/api";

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
  const [filter, setFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT" | "CANCELLED">("ALL");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const [ov, evData, invs] = await Promise.all([
        v1Fetch<OrganizerOverview>("/organizer/overview"),
        v1Fetch<EventOut[]>("/events/me"),
        v1Fetch<TeamInvitation[]>("/events/team/invitations/me").catch(() => []),
      ]);
      setOverview(ov);
      setEvents(evData);
      setInvitations(invs.filter((i) => i.status === "PENDING"));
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
    if (!window.confirm(`Delete "${ev.title}" permanently?`)) return;
    await v1Fetch(`/events/${ev.id}`, { method: "DELETE" });
    await loadData();
  };

  const visibleEvents = events.filter(
    (e) => filter === "ALL" || e.status === filter
  );

  return (
    <div className="px-6 py-8 lg:px-10 lg:py-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF]">
            Organizer Workspace
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Operations Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor registrations, coordinate teams, manage checkpoints, and run live events.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/dashboard/groups"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-surface px-4 text-xs font-semibold text-foreground hover:border-[#7C3AED]"
          >
            <Users className="h-3.5 w-3.5 text-[#2EC4B6]" />
            <span>Communities</span>
          </Link>
          <Link
            href="/dashboard/events/new"
            className="crayon-btn inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#7C3AED] px-5 text-xs font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            <span>Create Event</span>
          </Link>
        </div>
      </div>

      {/* Top KPI Row */}
      {overview && (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
          {[
            ["Total Events", overview.total_events, "text-foreground"],
            ["Published", overview.published_events, "text-[#7C3AED] dark:text-[#9878FF]"],
            ["Registrations", overview.total_registrations, "text-foreground"],
            ["Unique Attendees", overview.unique_attendees, "text-[#2EC4B6]"],
            ["Attendance Rate", `${overview.attendance_rate_pct}%`, "text-foreground"],
            ["Ticket Revenue", `₹${(overview.ticket_revenue_paise / 100).toLocaleString("en-IN")}`, "text-foreground"],
          ].map(([label, val, cls]) => (
            <div
              key={String(label)}
              className="rounded-xl border border-border bg-surface p-5"
            >
              <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                {label}
              </p>
              <p className={`mt-2 font-display text-3xl font-bold ${cls}`}>
                {val}
              </p>
            </div>
          ))}
        </div>
      )}

      {err && (
        <div className="mt-6 rounded-xl border border-[#FF6B6B]/40 bg-[#FF6B6B]/10 px-4 py-3 text-xs text-[#FF6B6B]">
          {err}
        </div>
      )}

      {/* Main 2-Column Dashboard Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-12">
        {/* Left 8 cols: Managed Events Table */}
        <section className="xl:col-span-8">
          <div className="rounded-xl border border-border bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4">
              <h2 className="font-display text-lg font-bold text-foreground">
                Managed Events ({visibleEvents.length})
              </h2>
              <div className="flex gap-1.5 font-mono text-xs">
                {(["ALL", "PUBLISHED", "DRAFT", "CANCELLED"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setFilter(st)}
                    className={`rounded-lg px-3 py-1.5 ${
                      filter === st
                        ? "bg-[#7C3AED] font-semibold text-white"
                        : "border border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="space-y-3 p-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 animate-pulse rounded-lg bg-muted" />
                ))}
              </div>
            ) : visibleEvents.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <Calendar className="mx-auto h-8 w-8 text-muted-foreground" />
                <p className="mt-3 text-base font-semibold text-foreground">
                  No events in this view
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Create a standalone event or host one inside a community.
                </p>
                <Link
                  href="/dashboard/events/new"
                  className="crayon-btn mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-[#7C3AED] px-6 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Create Event</span>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {visibleEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-col justify-between gap-4 px-6 py-5 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
                        <span
                          className={
                            ev.status === "PUBLISHED"
                              ? "font-semibold text-[#2EC4B6]"
                              : ev.status === "CANCELLED"
                                ? "font-semibold text-[#FF6B6B]"
                                : "text-muted-foreground"
                          }
                        >
                          {ev.status}
                        </span>
                        <span className="text-muted-foreground/40">·</span>
                        <span className="text-[#7C3AED] dark:text-[#9878FF]">
                          {ev.group ? ev.group.name : "Standalone"}
                        </span>
                        <span className="text-muted-foreground/40">·</span>
                        <span className="text-muted-foreground">
                          {new Date(ev.start_at).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                        <span className="text-muted-foreground/40">·</span>
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <Users className="h-3 w-3" />
                          {ev.capacity != null
                            ? `${ev.registered_count}/${ev.capacity}`
                            : `${ev.registered_count}`}
                        </span>
                      </div>

                      <Link
                        href={`/dashboard/events/${ev.id}`}
                        className="mt-1.5 block truncate font-display text-lg font-bold text-foreground hover:text-[#7C3AED]"
                      >
                        {ev.title}
                      </Link>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Link
                        href={`/dashboard/events/${ev.id}`}
                        className="rounded-lg bg-[#7C3AED]/10 px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#7C3AED] hover:bg-[#7C3AED] hover:text-white dark:text-[#9878FF]"
                      >
                        Open Workspace
                      </Link>

                      <Link
                        href={`/dashboard/events/${ev.id}/checkin`}
                        className="rounded-lg border border-border px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-foreground hover:border-[#2EC4B6]"
                      >
                        QR Desk
                      </Link>

                      {ev.status === "PUBLISHED" && (
                        <Link
                          href={`/events/${ev.slug}`}
                          title="Public Page"
                          className="inline-flex items-center rounded-lg border border-border p-2 text-muted-foreground hover:text-foreground"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      )}

                      {ev.status !== "CANCELLED" && (
                        <button
                          type="button"
                          onClick={() => handlePublishToggle(ev)}
                          className="rounded-lg border border-border px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-foreground hover:border-[#7C3AED]"
                        >
                          {ev.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDuplicate(ev)}
                        title="Duplicate event"
                        className="rounded-lg border border-border p-2 text-muted-foreground hover:text-foreground"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>

                      {ev.status !== "CANCELLED" && (
                        <button
                          type="button"
                          onClick={() => handleCancel(ev)}
                          title="Cancel event"
                          className="rounded-lg border border-border p-2 text-muted-foreground hover:text-[#FF8C42]"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDelete(ev)}
                        title="Delete event"
                        className="rounded-lg border border-border p-2 text-muted-foreground hover:text-[#FF6B6B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right 4 cols: Operational Panel */}
        <aside className="space-y-6 xl:col-span-4">
          {/* Quick Actions */}
          <div className="rounded-xl border border-border bg-surface p-6">
            <h2 className="font-display text-base font-bold text-foreground">
              Quick Actions
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-2.5">
              <Link
                href="/dashboard/events/new"
                className="flex items-center justify-between rounded-lg border border-border bg-background px-4 py-3 text-xs font-semibold text-foreground hover:border-[#7C3AED]"
              >
                <span>Create New Event</span>
                <Plus className="h-4 w-4 text-[#7C3AED]" />
              </Link>
              <Link
                href="/dashboard/groups"
                className="flex items-center justify-between rounded-lg border border-border bg-background px-4 py-3 text-xs font-semibold text-foreground hover:border-[#2EC4B6]"
              >
                <span>Manage Communities</span>
                <Users className="h-4 w-4 text-[#2EC4B6]" />
              </Link>
              <Link
                href="/dashboard/network"
                className="flex items-center justify-between rounded-lg border border-border bg-background px-4 py-3 text-xs font-semibold text-foreground hover:border-[#FF6B6B]"
              >
                <span>Network Operations</span>
                <Building2 className="h-4 w-4 text-[#FF6B6B]" />
              </Link>
            </div>
          </div>

          {/* Pending Team Invitations */}
          <div className="rounded-xl border border-border bg-surface p-6">
            <h2 className="font-display text-base font-bold text-foreground">
              Team Invitations ({invitations.length})
            </h2>
            {invitations.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">
                No pending event manager or volunteer invitations.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {invitations.map((inv) => (
                  <div
                    key={inv.id}
                    className="rounded-lg border border-border bg-background p-3.5"
                  >
                    <p className="text-sm font-semibold text-foreground">
                      {inv.event_title}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#7C3AED]">
                      {inv.role.replace("_", " ")}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleInvitation(inv.id, "accept")}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#7C3AED] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        <Check className="h-3 w-3" />
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInvitation(inv.id, "decline")}
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-[#FF6B6B]"
                      >
                        <X className="h-3 w-3" />
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Attention Items */}
          <div className="rounded-xl border border-border bg-surface p-6">
            <h2 className="font-display text-base font-bold text-foreground">
              Needs Attention
            </h2>
            {!overview || overview.warnings.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">
                All published events have checkpoints configured.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {overview.warnings.map((w) => (
                  <Link
                    key={w.event_id}
                    href={`/dashboard/events/${w.event_id}/checkpoints`}
                    className="block rounded-lg border border-[#FF8C42]/40 bg-[#FFD166]/15 p-3 text-xs text-foreground hover:border-[#FF8C42]"
                  >
                    <p className="flex items-center gap-1.5 font-semibold">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#FF8C42]" />
                      <span className="truncate">{w.event_title}</span>
                    </p>
                    <p className="mt-1 text-muted-foreground">{w.message}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
