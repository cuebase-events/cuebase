"use client";

import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { Plus, QrCode, Trash2 } from "lucide-react";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import { v1Fetch, type EventOut } from "@/lib/api";

interface CheckpointOut {
  id: string;
  name: string;
  checkpoint_type: string;
  venue_id?: string | null;
  session_id?: string | null;
  is_active: boolean;
  duplicate_behavior: string;
}

function CheckpointsContent({ event }: { event: EventOut }) {
  const [checkpoints, setCheckpoints] = useState<CheckpointOut[]>([]);
  const [venues, setVenues] = useState<{ id: string; name: string }[]>([]);
  const [sessions, setSessions] = useState<{ id: string; title: string }[]>([]);
  const [name, setName] = useState("");
  const [cpType, setCpType] = useState("ENTRY");
  const [venueId, setVenueId] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [dupBehavior, setDupBehavior] = useState("REJECT_DUPLICATE");
  const [err, setErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const [cps, vs, ss] = await Promise.all([
        v1Fetch<CheckpointOut[]>(`/events/${event.id}/checkpoints`),
        v1Fetch<{ id: string; name: string }[]>(`/events/${event.id}/venues`).catch(() => []),
        v1Fetch<{ id: string; title: string }[]>(`/events/${event.id}/sessions`).catch(() => []),
      ]);
      setCheckpoints(cps);
      setVenues(vs);
      setSessions(ss);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load checkpoints");
    }
  }, [event.id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setErr(null);
    try {
      await v1Fetch(`/events/${event.id}/checkpoints`, {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          checkpoint_type: cpType,
          venue_id: venueId || null,
          session_id: sessionId || null,
          duplicate_behavior: dupBehavior,
        }),
      });
      setName("");
      await load();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to create checkpoint");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (cp: CheckpointOut) => {
    await v1Fetch(`/events/${event.id}/checkpoints/${cp.id}`, {
      method: "PATCH",
      body: JSON.stringify({ is_active: !cp.is_active }),
    });
    await load();
  };

  const handleDelete = async (id: string) => {
    await v1Fetch(`/events/${event.id}/checkpoints/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div className="space-y-6">
      {err && (
        <div className="rounded-xl border border-[#FF6B6B]/40 bg-[#FF6B6B]/10 px-4 py-3 text-xs text-[#FF6B6B]">
          {err}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface p-5 sm:grid-cols-3"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Checkpoint name (e.g. Main Gate)"
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        />
        <select
          value={cpType}
          onChange={(e) => setCpType(e.target.value)}
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        >
          <option value="ENTRY">Entry</option>
          <option value="SESSION">Session Attendance</option>
          <option value="ACTIVITY">Activity</option>
          <option value="RESOURCE">Resource Collection</option>
          <option value="EXIT">Exit</option>
          <option value="CUSTOM">Custom</option>
        </select>
        <select
          value={dupBehavior}
          onChange={(e) => setDupBehavior(e.target.value)}
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        >
          <option value="REJECT_DUPLICATE">Reject Duplicate Scans</option>
          <option value="ALLOW_RESCAN">Allow Re-scans</option>
        </select>
        <select
          value={venueId}
          onChange={(e) => setVenueId(e.target.value)}
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        >
          <option value="">Any venue</option>
          {venues.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
        <select
          value={sessionId}
          onChange={(e) => setSessionId(e.target.value)}
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        >
          <option value="">Any session</option>
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={saving}
          className="crayon-btn inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#7C3AED] px-4 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Add Checkpoint</span>
        </button>
      </form>

      <div className="divide-y divide-border rounded-xl border border-border bg-surface">
        {checkpoints.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No attendance checkpoints configured yet.
          </p>
        ) : (
          checkpoints.map((cp) => (
            <div
              key={cp.id}
              className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <QrCode className="h-3.5 w-3.5 text-[#7C3AED]" />
                  <span>{cp.name}</span>
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  {cp.checkpoint_type} · {cp.duplicate_behavior}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggle(cp)}
                  className={`rounded-lg px-3 py-1 font-mono text-xs font-semibold ${
                    cp.is_active
                      ? "bg-[#2EC4B6]/15 text-[#2EC4B6]"
                      : "border border-border text-muted-foreground"
                  }`}
                >
                  {cp.is_active ? "ACTIVE" : "INACTIVE"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cp.id)}
                  className="rounded-lg border border-border p-1.5 text-muted-foreground hover:text-[#FF6B6B]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function CheckpointsPage() {
  const params = useParams<{ id: string }>();
  return (
    <Suspense fallback={<div className="p-8" />}>
      <EventWorkspaceShell eventId={params.id}>
        {({ event }) => <CheckpointsContent event={event} />}
      </EventWorkspaceShell>
    </Suspense>
  );
}
