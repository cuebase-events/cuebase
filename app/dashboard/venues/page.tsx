"use client";

import { useEffect, useState, type FormEvent } from "react";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { apiFetch, type Venue } from "@/lib/api";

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
      const data = await apiFetch<Venue[]>("/venues");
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
      await apiFetch("/venues", {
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
      await apiFetch(`/venues/${id}`, { method: "DELETE" });
      await loadVenues();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete venue");
    }
  };

  const handleAddRoom = async (venueId: string) => {
    const draft = roomDrafts[venueId];
    if (!draft?.name?.trim()) return;
    try {
      await apiFetch(`/venues/${venueId}/rooms`, {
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
      await apiFetch(`/venues/${venueId}/rooms/${roomId}`, { method: "DELETE" });
      await loadVenues();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete room");
    }
  };

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 border-b border-white/8 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C4F05A]">
            Organizer Library
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#F5F5F0]">
            Venues &amp; Rooms
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#C4F05A] px-5 text-sm font-semibold text-black hover:bg-[#A5D94B] hover:text-black"
        >
          <Plus className="h-4 w-4 text-black" />
          <span>{showForm ? "Cancel" : "Add Venue"}</span>
        </button>
      </div>

      {error && (
        <div className="mt-4 border-l-2 border-red-400 pl-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleCreateVenue}
          className="mt-6 space-y-5 border-b border-white/8 pb-8"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Venue Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Turing Auditorium"
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                City *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bengaluru"
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Street Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="100 Feet Road, Indiranagar"
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Total Capacity
              </label>
              <input
                type="number"
                min={1}
                value={totalCapacity}
                onChange={(e) => setTotalCapacity(Number(e.target.value))}
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Google Maps URL
              </label>
              <input
                type="url"
                value={mapUrl}
                onChange={(e) => setMapUrl(e.target.value)}
                placeholder="https://maps.google.com/..."
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Notes
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Gate 2 entry, AV support available"
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 items-center justify-center rounded-full bg-[#C4F05A] px-6 text-sm font-semibold text-black hover:bg-[#A5D94B] hover:text-black disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Venue"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="py-10 font-mono text-xs text-[#92918F]">
          Loading venues...
        </div>
      ) : venues.length === 0 ? (
        <div className="border-b border-white/8 py-14">
          <p className="text-lg font-medium text-[#F5F5F0]">
            No venues saved yet.
          </p>
          <p className="mt-1 text-sm text-[#92918F]">
            Add reusable venues and rooms/halls here, then attach them to any
            event or session schedule.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-white/8 border-b border-white/8">
          {venues.map((v) => {
            const draft = roomDrafts[v.id] || {
              name: "",
              capacity: 50,
              floor: "",
            };
            return (
              <div key={v.id} className="py-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 font-mono text-xs text-[#C4F05A]">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{v.city || "City TBA"}</span>
                      <span className="text-[#92918F]">·</span>
                      <span className="text-[#92918F]">
                        {v.total_capacity} total capacity
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-xl font-semibold text-[#F5F5F0]">
                      {v.name}
                    </h2>
                    {v.address && (
                      <p className="mt-1 text-sm text-[#92918F]">{v.address}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteVenue(v.id)}
                    aria-label="Delete venue"
                    className="text-[#92918F] hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Rooms inside venue */}
                <div className="mt-5 border-t border-white/8 pt-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                    Rooms / Halls ({v.rooms.length})
                  </p>
                  {v.rooms.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-3">
                      {v.rooms.map((r) => (
                        <div
                          key={r.id}
                          className="flex items-center gap-3 border border-white/10 px-3 py-1.5 font-mono text-xs text-[#F5F5F0]"
                        >
                          <span>
                            {r.name} ({r.capacity})
                            {r.floor_or_block ? ` · ${r.floor_or_block}` : ""}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteRoom(v.id, r.id)}
                            className="text-[#92918F] hover:text-red-400"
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
                      className="border-b border-white/16 bg-transparent pb-1.5 text-xs text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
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
                      className="w-24 border-b border-white/16 bg-transparent pb-1.5 font-mono text-xs text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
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
                      className="w-32 border-b border-white/16 bg-transparent pb-1.5 text-xs text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddRoom(v.id)}
                      className="font-mono text-xs uppercase tracking-wider text-[#C4F05A] hover:underline"
                    >
                      + Add Room
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
