"use client";

import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import { v1Fetch, type EventOut } from "@/lib/api";

interface EventSessionOut {
  id: string;
  event_id: string;
  title: string;
  start_at: string;
  end_at: string;
  venue_id?: string | null;
  speaker_name: string;
  status: "SCHEDULED" | "LIVE" | "COMPLETED" | "CANCELLED";
}

interface EventVenueOut {
  id: string;
  name: string;
}

function SessionsContent({ event }: { event: EventOut }) {
  const [sessions, setSessions] = useState<EventSessionOut[]>([]);
  const [venues, setVenues] = useState<EventVenueOut[]>([]);
  const [title, setTitle] = useState("");
  const [speaker, setSpeaker] = useState("");
  const [venueId, setVenueId] = useState("");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const [s, v] = await Promise.all([
        v1Fetch<EventSessionOut[]>(`/events/${event.id}/sessions`),
        v1Fetch<EventVenueOut[]>(`/events/${event.id}/venues`).catch(() => []),
      ]);
      setSessions(s);
      setVenues(v);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load sessions");
    }
  }, [event.id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !startAt || !endAt) return;
    setSaving(true);
    setErr(null);
    try {
      await v1Fetch(`/events/${event.id}/sessions`, {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          speaker_name: speaker.trim(),
          venue_id: venueId || null,
          start_at: new Date(startAt).toISOString(),
          end_at: new Date(endAt).toISOString(),
        }),
      });
      setTitle("");
      setSpeaker("");
      await load();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to create session");
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (id: string, status: string) => {
    await v1Fetch(`/events/${event.id}/sessions/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    await load();
  };

  const handleDelete = async (id: string) => {
    await v1Fetch(`/events/${event.id}/sessions/${id}`, { method: "DELETE" });
    await load();
  };

  const venueMap = new Map(venues.map((v) => [v.id, v.name]));

  return (
    <div className="space-y-6">
      {err && (
        <div className="rounded-xl border border-[#FF6B6B]/40 bg-[#FF6B6B]/10 px-4 py-3 text-xs text-[#FF6B6B]">
          {err}
        </div>
      )}

      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface p-5 sm:grid-cols-3"
      >
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Session title"
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        />
        <input
          type="text"
          value={speaker}
          onChange={(e) => setSpeaker(e.target.value)}
          placeholder="Speaker name (optional)"
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        />
        <select
          value={venueId}
          onChange={(e) => setVenueId(e.target.value)}
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        >
          <option value="">No specific venue</option>
          {venues.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
        <input
          type="datetime-local"
          required
          value={startAt}
          onChange={(e) => setStartAt(e.target.value)}
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        />
        <input
          type="datetime-local"
          required
          value={endAt}
          onChange={(e) => setEndAt(e.target.value)}
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        />
        <button
          type="submit"
          disabled={saving}
          className="crayon-btn inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#7C3AED] px-4 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Add Session</span>
        </button>
      </form>

      <div className="divide-y divide-border rounded-xl border border-border bg-surface">
        {sessions.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No sessions scheduled yet.
          </p>
        ) : (
          sessions.map((s) => (
            <div
              key={s.id}
              className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="text-sm font-semibold text-foreground">{s.title}</p>
                <p className="font-mono text-xs text-muted-foreground">
                  {new Date(s.start_at).toLocaleString()} ·{" "}
                  {s.venue_id ? venueMap.get(s.venue_id) || "Venue" : "General"}{" "}
                  {s.speaker_name ? `· ${s.speaker_name}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={s.status}
                  onChange={(e) => handleStatus(s.id, e.target.value)}
                  className="h-8 rounded-lg border border-border bg-background px-2 font-mono text-xs text-foreground"
                >
                  <option value="SCHEDULED">SCHEDULED</option>
                  <option value="LIVE">LIVE</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
                <button
                  type="button"
                  onClick={() => handleDelete(s.id)}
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

export default function SessionsPage() {
  const params = useParams<{ id: string }>();
  return (
    <Suspense fallback={<div className="p-8" />}>
      <EventWorkspaceShell eventId={params.id}>
        {({ event }) => <SessionsContent event={event} />}
      </EventWorkspaceShell>
    </Suspense>
  );
}
