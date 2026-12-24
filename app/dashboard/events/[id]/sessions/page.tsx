"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { Clock, Plus, Trash2 } from "lucide-react";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import {
  apiFetch,
  type EventManage,
  type SessionItem,
  type Speaker,
} from "@/lib/api";

function SessionsManager({ event }: { event: EventManage }) {
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [track, setTrack] = useState("Main Track");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("10:45");
  const [roomId, setRoomId] = useState("");
  const [checkpointId, setCheckpointId] = useState("");
  const [capacity, setCapacity] = useState("");
  const [description, setDescription] = useState("");
  const [selectedSpeakers, setSelectedSpeakers] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [sessData, spData] = await Promise.all([
        apiFetch<SessionItem[]>(`/events/${event.id}/sessions/manage`),
        apiFetch<Speaker[]>("/speakers"),
      ]);
      setSessions(sessData);
      setSpeakers(spData);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load sessions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event.id]);

  const toggleSpeaker = (id: string) => {
    setSelectedSpeakers((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setErr(null);
    try {
      await apiFetch(`/events/${event.id}/sessions`, {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          track: track.trim() || "Main Track",
          start_time: startTime.trim(),
          end_time: endTime.trim(),
          room_id: roomId || null,
          checkpoint_id: checkpointId || null,
          capacity: capacity ? Number(capacity) : null,
          description: description.trim(),
          speaker_ids: selectedSpeakers,
        }),
      });
      setTitle("");
      setDescription("");
      setSelectedSpeakers([]);
      setShowForm(false);
      await loadData();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to create session");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (sessionId: string) => {
    try {
      await apiFetch(`/events/${event.id}/sessions/${sessionId}`, {
        method: "DELETE",
      });
      await loadData();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to delete session");
    }
  };

  const rooms = event.venue?.rooms || [];

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 border-b border-white/8 pb-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-[#F5F5F0]">
            Sessions &amp; Schedule
          </h2>
          <p className="mt-1 text-xs text-[#92918F]">
            Build your agenda, assign venue rooms, and attach speakers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#C4F05A] px-5 text-xs font-semibold text-black hover:bg-[#A5D94B] hover:text-black"
        >
          <Plus className="h-3.5 w-3.5 text-black" />
          <span>{showForm ? "Cancel" : "Add Session"}</span>
        </button>
      </div>

      {err && (
        <div className="mt-4 border-l-2 border-red-400 pl-3 text-sm text-red-300">
          {err}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mt-6 space-y-5 border-b border-white/8 pb-8"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Session Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Opening Keynote: Systems at Scale"
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Track
              </label>
              <input
                type="text"
                value={track}
                onChange={(e) => setTrack(e.target.value)}
                placeholder="Main Track"
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Start Time *
              </label>
              <input
                type="text"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                placeholder="10:00 AM"
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                End Time *
              </label>
              <input
                type="text"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                placeholder="10:45 AM"
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Room / Hall {rooms.length === 0 ? "(Link a venue with rooms first)" : ""}
              </label>
              <select
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                className="mt-2 w-full border-b border-white/16 bg-[#09090B] pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              >
                <option value="">-- No specific room --</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.capacity} cap)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Linked Check-In Checkpoint (optional)
              </label>
              <select
                value={checkpointId}
                onChange={(e) => setCheckpointId(e.target.value)}
                className="mt-2 w-full border-b border-white/16 bg-[#09090B] pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              >
                <option value="">-- None --</option>
                {event.checkpoints.map((cp) => (
                  <option key={cp.id} value={cp.id}>
                    {cp.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Session Capacity (optional)
              </label>
              <input
                type="number"
                min={1}
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>

          {speakers.length > 0 && (
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Attach Speakers
              </label>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {speakers.map((sp) => {
                  const selected = selectedSpeakers.includes(sp.id);
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => toggleSpeaker(sp.id)}
                      className={`border px-3 py-1.5 text-xs transition-colors ${
                        selected
                          ? "border-[#C4F05A] bg-[#C4F05A] font-semibold text-black"
                          : "border-white/12 text-[#92918F] hover:text-[#F5F5F0]"
                      }`}
                    >
                      {sp.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 items-center justify-center rounded-full bg-[#C4F05A] px-6 text-sm font-semibold text-black hover:bg-[#A5D94B] hover:text-black disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Session"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="py-8 font-mono text-xs text-[#92918F]">
          Loading sessions...
        </div>
      ) : sessions.length === 0 ? (
        <div className="border-b border-white/8 py-12">
          <p className="text-base font-medium text-[#F5F5F0]">
            No sessions scheduled yet.
          </p>
          <p className="mt-1 text-sm text-[#92918F]">
            Add sessions to publish an agenda on your public event page.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-white/8 border-b border-white/8">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="flex items-start justify-between gap-4 py-5"
            >
              <div>
                <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                  <span className="inline-flex items-center gap-1 text-[#C4F05A]">
                    <Clock className="h-3.5 w-3.5" />
                    {s.start_time} – {s.end_time}
                  </span>
                  <span className="text-[#9878FF]">{s.track}</span>
                  {s.room && (
                    <span className="text-[#92918F]">· {s.room.name}</span>
                  )}
                </div>
                <h3 className="mt-1.5 text-lg font-medium text-[#F5F5F0]">
                  {s.title}
                </h3>
                {s.speakers.length > 0 && (
                  <p className="mt-1 font-mono text-xs text-[#92918F]">
                    Speakers: {s.speakers.map((sp) => sp.name).join(", ")}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleDelete(s.id)}
                aria-label="Delete session"
                className="text-[#92918F] hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EventSessionsInner() {
  const params = useParams<{ id: string }>();
  return (
    <EventWorkspaceShell eventId={params.id}>
      {({ event }) => <SessionsManager event={event} />}
    </EventWorkspaceShell>
  );
}

export default function EventSessionsPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse bg-white/4" />}>
      <EventSessionsInner />
    </Suspense>
  );
}
