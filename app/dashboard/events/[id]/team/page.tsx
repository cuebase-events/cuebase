"use client";

import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { Trash2, UserPlus, X } from "lucide-react";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import { v1Fetch, type EventOut } from "@/lib/api";

const MANAGER_PERMS = [
  "edit_event",
  "manage_registrations",
  "manage_attendees",
  "manage_sessions",
  "manage_venues",
  "manage_checkpoints",
  "manage_volunteers",
  "assign_volunteers",
  "view_attendance",
  "export_attendance",
  "manage_checkin",
  "scan_qr",
  "view_analytics",
  "view_finances",
  "manage_tickets",
];

interface TeamOverview {
  members: {
    id: string;
    user_id: string;
    full_name: string;
    email: string;
    role: string;
    permissions: string[];
    assigned_checkpoint_ids: string[];
    source?: "EVENT" | "GROUP";
    is_group_inherited?: boolean;
  }[];
  invitations: {
    id: string;
    email: string;
    role: string;
    status: string;
  }[];
  activity: {
    id: string;
    action: string;
    created_at: string;
  }[];
}

function TeamContent({ event }: { event: EventOut }) {
  const [team, setTeam] = useState<TeamOverview | null>(null);
  const [checkpoints, setCheckpoints] = useState<{ id: string; name: string }[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"EVENT_MANAGER" | "VOLUNTEER">("VOLUNTEER");
  const [selectedPerms, setSelectedPerms] = useState<string[]>([
    "scan_qr",
    "checkin_assigned",
    "view_tasks",
    "update_own_tasks",
  ]);
  const [selectedCps, setSelectedCps] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [t, cps] = await Promise.all([
        v1Fetch<TeamOverview>(`/events/${event.id}/team`),
        v1Fetch<{ id: string; name: string }[]>(`/events/${event.id}/checkpoints`).catch(() => []),
      ]);
      setTeam(t);
      setCheckpoints(cps);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load team");
    }
  }, [event.id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRoleChange = (r: "EVENT_MANAGER" | "VOLUNTEER") => {
    setRole(r);
    if (r === "VOLUNTEER") {
      setSelectedPerms([
        "scan_qr",
        "checkin_assigned",
        "view_assigned_ops",
        "view_tasks",
        "update_own_tasks",
      ]);
    } else {
      // Financial permissions disabled by default
      setSelectedPerms([
        "manage_attendees",
        "manage_checkin",
        "view_attendance",
        "scan_qr",
      ]);
    }
  };

  const togglePerm = (p: string) => {
    setSelectedPerms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  };

  const toggleCp = (cid: string) => {
    setSelectedCps((prev) =>
      prev.includes(cid) ? prev.filter((x) => x !== cid) : [...prev, cid]
    );
  };

  const handleInvite = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setErr(null);
    setMsg(null);
    try {
      await v1Fetch(`/events/${event.id}/team/invitations`, {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          role,
          permissions: selectedPerms,
          assigned_checkpoint_ids: selectedCps,
        }),
      });
      setMsg(`Invitation sent to ${email.trim()}.`);
      setEmail("");
      await load();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to send invitation");
    }
  };

  return (
    <div className="space-y-8">
      {err && (
        <div className="rounded-xl border border-[#FF6B6B]/40 bg-[#FF6B6B]/10 px-4 py-3 text-xs text-[#FF6B6B]">
          {err}
        </div>
      )}
      {msg && (
        <div className="rounded-xl border border-[#2EC4B6]/40 bg-[#2EC4B6]/10 px-4 py-3 text-xs text-[#2EC4B6]">
          {msg}
        </div>
      )}

      <form
        onSubmit={handleInvite}
        className="space-y-5 rounded-xl border border-border bg-surface p-6"
      >
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">
            Invite Team Member
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {event.group_id
              ? "Group organizers & volunteers are inherited automatically and managed in Group Settings. Free tier allows up to 4 volunteers per event."
              : "Free tier individual events support up to 4 volunteers (no extra organizers). Upgrade to Organizer Plus or Network for unlimited managers and volunteers."}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="teammate@example.com"
            className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
          />
          <select
            value={role}
            onChange={(e) =>
              handleRoleChange(e.target.value as "EVENT_MANAGER" | "VOLUNTEER")
            }
            className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
          >
            <option value="VOLUNTEER">Volunteer</option>
            <option value="EVENT_MANAGER">Event Manager</option>
          </select>
          <button
            type="submit"
            className="crayon-btn inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#7C3AED] px-5 text-xs font-semibold text-white"
          >
            <UserPlus className="h-4 w-4" />
            <span>Send Invitation</span>
          </button>
        </div>

        {role === "EVENT_MANAGER" && (
          <div>
            <p className="font-mono text-[11px] uppercase text-muted-foreground">
              Manager Permissions (financials disabled by default)
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {MANAGER_PERMS.map((p) => (
                <label
                  key={p}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-foreground"
                >
                  <input
                    type="checkbox"
                    checked={selectedPerms.includes(p)}
                    onChange={() => togglePerm(p)}
                    className="accent-[#7C3AED]"
                  />
                  <span>{p.replaceAll("_", " ")}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {checkpoints.length > 0 && (
          <div>
            <p className="font-mono text-[11px] uppercase text-muted-foreground">
              Assigned Checkpoints (optional scope)
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {checkpoints.map((cp) => (
                <label
                  key={cp.id}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-foreground"
                >
                  <input
                    type="checkbox"
                    checked={selectedCps.includes(cp.id)}
                    onChange={() => toggleCp(cp.id)}
                    className="accent-[#7C3AED]"
                  />
                  <span>{cp.name}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </form>

      {team && (
        <>
          <div className="rounded-xl border border-border bg-surface p-6">
            <h3 className="font-display text-base font-bold text-foreground">
              Active Team ({team.members.length})
            </h3>
            <div className="mt-4 divide-y divide-border">
              {team.members.length === 0 ? (
                <p className="py-4 text-sm text-muted-foreground">
                  No accepted team members yet.
                </p>
              ) : (
                team.members.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {m.full_name || m.email}
                      </p>
                      <p className="font-mono text-xs text-muted-foreground">
                        {m.role} · {m.permissions.length} permissions
                        {m.is_group_inherited ? " · Inherited from Group" : ""}
                      </p>
                    </div>
                    {m.is_group_inherited ? (
                      <a
                        href="/dashboard/groups"
                        className="rounded-lg border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground hover:text-foreground"
                      >
                        Manage in Group Settings
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          await v1Fetch(`/events/${event.id}/team/${m.id}`, {
                            method: "DELETE",
                          });
                          await load();
                        }}
                        className="rounded-lg border border-border p-1.5 text-muted-foreground hover:text-[#FF6B6B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {team.invitations.length > 0 && (
            <div className="rounded-xl border border-border bg-surface p-6">
              <h3 className="font-display text-base font-bold text-foreground">
                Invitations ({team.invitations.length})
              </h3>
              <div className="mt-4 divide-y divide-border">
                {team.invitations.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between py-3 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-foreground">
                        {inv.email}
                      </span>{" "}
                      <span className="font-mono text-muted-foreground">
                        · {inv.role} · {inv.status}
                      </span>
                    </div>
                    {inv.status === "PENDING" && (
                      <button
                        type="button"
                        onClick={async () => {
                          await v1Fetch(
                            `/events/${event.id}/team/invitations/${inv.id}/revoke`,
                            { method: "POST" }
                          );
                          await load();
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-muted-foreground hover:text-[#FF6B6B]"
                      >
                        <X className="h-3 w-3" />
                        Revoke
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function TeamPage() {
  const params = useParams<{ id: string }>();
  return (
    <Suspense fallback={<div className="p-8" />}>
      <EventWorkspaceShell eventId={params.id}>
        {({ event }) => <TeamContent event={event} />}
      </EventWorkspaceShell>
    </Suspense>
  );
}
