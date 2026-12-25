"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import SupabaseImageInput from "@/components/dashboard/SupabaseImageInput";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import { v1Fetch, type EventOut } from "@/lib/api";

function SettingsContent({
  event,
  reload,
}: {
  event: EventOut;
  reload: () => Promise<void>;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(event.title);
  const [description, setDescription] = useState(event.description);
  const [coverUrl, setCoverUrl] = useState(event.cover_url || "");
  const [venueName, setVenueName] = useState(event.venue_name || "");
  const [city, setCity] = useState(event.city || "");
  const [capacityRaw, setCapacityRaw] = useState(
    event.capacity != null ? String(event.capacity) : ""
  );
  const [visibility, setVisibility] = useState(event.visibility);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      await v1Fetch(`/events/${event.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          cover_url: coverUrl.trim() || null,
          venue_name: venueName.trim(),
          city: city.trim(),
          capacity: capacityRaw.trim() ? Number(capacityRaw.trim()) : undefined,
          clear_capacity: !capacityRaw.trim(),
          visibility,
        }),
      });
      setMsg("Event settings saved.");
      await reload();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to update event");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${event.title}" permanently?`)) return;
    await v1Fetch(`/events/${event.id}`, { method: "DELETE" });
    router.push("/dashboard");
  };

  return (
    <form onSubmit={handleSave} className="max-w-2xl space-y-6">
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

      <div>
        <label className="block font-mono text-[11px] uppercase text-muted-foreground">
          Title
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3.5 text-sm text-foreground"
        />
      </div>

      <SupabaseImageInput
        label="Event Cover Image"
        value={coverUrl}
        onChange={setCoverUrl}
        entityType="EVENT"
        assetKind="cover"
        entityId={event.id}
      />

      <div>
        <label className="block font-mono text-[11px] uppercase text-muted-foreground">
          Description
        </label>
        <textarea
          rows={4}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3.5 text-sm text-foreground"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block font-mono text-[11px] uppercase text-muted-foreground">
            Venue
          </label>
          <input
            type="text"
            value={venueName}
            onChange={(e) => setVenueName(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3.5 text-sm text-foreground"
          />
        </div>
        <div>
          <label className="block font-mono text-[11px] uppercase text-muted-foreground">
            City
          </label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3.5 text-sm text-foreground"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block font-mono text-[11px] uppercase text-muted-foreground">
            Capacity (blank = unlimited)
          </label>
          <input
            type="number"
            min={1}
            value={capacityRaw}
            onChange={(e) => setCapacityRaw(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3.5 text-sm text-foreground"
          />
        </div>
        <div>
          <label className="block font-mono text-[11px] uppercase text-muted-foreground">
            Visibility
          </label>
          <select
            value={visibility}
            onChange={(e) =>
              setVisibility(e.target.value as "PUBLIC" | "PRIVATE" | "UNLISTED")
            }
            className="mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3.5 text-sm text-foreground"
          >
            <option value="PUBLIC">Public</option>
            <option value="UNLISTED">Unlisted</option>
            <option value="PRIVATE">Private</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
        <button
          type="submit"
          disabled={saving}
          className="crayon-btn h-11 rounded-lg bg-[#7C3AED] px-6 text-xs font-semibold text-white"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>

        <button
          type="button"
          onClick={handleDelete}
          className="h-11 rounded-lg border border-[#FF6B6B]/40 px-5 text-xs font-semibold text-[#FF6B6B] hover:bg-[#FF6B6B]/10"
        >
          Delete Event
        </button>
      </div>
    </form>
  );
}

function EventSettingsPageInner() {
  const params = useParams<{ id: string }>();
  return (
    <EventWorkspaceShell eventId={params.id}>
      {({ event, reload }) => <SettingsContent event={event} reload={reload} />}
    </EventWorkspaceShell>
  );
}

export default function EventSettingsPage() {
  return (
    <Suspense fallback={<div className="p-8" />}>
      <EventSettingsPageInner />
    </Suspense>
  );
}
