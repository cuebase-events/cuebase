"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import EventAppearancePicker from "@/components/dashboard/EventAppearancePicker";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import { apiFetch, type EventManage, type Venue } from "@/lib/api";

const CATEGORIES = [
  "Tech",
  "Design",
  "Hackathon",
  "Workshop",
  "Community",
  "Music",
  "Business",
];

function SettingsForm({
  event,
  reload,
}: {
  event: EventManage;
  reload: () => Promise<void>;
}) {
  const router = useRouter();
  const [venues, setVenues] = useState<Venue[]>([]);

  const [title, setTitle] = useState(event.title);
  const [description, setDescription] = useState(event.description);
  const [category, setCategory] = useState(event.category);
  const [startDate, setStartDate] = useState(event.start_date);
  const [endDate, setEndDate] = useState(event.end_date || "");
  const [startTime, setStartTime] = useState(event.start_time);
  const [endTime, setEndTime] = useState(event.end_time || "");
  const [venueId, setVenueId] = useState(event.venue_id || "");
  const [venueName, setVenueName] = useState(event.venue_name);
  const [city, setCity] = useState(event.city);
  const [maxCapacity, setMaxCapacity] = useState(event.max_capacity);
  const [themePreset, setThemePreset] = useState(event.theme_preset || "midnight");
  const [bgPattern, setBgPattern] = useState(event.bg_pattern || "none");
  const [layoutFormat, setLayoutFormat] = useState(event.layout_format || "classic");
  const [fontPreset, setFontPreset] = useState(event.font_preset || "geist");
  const [thumbnailPreset, setThumbnailPreset] = useState(
    event.thumbnail_preset || "lime-orbit"
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(event.thumbnail_url || "");
  const [showDetailsOverThumbnail, setShowDetailsOverThumbnail] = useState(
    Boolean(event.show_details_over_thumbnail)
  );

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    apiFetch<Venue[]>("/venues")
      .then(setVenues)
      .catch(() => setVenues([]));
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      await apiFetch(`/events/${event.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          start_date: startDate,
          end_date: endDate || null,
          start_time: startTime.trim(),
          end_time: endTime.trim() || null,
          venue_id: venueId || null,
          venue_name: venueName.trim(),
          city: city.trim(),
          max_capacity: Number(maxCapacity),
          theme_preset: themePreset,
          bg_pattern: bgPattern,
          layout_format: layoutFormat,
          font_preset: fontPreset,
          thumbnail_preset: thumbnailPreset,
          thumbnail_url: thumbnailUrl.trim() || null,
          show_details_over_thumbnail: showDetailsOverThumbnail,
        }),
      });
      setMsg("Settings saved.");
      await reload();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await apiFetch(`/events/${event.id}`, { method: "DELETE" });
      router.push("/dashboard");
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to delete event");
    }
  };

  return (
    <div className="max-w-3xl space-y-10">
      {msg && (
        <div className="border-l-2 border-[#C4F05A] pl-3 text-sm text-[#F5F5F0]">
          {msg}
        </div>
      )}
      {err && (
        <div className="border-l-2 border-red-400 pl-3 text-sm text-red-300">
          {err}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Event Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-base text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-2 w-full border-b border-white/16 bg-[#09090B] pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Max Capacity {event.is_free ? "(Max 250)" : ""}
            </label>
            <input
              type="number"
              min={1}
              max={event.is_free ? 250 : undefined}
              value={maxCapacity}
              onChange={(e) => setMaxCapacity(Number(e.target.value))}
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Start Date
            </label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              End Date (for multi-day)
            </label>
            <input
              type="date"
              min={startDate || undefined}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Start Time
            </label>
            <input
              type="text"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              End Time
            </label>
            <input
              type="text"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Linked Venue
            </label>
            <select
              value={venueId}
              onChange={(e) => {
                setVenueId(e.target.value);
                const v = venues.find((x) => x.id === e.target.value);
                if (v) {
                  setVenueName(v.name);
                  setCity(v.city);
                }
              }}
              className="mt-2 w-full border-b border-white/16 bg-[#09090B] pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            >
              <option value="">-- Manual venue --</option>
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Venue Name
            </label>
            <input
              type="text"
              value={venueName}
              onChange={(e) => setVenueName(e.target.value)}
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              City
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>
        </div>

        <EventAppearancePicker
          themePreset={themePreset}
          onThemeChange={setThemePreset}
          bgPattern={bgPattern}
          onBgPatternChange={setBgPattern}
          layoutFormat={layoutFormat}
          onLayoutFormatChange={setLayoutFormat}
          fontPreset={fontPreset}
          onFontPresetChange={setFontPreset}
          thumbnailPreset={thumbnailPreset}
          onThumbnailPresetChange={setThumbnailPreset}
          thumbnailUrl={thumbnailUrl}
          onThumbnailUrlChange={setThumbnailUrl}
          showDetailsOverThumbnail={showDetailsOverThumbnail}
          onShowDetailsOverThumbnailChange={setShowDetailsOverThumbnail}
          previewTitle={title || event.title}
        />

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 items-center justify-center rounded-full bg-[#C4F05A] px-6 text-sm font-semibold text-black hover:bg-[#A5D94B] hover:text-black disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>

      {event.role === "OWNER" && (
        <div className="border-t border-white/8 pt-8">
          <p className="font-mono text-xs uppercase tracking-widest text-red-400">
            Danger Zone
          </p>
          <p className="mt-1 text-sm text-[#92918F]">
            Deleting this event permanently removes all sessions, tickets,
            registrations, and check-ins.
          </p>
          {confirmDelete ? (
            <div className="mt-4 flex items-center gap-4">
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-red-500 px-5 text-xs font-semibold text-white hover:bg-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Confirm Permanent Delete</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="font-mono text-xs text-[#92918F] hover:text-[#F5F5F0]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-full border border-red-400/40 px-5 text-xs font-medium text-red-300 hover:border-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Event</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function EventSettingsInner() {
  const params = useParams<{ id: string }>();
  return (
    <EventWorkspaceShell eventId={params.id}>
      {({ event, reload }) => <SettingsForm event={event} reload={reload} />}
    </EventWorkspaceShell>
  );
}

export default function EventSettingsPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse bg-white/4" />}>
      <EventSettingsInner />
    </Suspense>
  );
}
