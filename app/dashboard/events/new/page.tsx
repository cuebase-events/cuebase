"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import EventAppearancePicker from "@/components/dashboard/EventAppearancePicker";
import { apiFetch, type EventManage, type GroupItem, type Venue } from "@/lib/api";

const CATEGORIES = [
  "Tech",
  "Design",
  "Hackathon",
  "Workshop",
  "Community",
  "Music",
  "Business",
];

export default function NewEventPage() {
  const router = useRouter();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [groups, setGroups] = useState<GroupItem[]>([]);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Tech");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startTime, setStartTime] = useState("10:00 AM");
  const [endTime, setEndTime] = useState("");
  const [venueId, setVenueId] = useState("");
  const [groupId, setGroupId] = useState("");
  const [venueName, setVenueName] = useState("");
  const [city, setCity] = useState("");
  const [isFree, setIsFree] = useState(true);
  const [maxCapacity, setMaxCapacity] = useState(250);
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED">("PUBLISHED");
  const [themePreset, setThemePreset] = useState("midnight");
  const [bgPattern, setBgPattern] = useState("none");
  const [layoutFormat, setLayoutFormat] = useState("classic");
  const [fontPreset, setFontPreset] = useState("geist");
  const [thumbnailPreset, setThumbnailPreset] = useState("lime-orbit");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [showDetailsOverThumbnail, setShowDetailsOverThumbnail] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Venue[]>("/venues")
      .then(setVenues)
      .catch(() => setVenues([]));
    apiFetch<GroupItem[]>("/dashboard/groups")
      .then(setGroups)
      .catch(() => setGroups([]));
  }, []);

  const handleVenueSelect = (id: string) => {
    setVenueId(id);
    const v = venues.find((item) => item.id === id);
    if (v) {
      setVenueName(v.name);
      setCity(v.city);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (isFree && maxCapacity > 250) {
      setError("Free events are capped at 250 attendees.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await apiFetch<EventManage>("/events", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          slug: slug.trim() || null,
          description: description.trim(),
          category,
          start_date: startDate,
          end_date: endDate || null,
          start_time: startTime.trim(),
          end_time: endTime.trim() || null,
          venue_id: venueId || null,
          group_id: groupId || null,
          venue_name: venueName.trim(),
          city: city.trim(),
          is_free: isFree,
          max_capacity: Number(maxCapacity),
          status,
          theme_preset: themePreset,
          bg_pattern: bgPattern,
          layout_format: layoutFormat,
          font_preset: fontPreset,
          thumbnail_preset: thumbnailPreset,
          thumbnail_url: thumbnailUrl.trim() || null,
          show_details_over_thumbnail: showDetailsOverThumbnail,
        }),
      });
      router.push(`/dashboard/events/${created.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create event");
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#92918F] hover:text-[#F5F5F0]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Events</span>
      </Link>

      <div className="mt-6 border-b border-white/8 pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C4F05A]">
          New Event
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#F5F5F0]">
          Create an Event
        </h1>
      </div>

      {error && (
        <div className="mt-6 border-l-2 border-red-400 pl-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        {/* Free vs Paid Toggle */}
        <div className="grid grid-cols-1 gap-4 border-b border-white/8 pb-6 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setIsFree(true);
              if (maxCapacity > 250) setMaxCapacity(250);
            }}
            className={`border p-4 text-left transition-colors ${
              isFree
                ? "border-[#C4F05A] bg-[#C4F05A]/5"
                : "border-white/10 hover:border-white/25"
            }`}
          >
            <p className="font-mono text-xs uppercase tracking-wider text-[#C4F05A]">
              Free Event (₹0)
            </p>
            <p className="mt-1 text-xs text-[#92918F]">
              Up to 250 attendees. Optional ₹299 Extension Pack for analytics
              &amp; multiple checkpoints.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setIsFree(false)}
            className={`border p-4 text-left transition-colors ${
              !isFree
                ? "border-[#C4F05A] bg-[#C4F05A]/5"
                : "border-white/10 hover:border-white/25"
            }`}
          >
            <p className="font-mono text-xs uppercase tracking-wider text-[#C4F05A]">
              Paid Event (4% flat)
            </p>
            <p className="mt-1 text-xs text-[#92918F]">
              Multi-tier tickets, coupons, Razorpay checkout, analytics, and all
              4 volunteer roles.
            </p>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Event Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Bengaluru Systems Summit 2027"
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-base text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Custom URL Slug (optional)
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="blr-systems-2027"
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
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
              Start Date *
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
              Start Time *
            </label>
            <input
              type="text"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              placeholder="10:00 AM IST"
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              End Time (optional)
            </label>
            <input
              type="text"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              placeholder="06:00 PM IST"
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>

          {groups.length > 0 && (
            <div className="sm:col-span-2">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Host Under Group (optional)
              </label>
              <select
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
                className="mt-2 w-full border-b border-white/16 bg-[#09090B] pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              >
                <option value="">-- Standalone event --</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.city || g.category})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="sm:col-span-2">
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Select Saved Venue (optional)
            </label>
            <select
              value={venueId}
              onChange={(e) => handleVenueSelect(e.target.value)}
              className="mt-2 w-full border-b border-white/16 bg-[#09090B] pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            >
              <option value="">-- Enter venue manually --</option>
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Venue Name *
            </label>
            <input
              type="text"
              required
              value={venueName}
              onChange={(e) => setVenueName(e.target.value)}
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
              Max Capacity {isFree ? "(Max 250)" : ""}
            </label>
            <input
              type="number"
              required
              min={1}
              max={isFree ? 250 : undefined}
              value={maxCapacity}
              onChange={(e) => setMaxCapacity(Number(e.target.value))}
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Initial Status
            </label>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "DRAFT" | "PUBLISHED")
              }
              className="mt-2 w-full border-b border-white/16 bg-[#09090B] pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            >
              <option value="PUBLISHED">PUBLISHED (Live immediately)</option>
              <option value="DRAFT">DRAFT (Hidden until published)</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What attendees can expect..."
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
          previewTitle={title || "Your Event"}
        />

        <div className="pt-4">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-12 items-center justify-center rounded-full bg-[#C4F05A] px-8 text-sm font-semibold text-black hover:bg-[#A5D94B] hover:text-black disabled:opacity-50"
          >
            {submitting ? "Creating Event..." : "Create Event"}
          </button>
        </div>
      </form>
    </div>
  );
}
