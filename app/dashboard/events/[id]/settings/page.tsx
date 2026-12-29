"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { Lock, Plus, Trash } from "@phosphor-icons/react";
import SupabaseImageInput from "@/components/dashboard/SupabaseImageInput";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import { BentoCard, StatusPill } from "@/components/ui/BentoPrimitives";
import { v1Fetch, type EventOut, type RegistrationQuestion } from "@/lib/api";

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

  const [lockedQuestions, setLockedQuestions] = useState<RegistrationQuestion[]>([]);
  const [customQuestions, setCustomQuestions] = useState<RegistrationQuestion[]>([]);
  const [savingQs, setSavingQs] = useState(false);
  const [qMsg, setQMsg] = useState<string | null>(null);

  useEffect(() => {
    v1Fetch<RegistrationQuestion[]>(`/events/${event.id}/questions`)
      .then((qs) => {
        setLockedQuestions(qs.filter((q) => q.locked));
        setCustomQuestions(qs.filter((q) => !q.locked));
      })
      .catch(() => {});
  }, [event.id]);

  const handleAddCustomQuestion = () => {
    setCustomQuestions((prev) => [
      ...prev,
      {
        id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        label: "",
        question_type: "SHORT_TEXT",
        required: false,
        options: [],
      },
    ]);
  };

  const handleSaveQuestions = async () => {
    setSavingQs(true);
    setQMsg(null);
    setErr(null);
    try {
      const valid = customQuestions.filter((q) => q.label.trim().length > 0);
      const updated = await v1Fetch<RegistrationQuestion[]>(
        `/events/${event.id}/questions`,
        {
          method: "PUT",
          body: JSON.stringify({ questions: valid }),
        }
      );
      setLockedQuestions(updated.filter((q) => q.locked));
      setCustomQuestions(updated.filter((q) => !q.locked));
      setQMsg("Registration form questions saved.");
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to save questions");
    } finally {
      setSavingQs(false);
    }
  };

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
    <div className="space-y-8">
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

    {/* Registration Form & Custom Questions (All Plans) */}
    <BentoCard className="max-w-2xl space-y-5 p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold tracking-tight text-[#18181B]">
            Registration Form Fields
          </h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            Name, Email, and Phone Number are locked defaults. Add any custom questions for attendees (available on all plans).
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddCustomQuestion}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#D4F65A] px-4 text-xs font-bold text-[#18181B]"
        >
          <Plus size={14} weight="bold" />
          Add Question
        </button>
      </div>

      {qMsg && (
        <div className="rounded-xl border border-[#D4F65A] bg-[#D4F65A]/25 px-4 py-2.5 text-xs font-semibold text-[#18181B]">
          {qMsg}
        </div>
      )}

      {/* Locked Defaults */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
          Default Locked Fields
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          {(lockedQuestions.length > 0
            ? lockedQuestions
            : [
                { id: "default_name", label: "Full Name" },
                { id: "default_email", label: "Email Address" },
                { id: "default_phone", label: "Phone Number" },
              ]
          ).map((q) => (
            <div
              key={q.id}
              className="flex items-center justify-between rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] px-3.5 py-2.5 text-xs font-semibold text-[#18181B]"
            >
              <span>{q.label}</span>
              <StatusPill tone="neutral" className="px-2 py-0.5 text-[10px]">
                <Lock size={10} />
                Locked
              </StatusPill>
            </div>
          ))}
        </div>
      </div>

      {/* Custom Questions */}
      <div className="space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
          Custom Questions ({customQuestions.length})
        </p>
        {customQuestions.length === 0 ? (
          <p className="text-xs text-[#6B7280]">
            No custom questions added yet.
          </p>
        ) : (
          customQuestions.map((q, idx) => (
            <div
              key={q.id}
              className="space-y-3 rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-4"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={q.label}
                  onChange={(e) => {
                    const next = [...customQuestions];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setCustomQuestions(next);
                  }}
                  placeholder="Question prompt (e.g. GitHub profile or T-shirt size)"
                  className="h-9 flex-1 rounded-xl border border-[#E5E7EB] bg-white px-3 text-xs text-[#18181B] outline-none focus:border-[#18181B]"
                />
                <select
                  value={q.question_type}
                  onChange={(e) => {
                    const next = [...customQuestions];
                    next[idx] = {
                      ...next[idx],
                      question_type: e.target.value as RegistrationQuestion["question_type"],
                    };
                    setCustomQuestions(next);
                  }}
                  className="h-9 rounded-xl border border-[#E5E7EB] bg-white px-3 text-xs text-[#18181B]"
                >
                  <option value="SHORT_TEXT">Short Text</option>
                  <option value="LONG_TEXT">Long Text</option>
                  <option value="NUMBER">Number</option>
                  <option value="URL">URL</option>
                  <option value="SINGLE_CHOICE">Dropdown</option>
                  <option value="CHECKBOX">Yes / No Checkbox</option>
                </select>
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#18181B]">
                  <input
                    type="checkbox"
                    checked={q.required}
                    onChange={(e) => {
                      const next = [...customQuestions];
                      next[idx] = { ...next[idx], required: e.target.checked };
                      setCustomQuestions(next);
                    }}
                    className="h-4 w-4 accent-[#18181B]"
                  />
                  Required
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setCustomQuestions((prev) =>
                      prev.filter((_, i) => i !== idx)
                    )
                  }
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-red-600 hover:bg-red-50"
                >
                  <Trash size={14} />
                </button>
              </div>
              {q.question_type === "SINGLE_CHOICE" && (
                <input
                  type="text"
                  value={q.options.join(", ")}
                  onChange={(e) => {
                    const next = [...customQuestions];
                    next[idx] = {
                      ...next[idx],
                      options: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    };
                    setCustomQuestions(next);
                  }}
                  placeholder="Comma-separated options (e.g. Small, Medium, Large)"
                  className="h-9 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-xs text-[#18181B] outline-none"
                />
              )}
            </div>
          ))
        )}
      </div>

      <button
        type="button"
        disabled={savingQs}
        onClick={handleSaveQuestions}
        className="inline-flex h-10 items-center rounded-full bg-[#18181B] px-5 text-xs font-semibold text-white disabled:opacity-50"
      >
        {savingQs ? "Saving..." : "Save Registration Questions"}
      </button>
    </BentoCard>
    </div>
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
