"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarBlank,
  Check,
  Copy,
  MagnifyingGlass,
  MapPin,
  Plus,
  QrCode,
  ShieldCheck,
  Trash,
  UsersThree,
  X,
  XCircle,
} from "@phosphor-icons/react";
import { v1Fetch, type EventOut } from "@/lib/api";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";

type RoleFilter = "ALL" | "CREATOR" | "MANAGER" | "VOLUNTEER";
type StatusFilter = "ALL" | "PUBLISHED" | "DRAFT" | "CANCELLED" | "COMPLETED";

interface TeamInvitation {
  id: string;
  event_id: string;
  event_title: string;
  role: string;
  status: string;
}

const ROLE_LABELS: Record<"CREATOR" | "MANAGER" | "VOLUNTEER", string> = {
  CREATOR: "Creator",
  MANAGER: "Manager",
  VOLUNTEER: "Volunteer",
};

function getEffectiveRole(ev: EventOut): "CREATOR" | "MANAGER" | "VOLUNTEER" {
  if (ev.my_role) return ev.my_role;
  return ev.can_manage ? "CREATOR" : "VOLUNTEER";
}

function hasPermission(ev: EventOut, perm: string): boolean {
  const role = getEffectiveRole(ev);
  if (role === "CREATOR") return true;
  const perms = ev.my_permissions || [];
  return perms.includes("*") || perms.includes(perm);
}

export default function ManageEventsPage() {
  const [events, setEvents] = useState<EventOut[]>([]);
  const [invitations, setInvitations] = useState<TeamInvitation[]>([]);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const [evData, invData] = await Promise.all([
        v1Fetch<EventOut[]>("/events/me"),
        v1Fetch<TeamInvitation[]>("/events/team/invitations/me").catch(() => []),
      ]);
      setEvents(evData);
      setInvitations(invData.filter((i) => i.status === "PENDING"));
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load events");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const roleCounts = useMemo(() => {
    const counts = { ALL: events.length, CREATOR: 0, MANAGER: 0, VOLUNTEER: 0 };
    for (const ev of events) {
      counts[getEffectiveRole(ev)] += 1;
    }
    return counts;
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      const role = getEffectiveRole(ev);
      if (roleFilter !== "ALL" && role !== roleFilter) return false;
      if (statusFilter !== "ALL" && ev.status !== statusFilter) return false;
      if (q) {
        const hay = `${ev.title} ${ev.city} ${ev.category} ${ev.venue_name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [events, roleFilter, statusFilter, search]);

  const handleInvitation = async (id: string, action: "accept" | "decline") => {
    setBusyId(id);
    try {
      await v1Fetch(`/events/team/invitations/${id}/${action}`, { method: "POST" });
      await loadData();
    } finally {
      setBusyId(null);
    }
  };

  const handlePublishToggle = async (ev: EventOut) => {
    setBusyId(ev.id);
    try {
      const action = ev.status === "PUBLISHED" ? "unpublish" : "publish";
      await v1Fetch(`/events/${ev.id}/${action}`, { method: "POST" });
      await loadData();
    } finally {
      setBusyId(null);
    }
  };

  const handleDuplicate = async (ev: EventOut) => {
    setBusyId(ev.id);
    try {
      await v1Fetch(`/events/${ev.id}/duplicate`, { method: "POST" });
      await loadData();
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (ev: EventOut) => {
    if (!window.confirm(`Cancel "${ev.title}"? Attendees will be notified.`)) return;
    setBusyId(ev.id);
    try {
      await v1Fetch(`/events/${ev.id}/cancel`, { method: "POST" });
      await loadData();
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (ev: EventOut) => {
    if (!window.confirm(`Permanently delete "${ev.title}"? This cannot be undone.`)) return;
    setBusyId(ev.id);
    try {
      await v1Fetch(`/events/${ev.id}`, { method: "DELETE" });
      await loadData();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
            Manage Events
          </h1>
          <p className="mt-1 text-sm text-[#52525B]">
            Every event where you are a Creator, Manager, or Volunteer — with role-scoped controls.
          </p>
        </div>
        <Link
          href="/dashboard/events/new"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#D4F65A] px-5 text-sm font-semibold text-[#18181B] transition-transform hover:scale-[1.01]"
        >
          <Plus size={16} weight="bold" />
          Create Event
        </Link>
      </div>

      {/* Role Summary Bento Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <DarkAnchorCard className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-white/60">
              All Events
            </span>
            <CalendarBlank size={18} weight="duotone" className="text-[#D4F65A]" />
          </div>
          <p className="mt-3 text-3xl font-bold tabular-nums text-white">
            {roleCounts.ALL}
          </p>
          <p className="mt-1 text-xs text-white/60">Across all roles</p>
        </DarkAnchorCard>

        <BentoCard className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-[#71717A]">
              Creator
            </span>
            <StatusPill tone="lime">Full Control</StatusPill>
          </div>
          <p className="mt-3 text-3xl font-bold tabular-nums text-[#18181B]">
            {roleCounts.CREATOR}
          </p>
          <p className="mt-1 text-xs text-[#71717A]">Events you created or own</p>
        </BentoCard>

        <BentoCard className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-[#71717A]">
              Manager
            </span>
            <StatusPill tone="lavender">Co-Organizer</StatusPill>
          </div>
          <p className="mt-3 text-3xl font-bold tabular-nums text-[#18181B]">
            {roleCounts.MANAGER}
          </p>
          <p className="mt-1 text-xs text-[#71717A]">Delegated event operations</p>
        </BentoCard>

        <BentoCard className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-[#71717A]">
              Volunteer
            </span>
            <StatusPill tone="neutral">Door & Ops</StatusPill>
          </div>
          <p className="mt-3 text-3xl font-bold tabular-nums text-[#18181B]">
            {roleCounts.VOLUNTEER}
          </p>
          <p className="mt-1 text-xs text-[#71717A]">Check-in & assigned shifts</p>
        </BentoCard>
      </div>

      {/* Pending Team Invitations */}
      {invitations.length > 0 && (
        <BentoCard className="border-[#B7B1F2] bg-[#B7B1F2]/15 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#18181B]">
              <ShieldCheck size={18} weight="duotone" />
              Pending Event Team Invitations ({invitations.length})
            </div>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {invitations.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-white px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#18181B]">
                    {inv.event_title}
                  </p>
                  <p className="text-xs text-[#71717A]">
                    Invited as{" "}
                    <span className="font-semibold text-[#18181B]">
                      {inv.role === "EVENT_MANAGER" ? "Manager" : "Volunteer"}
                    </span>
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    disabled={busyId === inv.id}
                    onClick={() => handleInvitation(inv.id, "accept")}
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-[#D4F65A] px-3 text-xs font-semibold text-[#18181B] disabled:opacity-50"
                  >
                    <Check size={13} weight="bold" />
                    Accept
                  </button>
                  <button
                    type="button"
                    disabled={busyId === inv.id}
                    onClick={() => handleInvitation(inv.id, "decline")}
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#52525B] hover:text-[#18181B] disabled:opacity-50"
                  >
                    <X size={13} />
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </BentoCard>
      )}

      {/* Filter Bar */}
      <BentoCard className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Role Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(["ALL", "CREATOR", "MANAGER", "VOLUNTEER"] as RoleFilter[]).map(
              (r) => {
                const active = roleFilter === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRoleFilter(r)}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[#18181B] text-white"
                        : "bg-[#F3F4F6] text-[#52525B] hover:text-[#18181B]"
                    }`}
                  >
                    <span>{r === "ALL" ? "All Roles" : ROLE_LABELS[r]}</span>
                    <span
                      className={`tabular-nums text-[11px] ${
                        active ? "text-[#D4F65A]" : "text-[#71717A]"
                      }`}
                    >
                      {roleCounts[r]}
                    </span>
                  </button>
                );
              }
            )}
          </div>

          {/* Search + Status */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <MagnifyingGlass
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, city, venue..."
                className="h-9 w-full rounded-full border border-[#E5E7EB] bg-[#F3F4F6] pl-9 pr-4 text-xs text-[#18181B] outline-none focus:border-[#18181B] sm:w-56"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {(
                ["ALL", "PUBLISHED", "DRAFT", "CANCELLED", "COMPLETED"] as StatusFilter[]
              ).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={`h-8 rounded-full px-3 text-[11px] font-semibold transition-colors ${
                    statusFilter === s
                      ? "bg-[#D4F65A] text-[#18181B]"
                      : "bg-[#F3F4F6] text-[#52525B] hover:text-[#18181B]"
                  }`}
                >
                  {s === "ALL" ? "All Status" : s.charAt(0) + s.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </BentoCard>

      {/* Error */}
      {err && (
        <BentoCard className="border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {err}
        </BentoCard>
      )}

      {/* Events List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-3xl border border-[#E5E7EB] bg-white"
            />
          ))}
        </div>
      ) : filteredEvents.length === 0 ? (
        <BentoCard className="p-10 text-center">
          <CalendarBlank
            size={32}
            weight="duotone"
            className="mx-auto text-[#71717A]"
          />
          <h2 className="mt-3 text-base font-semibold text-[#18181B]">
            No events match this view
          </h2>
          <p className="mt-1 text-sm text-[#71717A]">
            {roleFilter === "ALL"
              ? "Create your first event or accept a team invitation to get started."
              : `You don't have any events as ${ROLE_LABELS[roleFilter]} right now.`}
          </p>
          <div className="mt-5">
            <Link
              href="/dashboard/events/new"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#D4F65A] px-5 text-xs font-semibold text-[#18181B]"
            >
              <Plus size={14} weight="bold" />
              Create Event
            </Link>
          </div>
        </BentoCard>
      ) : (
        <div className="space-y-3">
          {filteredEvents.map((ev) => {
            const role = getEffectiveRole(ev);
            const startDate = new Date(ev.start_at).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            });
            const canCheckin = hasPermission(ev, "manage_checkin") || hasPermission(ev, "scan_qr");
            const canAttendees = hasPermission(ev, "manage_registrations") || hasPermission(ev, "view_attendees");
            const isCreator = role === "CREATOR";
            const isManager = role === "MANAGER";
            const isVolunteer = role === "VOLUNTEER";

            return (
              <BentoCard key={ev.id} className="p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  {/* Left Info */}
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill
                        tone={
                          isCreator
                            ? "lime"
                            : isManager
                              ? "lavender"
                              : "neutral"
                        }
                      >
                        {ROLE_LABELS[role]}
                      </StatusPill>
                      <StatusPill
                        tone={ev.status === "PUBLISHED" ? "charcoal" : "neutral"}
                        className={
                          ev.status === "CANCELLED"
                            ? "bg-red-100 text-red-700"
                            : undefined
                        }
                      >
                        {ev.status}
                      </StatusPill>
                      <span className="text-xs font-medium text-[#71717A]">
                        {ev.is_free ? "Free" : "Paid"} · {ev.format.replace("_", " ")}
                      </span>
                      {ev.group && (
                        <span className="inline-flex items-center gap-1 text-xs text-[#52525B]">
                          <UsersThree size={13} />
                          {ev.group.name}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={
                          isVolunteer
                            ? `/dashboard/events/${ev.id}/checkin`
                            : `/dashboard/events/${ev.id}`
                        }
                        className="truncate text-lg font-bold tracking-tight text-[#18181B] hover:underline"
                      >
                        {ev.title}
                      </Link>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#52525B] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <CalendarBlank size={14} />
                        {startDate}
                      </span>
                      {(ev.city || ev.venue_name) && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={14} />
                          {[ev.venue_name, ev.city].filter(Boolean).join(", ")}
                        </span>
                      )}
                      <span>
                        {ev.registered_count}
                        {ev.capacity ? ` / ${ev.capacity}` : ""} registered
                      </span>
                    </div>
                  </div>

                  {/* Right Role-Scoped Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    {!isVolunteer && (
                      <Link
                        href={`/dashboard/events/${ev.id}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#18181B] px-4 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                      >
                        Open Workspace
                        <ArrowUpRight size={14} />
                      </Link>
                    )}

                    {(isVolunteer || canCheckin) && (
                      <Link
                        href={`/dashboard/events/${ev.id}/checkin`}
                        className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold ${
                          isVolunteer
                            ? "bg-[#D4F65A] text-[#18181B]"
                            : "border border-[#E5E7EB] bg-white text-[#18181B] hover:bg-[#F3F4F6]"
                        }`}
                      >
                        <QrCode size={14} weight="duotone" />
                        QR Check-in
                      </Link>
                    )}

                    {isVolunteer && (
                      <Link
                        href={`/dashboard/events/${ev.id}/volunteers`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#18181B] hover:bg-[#F3F4F6]"
                      >
                        <UsersThree size={14} />
                        Volunteer Hub
                      </Link>
                    )}

                    {isManager && canAttendees && (
                      <Link
                        href={`/dashboard/events/${ev.id}/attendees`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3.5 text-xs font-medium text-[#18181B] hover:bg-[#F3F4F6]"
                      >
                        Attendees
                      </Link>
                    )}

                    {isCreator && (
                      <>
                        {ev.status !== "CANCELLED" && ev.status !== "COMPLETED" && (
                          <button
                            type="button"
                            disabled={busyId === ev.id}
                            onClick={() => handlePublishToggle(ev)}
                            className="inline-flex h-9 items-center rounded-full border border-[#E5E7EB] bg-white px-3.5 text-xs font-medium text-[#18181B] hover:bg-[#F3F4F6] disabled:opacity-50"
                          >
                            {ev.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === ev.id}
                          onClick={() => handleDuplicate(ev)}
                          title="Duplicate event"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#52525B] hover:text-[#18181B] disabled:opacity-50"
                        >
                          <Copy size={14} />
                        </button>
                        {ev.status !== "CANCELLED" && (
                          <button
                            type="button"
                            disabled={busyId === ev.id}
                            onClick={() => handleCancel(ev)}
                            title="Cancel event"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-amber-600 hover:bg-amber-50 disabled:opacity-50"
                          >
                            <XCircle size={14} />
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === ev.id}
                          onClick={() => handleDelete(ev)}
                          title="Delete event"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash size={14} />
                        </button>
                      </>
                    )}

                    <Link
                      href={`/events/${ev.slug}`}
                      target="_blank"
                      title="View public event page"
                      className="inline-flex h-9 items-center gap-1 rounded-full border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#52525B] hover:text-[#18181B]"
                    >
                      Public
                      <ArrowUpRight size={13} />
                    </Link>
                  </div>
                </div>
              </BentoCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
