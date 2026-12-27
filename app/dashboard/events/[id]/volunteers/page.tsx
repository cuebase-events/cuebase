"use client";

import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { Certificate, Check, ClipboardText, Plus, X } from "@phosphor-icons/react";
import {
  EventWorkspaceShell,
  type EventMyAccess,
} from "@/components/dashboard/EventWorkspaceShell";
import { v1Fetch, type EventOut } from "@/lib/api";

interface VolunteerApp {
  id: string;
  full_name: string;
  email: string;
  skills: string;
  preferred_role: string;
  status: string;
}

interface VolunteerTask {
  id: string;
  assignee_user_id: string;
  title: string;
  priority: string;
  status: string;
}

interface VolunteerAssignment {
  id: string;
  volunteer_user_id: string;
  role_type: string;
  title: string;
}

function VolunteersContent({
  event,
  access,
}: {
  event: EventOut;
  access: EventMyAccess | null;
}) {
  const isVolunteer = access?.role === "VOLUNTEER";
  const [apps, setApps] = useState<VolunteerApp[]>([]);
  const [tasks, setTasks] = useState<VolunteerTask[]>([]);
  const [assignments, setAssignments] = useState<VolunteerAssignment[]>([]);
  const [volunteers, setVolunteers] = useState<{ user_id: string; full_name: string; email: string }[]>([]);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskAssignee, setTaskAssignee] = useState("");
  const [assignTitle, setAssignTitle] = useState("");
  const [assignUser, setAssignUser] = useState("");
  const [assignRole, setAssignRole] = useState("CHECKPOINT");
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setErr(null);
    try {
      const [tList, aList] = await Promise.all([
        v1Fetch<VolunteerTask[]>(`/events/${event.id}/volunteers/tasks`),
        v1Fetch<VolunteerAssignment[]>(`/events/${event.id}/volunteers/assignments`),
      ]);
      setTasks(tList);
      setAssignments(aList);

      if (!isVolunteer) {
        const [appList, team] = await Promise.all([
          v1Fetch<VolunteerApp[]>(`/events/${event.id}/volunteers/applications`).catch(() => []),
          v1Fetch<{ members: { user_id: string; full_name: string; email: string; role: string }[] }>(
            `/events/${event.id}/team`
          ).catch(() => ({ members: [] })),
        ]);
        setApps(appList);
        const vols = team.members.filter((m) => m.role === "VOLUNTEER");
        setVolunteers(vols);
        if (vols.length > 0 && !taskAssignee) {
          setTaskAssignee(vols[0].user_id);
          setAssignUser(vols[0].user_id);
        }
      }
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load volunteer operations");
    }
  }, [event.id, isVolunteer, taskAssignee]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreateTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !taskAssignee) return;
    setErr(null);
    try {
      await v1Fetch(`/events/${event.id}/volunteers/tasks`, {
        method: "POST",
        body: JSON.stringify({
          assignee_user_id: taskAssignee,
          title: taskTitle.trim(),
        }),
      });
      setTaskTitle("");
      await load();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to create task");
    }
  };

  const handleCreateAssignment = async (e: FormEvent) => {
    e.preventDefault();
    if (!assignTitle.trim() || !assignUser) return;
    setErr(null);
    try {
      await v1Fetch(`/events/${event.id}/volunteers/assignments`, {
        method: "POST",
        body: JSON.stringify({
          volunteer_user_id: assignUser,
          role_type: assignRole,
          title: assignTitle.trim(),
        }),
      });
      setAssignTitle("");
      await load();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to create assignment");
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

      {/* Assignments */}
      <section className="rounded-xl border border-border bg-surface p-6">
        <h2 className="font-display text-lg font-bold text-foreground">
          {isVolunteer ? "My Assignments" : "Volunteer Assignments"}
        </h2>

        {!isVolunteer && volunteers.length > 0 && (
          <form onSubmit={handleCreateAssignment} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
            <select
              value={assignUser}
              onChange={(e) => setAssignUser(e.target.value)}
              className="h-10 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
            >
              {volunteers.map((v) => (
                <option key={v.user_id} value={v.user_id}>
                  {v.full_name || v.email}
                </option>
              ))}
            </select>
            <select
              value={assignRole}
              onChange={(e) => setAssignRole(e.target.value)}
              className="h-10 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
            >
              <option value="CHECKPOINT">Checkpoint</option>
              <option value="REGISTRATION_DESK">Registration Desk</option>
              <option value="HELP_DESK">Help Desk</option>
              <option value="CROWD_MANAGEMENT">Crowd Management</option>
              <option value="TECHNICAL_SUPPORT">Technical Support</option>
              <option value="SPEAKER_ASSISTANCE">Speaker Assistance</option>
            </select>
            <input
              type="text"
              required
              value={assignTitle}
              onChange={(e) => setAssignTitle(e.target.value)}
              placeholder="Assignment title..."
              className="h-10 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
            />
            <button
              type="submit"
              className="crayon-btn inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#7C3AED] px-4 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Assign
            </button>
          </form>
        )}

        <div className="mt-4 divide-y divide-border">
          {assignments.length === 0 ? (
            <p className="py-4 text-xs text-muted-foreground">No assignments yet.</p>
          ) : (
            assignments.map((a) => (
              <div key={a.id} className="flex items-center justify-between py-3 text-sm">
                <span className="font-semibold text-foreground">{a.title}</span>
                <span className="font-mono text-xs text-[#7C3AED] dark:text-[#9878FF]">
                  {a.role_type.replaceAll("_", " ")}
                </span>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Tasks */}
      <section className="rounded-xl border border-border bg-surface p-6">
        <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-foreground">
          <ClipboardText size={16} className="text-[#18181B]" />
          <span>{isVolunteer ? "My Tasks" : "Volunteer Tasks"}</span>
        </h2>

        {!isVolunteer && volunteers.length > 0 && (
          <form onSubmit={handleCreateTask} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={taskAssignee}
              onChange={(e) => setTaskAssignee(e.target.value)}
              className="h-10 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
            >
              {volunteers.map((v) => (
                <option key={v.user_id} value={v.user_id}>
                  {v.full_name || v.email}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Task description..."
              className="h-10 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
            />
            <button
              type="submit"
              className="crayon-btn inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#FF6B6B] px-4 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Task
            </button>
          </form>
        )}

        <div className="mt-4 divide-y divide-border">
          {tasks.length === 0 ? (
            <p className="py-4 text-xs text-muted-foreground">No tasks yet.</p>
          ) : (
            tasks.map((t) => (
              <div key={t.id} className="flex items-center justify-between py-3 text-sm">
                <span className="font-medium text-foreground">{t.title}</span>
                <select
                  value={t.status}
                  onChange={async (e) => {
                    await v1Fetch(`/events/${event.id}/volunteers/tasks/${t.id}`, {
                      method: "PATCH",
                      body: JSON.stringify({ status: e.target.value }),
                    });
                    await load();
                  }}
                  className="h-8 rounded-lg border border-border bg-background px-2 font-mono text-xs text-foreground"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="COMPLETED">COMPLETED</option>
                  {!isVolunteer && <option value="CANCELLED">CANCELLED</option>}
                </select>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Applications & Certificates (Organizer/Manager only) */}
      {!isVolunteer && (
        <section className="rounded-xl border border-border bg-surface p-6">
          <h2 className="font-display text-lg font-bold text-foreground">
            Volunteer Applications ({apps.length})
          </h2>
          <div className="mt-4 divide-y divide-border">
            {apps.length === 0 ? (
              <p className="py-4 text-xs text-muted-foreground">
                No volunteer applications received yet.
              </p>
            ) : (
              apps.map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {app.full_name} ({app.email})
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {[app.preferred_role, app.skills, app.status].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  {app.status === "PENDING" && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await v1Fetch(
                            `/events/${event.id}/volunteers/applications/${app.id}/review`,
                            {
                              method: "POST",
                              body: JSON.stringify({ decision: "ACCEPTED" }),
                            }
                          );
                          await load();
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#2EC4B6] px-3 py-1 text-xs font-semibold text-[#1E1E24]"
                      >
                        <Check className="h-3 w-3" />
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await v1Fetch(
                            `/events/${event.id}/volunteers/applications/${app.id}/review`,
                            {
                              method: "POST",
                              body: JSON.stringify({ decision: "REJECTED" }),
                            }
                          );
                          await load();
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1 text-xs text-muted-foreground hover:text-[#FF6B6B]"
                      >
                        <X className="h-3 w-3" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {volunteers.length > 0 && (
            <div className="mt-6 border-t border-border pt-4">
              <p className="font-mono text-xs font-semibold uppercase text-muted-foreground">
                Issue Volunteer Certificates
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {volunteers.map((v) => (
                  <button
                    key={v.user_id}
                    type="button"
                    onClick={async () => {
                      const cert = await v1Fetch<{ certificate_code: string }>(
                        `/events/${event.id}/volunteers/${v.user_id}/certificate`,
                        { method: "POST" }
                      );
                      setMsg(`Issued certificate ${cert.certificate_code} to ${v.full_name || v.email}`);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:border-[#7C3AED]"
                  >
                    <Certificate size={14} className="text-[#18181B]" />
                    <span>Issue for {v.full_name || v.email}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default function VolunteersPage() {
  const params = useParams<{ id: string }>();
  return (
    <Suspense fallback={<div className="p-8" />}>
      <EventWorkspaceShell eventId={params.id}>
        {({ event, access }) => (
          <VolunteersContent event={event} access={access} />
        )}
      </EventWorkspaceShell>
    </Suspense>
  );
}
