"use client";

import { useEffect, useState, type FormEvent } from "react";
import { MapPin, Plus, Trash } from "@phosphor-icons/react";
import { v1Fetch, type Venue } from "@/lib/api";
import { BentoCard, StatusPill } from "@/components/ui/BentoPrimitives";

export default function VenuesLibraryPage() {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [mapUrl, setMapUrl] = useState("");
  const [totalCapacity, setTotalCapacity] = useState(250);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  // Room creation state per venue
  const [roomDrafts, setRoomDrafts] = useState<
    Record<string, { name: string; capacity: number; floor: string }>
  >({});

  const loadVenues = async () => {
    setLoading(true);
    try {
      const data = await v1Fetch<Venue[]>("/venues");
      setVenues(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load venues");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVenues();
  }, []);

  const handleCreateVenue = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await v1Fetch("/venues", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          address: address.trim(),
          city: city.trim(),
          map_url: mapUrl.trim() || null,
          total_capacity: Number(totalCapacity) || 100,
          notes: notes.trim() || null,
        }),
      });
      setName("");
      setAddress("");
      setCity("");
      setMapUrl("");
      setTotalCapacity(250);
      setNotes("");
      setShowForm(false);
      await loadVenues();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create venue");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteVenue = async (id: string) => {
    try {
      await v1Fetch(`/venues/${id}`, { method: "DELETE" });
      await loadVenues();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete venue");
    }
  };

  const handleAddRoom = async (venueId: string) => {
    const draft = roomDrafts[venueId];
    if (!draft?.name?.trim()) return;
    try {
      await v1Fetch(`/venues/${venueId}/rooms`, {
        method: "POST",
        body: JSON.stringify({
          name: draft.name.trim(),
          capacity: Number(draft.capacity) || 50,
          floor_or_block: draft.floor?.trim() || null,
        }),
      });
      setRoomDrafts((prev) => ({
        ...prev,
        [venueId]: { name: "", capacity: 50, floor: "" },
      }));
      await loadVenues();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add room");
    }
  };

  const handleDeleteRoom = async (venueId: string, roomId: string) => {
    try {
      await v1Fetch(`/venues/${venueId}/rooms/${roomId}`, { method: "DELETE" });
      await loadVenues();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete room");
    }
  };

  const inputClass =
    "mt-1.5 h-11 w-full rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] px-4 text-sm text-[#18181B] placeholder:text-[#6B7280] focus:border-[#18181B] focus:bg-white focus:outline-none";

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <StatusPill tone="lavender">Organizer Library</StatusPill>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#18181B]">
            Venues &amp; Rooms
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Maintain reusable venues and halls to assign across events and sessions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[#D4F65B] px-5 text-xs font-bold text-[#18181B] hover:opacity-90"
        >
          <Plus size={14} weight="bold" />
          <span>{showForm ? "Cancel" : "Add Venue"}</span>
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {showForm && (
        <BentoCard className="p-6 sm:p-7">
          <form onSubmit={handleCreateVenue} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Venue Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Turing Auditorium"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bengaluru"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Street Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="100 Feet Road, Indiranagar"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Total Capacity
                </label>
                <input
                  type="number"
                  min={1}
                  value={totalCapacity}
                  onChange={(e) => setTotalCapacity(Number(e.target.value))}
                  className={`${inputClass} tabular-nums`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Google Maps URL
                </label>
                <input
                  type="url"
                  value={mapUrl}
                  onChange={(e) => setMapUrl(e.target.value)}
                  placeholder="https://maps.google.com/..."
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Gate 2 entry, AV support available"
                  className={inputClass}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#18181B] px-6 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Venue"}
            </button>
          </form>
        </BentoCard>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-3xl bg-white" />
          ))}
        </div>
      ) : venues.length === 0 ? (
        <BentoCard className="p-12 text-center">
          <MapPin size={28} weight="duotone" className="mx-auto text-[#6B7280]" />
          <p className="mt-3 text-base font-semibold text-[#18181B]">
            No venues saved yet.
          </p>
          <p className="mt-1 text-sm text-[#6B7280]">
            Add reusable venues and rooms/halls here, then attach them to any event or session.
          </p>
        </BentoCard>
      ) : (
        <div className="space-y-4">
          {venues.map((v) => {
            const draft = roomDrafts[v.id] || {
              name: "",
              capacity: 50,
              floor: "",
            };
            return (
              <BentoCard key={v.id} className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                      <MapPin size={14} />
                      <span>{v.city || "City TBA"}</span>
                      <span className="text-muted-foreground">·</span>
                      <span className="text-muted-foreground">
                        {v.total_capacity} total capacity
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-xl font-semibold text-foreground">
                      {v.name}
                    </h2>
                    {v.address && (
                      <p className="mt-1 text-sm text-muted-foreground">{v.address}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteVenue(v.id)}
                    aria-label="Delete venue"
                    className="text-muted-foreground hover:text-red-400"
                  >
                    <Trash size={15} />
                  </button>
                </div>

                {/* Rooms inside venue */}
                <div className="mt-5 border-t border-border pt-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Rooms / Halls ({v.rooms.length})
                  </p>
                  {v.rooms.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-3">
                      {v.rooms.map((r) => (
                        <div
                          key={r.id}
                          className="flex items-center gap-3 border border-border px-3 py-1.5 font-mono text-xs text-foreground"
                        >
                          <span>
                            {r.name} ({r.capacity})
                            {r.floor_or_block ? ` · ${r.floor_or_block}` : ""}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteRoom(v.id, r.id)}
                            className="text-muted-foreground hover:text-red-400"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <input
                      type="text"
                      value={draft.name}
                      onChange={(e) =>
                        setRoomDrafts((prev) => ({
                          ...prev,
                          [v.id]: { ...draft, name: e.target.value },
                        }))
                      }
                      placeholder="Room / Hall name"
                      className="border-b border-border bg-transparent pb-1.5 text-xs text-foreground focus:border-[#7C3AED] focus:outline-none"
                    />
                    <input
                      type="number"
                      min={1}
                      value={draft.capacity}
                      onChange={(e) =>
                        setRoomDrafts((prev) => ({
                          ...prev,
                          [v.id]: {
                            ...draft,
                            capacity: Number(e.target.value),
                          },
                        }))
                      }
                      placeholder="Capacity"
                      className="w-24 border-b border-border bg-transparent pb-1.5 font-mono text-xs text-foreground focus:border-[#7C3AED] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={draft.floor}
                      onChange={(e) =>
                        setRoomDrafts((prev) => ({
                          ...prev,
                          [v.id]: { ...draft, floor: e.target.value },
                        }))
                      }
                      placeholder="Floor / Block"
                      className="w-32 border-b border-border bg-transparent pb-1.5 text-xs text-foreground focus:border-[#7C3AED] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddRoom(v.id)}
                      className="font-mono text-xs uppercase tracking-wider text-[#7C3AED] dark:text-[#9878FF] hover:underline"
                    >
                      + Add Room
                    </button>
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
