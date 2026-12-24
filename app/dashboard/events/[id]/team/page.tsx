"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import {
  apiFetch,
  type EventManage,
  type VolunteerMember,
} from "@/lib/api";

const PAID_ROLES = [
  "ATTENDANCE",
  "ANALYTICS",
  "TICKET_MANAGEMENT",
  "EVENT_MANAGEMENT",
] as const;

function TeamManager({ event }: { event: EventManage }) {
  const [members, setMembers] = useState<VolunteerMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<
    "ATTENDANCE" | "ANALYTICS" | "TICKET_MANAGEMENT" | "EVENT_MANAGEMENT"
  >("ATTENDANCE");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const loadTeam = async () => {
    setLoading(true);
    try {
      const data = await apiFetch<VolunteerMember[]>(
        `/events/${event.id}/team`
      );
      setMembers(data);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load team");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeam();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event.id]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSaving(true);
    setErr(null);
    try {
      await apiFetch(`/events/${event.id}/team`, {
        method: "POST",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          role: event.is_free ? "ATTENDANCE" : role,
        }),
      });
      setEmail("");
      await loadTeam();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to add volunteer");
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (
    volunteerId: string,
    nextRole: VolunteerMember["role"]
  ) => {
    setErr(null);
    try {
      await apiFetch(`/events/${event.id}/team/${volunteerId}`, {
        method: "PATCH",
        body: JSON.stringify({ role: nextRole }),
      });
      await loadTeam();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to update role");
    }
  };

  const handleRemove = async (volunteerId: string) => {
    setErr(null);
    try {
      await apiFetch(`/events/${event.id}/team/${volunteerId}`, {
        method: "DELETE",
      });
      await loadTeam();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to remove volunteer");
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-white/8 pb-5">
        <h2 className="text-xl font-semibold text-[#F5F5F0]">
          Team &amp; Volunteers
        </h2>
        <p className="mt-1 text-xs text-[#92918F]">
          {event.is_free
            ? "Free events support ATTENDANCE-only volunteer access."
            : "Paid events support all 4 permission levels: Attendance, Analytics, Ticket Management, and Event Management."}
        </p>
      </div>

      {err && (
        <div className="border-l-2 border-red-400 pl-3 text-sm text-red-300">
          {err}
        </div>
      )}

      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-4 border-b border-white/8 pb-6 sm:grid-cols-4 sm:items-end"
      >
        <div className="sm:col-span-2">
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Volunteer Email *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="volunteer@domain.com"
            className="mt-2 w-full border-b border-white/16 bg-transparent pb-1.5 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Permission Role
          </label>
          <select
            value={event.is_free ? "ATTENDANCE" : role}
            disabled={event.is_free}
            onChange={(e) =>
              setRole(e.target.value as VolunteerMember["role"])
            }
            className="mt-2 w-full border-b border-white/16 bg-[#09090B] pb-1.5 font-mono text-xs text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none disabled:opacity-60"
          >
            {(event.is_free ? (["ATTENDANCE"] as const) : PAID_ROLES).map(
              (r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              )
            )}
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#C4F05A] px-5 text-xs font-semibold text-black hover:bg-[#A5D94B] hover:text-black"
        >
          <Plus className="h-3.5 w-3.5 text-black" />
          <span>{saving ? "Adding..." : "Invite Volunteer"}</span>
        </button>
      </form>

      {loading ? (
        <div className="py-6 font-mono text-xs text-[#92918F]">
          Loading team...
        </div>
      ) : members.length === 0 ? (
        <p className="text-sm text-[#92918F]">No volunteers added yet.</p>
      ) : (
        <div className="divide-y divide-white/8 border-y border-white/8">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-medium text-[#F5F5F0]">
                  {m.name || m.email}
                </p>
                <p className="font-mono text-xs text-[#92918F]">{m.email}</p>
              </div>

              <div className="flex items-center gap-4">
                <select
                  value={m.role}
                  disabled={event.is_free}
                  onChange={(e) =>
                    handleRoleChange(
                      m.id,
                      e.target.value as VolunteerMember["role"]
                    )
                  }
                  className="border-b border-white/16 bg-[#09090B] pb-1 font-mono text-xs text-[#C4F05A] focus:outline-none disabled:opacity-60"
                >
                  {(event.is_free ? (["ATTENDANCE"] as const) : PAID_ROLES).map(
                    (r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    )
                  )}
                </select>
                <button
                  type="button"
                  onClick={() => handleRemove(m.id)}
                  aria-label="Remove volunteer"
                  className="text-[#92918F] hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EventTeamInner() {
  const params = useParams<{ id: string }>();
  return (
    <EventWorkspaceShell eventId={params.id}>
      {({ event }) => <TeamManager event={event} />}
    </EventWorkspaceShell>
  );
}

export default function EventTeamPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse bg-white/4" />}>
      <EventTeamInner />
    </Suspense>
  );
}
