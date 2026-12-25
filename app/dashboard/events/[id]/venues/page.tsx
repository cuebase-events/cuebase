"use client";

import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import { v1Fetch, type EventOut } from "@/lib/api";

interface EventVenueOut {
  id: string;
  event_id: string;
  name: string;
  description: string;
  address: string;
  floor_or_room: string;
  capacity?: number | null;
  status: string;
}

function VenuesContent({ event }: { event: EventOut }) {
  const [venues, setVenues] = useState<EventVenueOut[]>([]);
  const [name, setName] = useState("");
  const [floorOrRoom, setFloorOrRoom] = useState("");
  const [capacity, setCapacity] = useState("");
  const [address, setAddress] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setVenues(await v1Fetch<EventVenueOut[]>(`/events/${event.id}/venues`));
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load venues");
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
      await v1Fetch(`/events/${event.id}/venues`, {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          floor_or_room: floorOrRoom.trim(),
          address: address.trim(),
          capacity: capacity.trim() ? Number(capacity.trim()) : null,
        }),
      });
      setName("");
      setFloorOrRoom("");
      setCapacity("");
      setAddress("");
      await load();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to create venue");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setErr(null);
    try {
      await v1Fetch(`/events/${event.id}/venues/${id}`, { method: "DELETE" });
      await load();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to remove venue");
    }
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
        className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface p-5 sm:grid-cols-5"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Venue name (e.g. Main Hall)"
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        />
        <input
          type="text"
          value={floorOrRoom}
          onChange={(e) => setFloorOrRoom(e.target.value)}
          placeholder="Floor / Room"
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        />
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Building / Address"
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        />
        <input
          type="number"
          min={1}
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
          placeholder="Capacity (optional)"
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        />
        <button
          type="submit"
          disabled={saving}
          className="crayon-btn inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#7C3AED] px-4 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Add Venue</span>
        </button>
      </form>

      <div className="divide-y divide-border rounded-xl border border-border bg-surface">
        {venues.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No venues configured yet.
          </p>
        ) : (
          venues.map((v) => (
            <div key={v.id} className="flex items-center justify-between px-5 py-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <MapPin className="h-3.5 w-3.5 text-[#FF6B6B]" />
                  <span>{v.name}</span>
                </p>
                <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                  {[v.floor_or_room, v.address, v.capacity ? `Cap: ${v.capacity}` : null]
                    .filter(Boolean)
                    .join(" · ") || v.status}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(v.id)}
                className="rounded-lg border border-border p-2 text-muted-foreground hover:text-[#FF6B6B]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function EventVenuesPage() {
  const params = useParams<{ id: string }>();
  return (
    <Suspense fallback={<div className="p-8" />}>
      <EventWorkspaceShell eventId={params.id}>
        {({ event }) => <VenuesContent event={event} />}
      </EventWorkspaceShell>
    </Suspense>
  );
}
