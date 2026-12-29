"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarBlank,
  Globe,
  MapPin,
  Repeat,
  ShieldCheck,
  Ticket,
} from "@phosphor-icons/react";
import { v1Fetch, type EventOut, type GroupOut } from "@/lib/api";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";

const CATEGORIES = [
  "Tech",
  "Design",
  "Hackathon",
  "Workshop",
  "Community",
  "Music",
  "Business",
];

interface SavedVenue {
  id: string;
  name: string;
  address: string;
  city: string;
  total_capacity: number;
  notes?: string;
}

function NewEventContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialGroupId = searchParams.get("group_id") || "";

  const [groups, setGroups] = useState<GroupOut[]>([]);
  const [savedVenues, setSavedVenues] = useState<SavedVenue[]>([]);
  const [selectedVenueId, setSelectedVenueId] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Tech");
  const [tagsRaw, setTagsRaw] = useState("");
  const [groupId, setGroupId] = useState(initialGroupId);
  const [coverUrl, setCoverUrl] = useState("");

  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [timezone, setTimezone] = useState("Asia/Kolkata");

  const [format, setFormat] = useState<"IN_PERSON" | "ONLINE" | "HYBRID">(
    "IN_PERSON"
  );
  const [venueName, setVenueName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateRegion, setStateRegion] = useState("");
  const [country, setCountry] = useState("");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [meetingInstructions, setMeetingInstructions] = useState("");

  const [isFree, setIsFree] = useState(true);
  const [ticketName, setTicketName] = useState("General Admission");
  const [ticketPriceInr, setTicketPriceInr] = useState("499");
  const [ticketQty, setTicketQty] = useState("");
  const [capacityRaw, setCapacityRaw] = useState("");
  const [maxTicketsPerUser, setMaxTicketsPerUser] = useState(5);
  const [registrationOpensAt, setRegistrationOpensAt] = useState("");
  const [registrationClosesAt, setRegistrationClosesAt] = useState("");
  const [waitlistEnabled, setWaitlistEnabled] = useState(false);
  const [visibility, setVisibility] = useState<"PUBLIC" | "PRIVATE" | "UNLISTED">(
    "PUBLIC"
  );
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED">("PUBLISHED");

  const [guidelines, setGuidelines] = useState("");
  const [refundPolicy, setRefundPolicy] = useState("");
  const [contactEmail, setContactEmail] = useState("");

  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState<
    "DAILY" | "WEEKLY" | "BIWEEKLY" | "MONTHLY"
  >("WEEKLY");
  const [recurrenceCount, setRecurrenceCount] = useState(4);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    v1Fetch<GroupOut[]>("/groups/me")
      .then((list) => {
        const eligible = list.filter((g) =>
          ["OWNER", "LEADER", "MANAGER", "ORGANIZER"].includes(g.my_role || "")
        );
        setGroups(eligible);
        if (!initialGroupId && eligible.length > 0) {
          setGroupId((prev) => prev || eligible[0].id);
        }
      })
      .catch(() => setGroups([]));
    v1Fetch<SavedVenue[]>("/venues")
      .then(setSavedVenues)
      .catch(() => setSavedVenues([]));
  }, []);

  const handleSelectSavedVenue = (id: string) => {
    setSelectedVenueId(id);
    const v = savedVenues.find((item) => item.id === id);
    if (!v) return;
    setVenueName(v.name || "");
    setAddress(v.address || "");
    setCity(v.city || "");
    if (!capacityRaw.trim() && v.total_capacity) {
      setCapacityRaw(String(v.total_capacity));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!groupId) {
      setError("Please select a community group. All events must belong to a group.");
      return;
    }
    if (!startAt || !endAt) {
      setError("Please provide both start and end date/time.");
      return;
    }

    const startIso = new Date(startAt).toISOString();
    const endIso = new Date(endAt).toISOString();
    const capacity = capacityRaw.trim() ? Number(capacityRaw.trim()) : null;
    if (capacity !== null && (!Number.isFinite(capacity) || capacity < 1)) {
      setError("Capacity must be a positive number or left blank for unlimited.");
      return;
    }

    const priceNum = Number(ticketPriceInr);
    if (!isFree && (!Number.isFinite(priceNum) || priceNum <= 0)) {
      setError("Please enter a ticket price greater than ₹0 for a paid event.");
      return;
    }

    const tags = tagsRaw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    setSubmitting(true);
    try {
      const created = await v1Fetch<EventOut>("/events", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          tags,
          group_id: groupId || null,
          cover_url: coverUrl.trim() || null,
          start_at: startIso,
          end_at: endIso,
          timezone,
          format,
          venue_name: venueName.trim(),
          address: address.trim(),
          city: city.trim(),
          state: stateRegion.trim(),
          country: country.trim(),
          meeting_url: meetingUrl.trim() || null,
          meeting_instructions: meetingInstructions.trim(),
          is_free: isFree,
          capacity,
          max_tickets_per_user: Number(maxTicketsPerUser) || 5,
          registration_opens_at: registrationOpensAt
            ? new Date(registrationOpensAt).toISOString()
            : null,
          registration_closes_at: registrationClosesAt
            ? new Date(registrationClosesAt).toISOString()
            : null,
          waitlist_enabled: waitlistEnabled,
          visibility,
          status,
          guidelines: guidelines.trim(),
          refund_policy: refundPolicy.trim(),
          contact_email: contactEmail.trim() || null,
          recurrence: isRecurring
            ? {
                frequency,
                interval: 1,
                count: Number(recurrenceCount) || 4,
              }
            : null,
        }),
      });
      if (!isFree) {
        await v1Fetch(`/events/${created.id}/tickets`, {
          method: "POST",
          body: JSON.stringify({
            name: ticketName.trim() || "General Admission",
            ticket_type: "GENERAL_ADMISSION",
            price_paise: Math.round(priceNum * 100),
            quantity: ticketQty.trim() ? Number(ticketQty.trim()) : null,
          }),
        });
      }
      router.push(`/dashboard/events/${created.id}`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to create event");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "mt-1.5 h-11 w-full rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] px-4 text-sm text-[#18181B] placeholder:text-[#6B7280] focus:border-[#18181B] focus:bg-white focus:outline-none";

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#18181B] hover:border-[#18181B]/30"
        >
          <ArrowLeft size={14} />
          <span>Back to Dashboard</span>
        </Link>
        <StatusPill tone="lavender">New Event Builder</StatusPill>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[#18181B]">
          Create an Event
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Host a standalone event or associate it with one of your community groups.
        </p>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Left Column: Event Details */}
        <div className="space-y-6 lg:col-span-8">
          {/* Basic Info */}
          <BentoCard className="space-y-5 p-6 sm:p-7">
            <h2 className="text-base font-bold tracking-tight text-[#18181B]">
              Basic Information
            </h2>

            <div>
              <label className="block text-xs font-semibold text-[#18181B]">
                Event Title *
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Bengaluru Systems Meetup #12"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={inputClass}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Community Group *
                </label>
                {groups.length === 0 ? (
                  <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    You need a community group where you are Owner, Leader, or Manager before creating an event.{" "}
                    <Link href="/dashboard/groups" className="font-bold underline">
                      Create or manage a group
                    </Link>
                  </div>
                ) : (
                  <select
                    required
                    value={groupId}
                    onChange={(e) => setGroupId(e.target.value)}
                    className={inputClass}
                  >
                    <option value="" disabled>
                      Select a group...
                    </option>
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                )}
                {groupId && (
                  <p className="mt-1.5 text-[11px] text-[#6B7280]">
                    Group leaders, managers &amp; volunteers automatically inherit permissions from Group Settings.
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#18181B]">
                Description *
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will attendees learn or experience?"
                className="mt-1.5 w-full rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-4 text-sm text-[#18181B] placeholder:text-[#6B7280] focus:border-[#18181B] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={tagsRaw}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  placeholder="react, ai, meetup"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Cover Image URL (Optional)
                </label>
                <input
                  type="url"
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  placeholder="https://..."
                  className={inputClass}
                />
              </div>
            </div>
          </BentoCard>

          {/* Date & Time */}
          <BentoCard className="space-y-5 p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-[#18181B]">
              <CalendarBlank size={18} weight="duotone" />
              <span>Date &amp; Time</span>
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Start *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={startAt}
                  onChange={(e) => setStartAt(e.target.value)}
                  className={`${inputClass} tabular-nums`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  End *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={endAt}
                  onChange={(e) => setEndAt(e.target.value)}
                  className={`${inputClass} tabular-nums`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Timezone
                </label>
                <input
                  type="text"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="border-t border-[#E5E7EB] pt-4">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#18181B]">
                <input
                  type="checkbox"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                  className="h-4 w-4 accent-[#18181B]"
                />
                <Repeat size={15} />
                <span>Repeat as recurring event series</span>
              </label>

              {isRecurring && (
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#18181B]">
                      Frequency
                    </label>
                    <select
                      value={frequency}
                      onChange={(e) =>
                        setFrequency(
                          e.target.value as
                            | "DAILY"
                            | "WEEKLY"
                            | "BIWEEKLY"
                            | "MONTHLY"
                        )
                      }
                      className={inputClass}
                    >
                      <option value="DAILY">Daily</option>
                      <option value="WEEKLY">Weekly</option>
                      <option value="BIWEEKLY">Biweekly</option>
                      <option value="MONTHLY">Monthly</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#18181B]">
                      Occurrences
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={52}
                      value={recurrenceCount}
                      onChange={(e) => setRecurrenceCount(Number(e.target.value))}
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>
                </div>
              )}
            </div>
          </BentoCard>

          {/* Format & Location */}
          <BentoCard className="space-y-5 p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-[#18181B]">
              {format === "ONLINE" ? (
                <Globe size={18} weight="duotone" />
              ) : (
                <MapPin size={18} weight="duotone" />
              )}
              <span>Format &amp; Location</span>
            </h2>

            <div className="flex flex-wrap gap-2">
              {(["IN_PERSON", "ONLINE", "HYBRID"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFormat(f)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    format === f
                      ? "bg-[#18181B] text-white"
                      : "border border-[#E5E7EB] bg-[#F3F4F6] text-[#6B7280] hover:text-[#18181B]"
                  }`}
                >
                  {f.replace("_", " ")}
                </button>
              ))}
            </div>

            {(format === "IN_PERSON" || format === "HYBRID") && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-semibold text-[#18181B]">
                      Pick from Saved Venues
                    </label>
                    <Link
                      href="/dashboard/venues"
                      className="text-[11px] font-semibold text-[#18181B] underline"
                    >
                      Manage Venues
                    </Link>
                  </div>
                  <select
                    value={selectedVenueId}
                    onChange={(e) => handleSelectSavedVenue(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#18181B] outline-none focus:border-[#18181B]"
                  >
                    <option value="">
                      {savedVenues.length > 0
                        ? "— Select a saved venue or enter manually below —"
                        : "No saved venues yet — enter details below"}
                    </option>
                    {savedVenues.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                        {v.city ? ` · ${v.city}` : ""}
                        {v.total_capacity ? ` (Cap ${v.total_capacity})` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#18181B]">
                    Venue Name
                  </label>
                  <input
                    type="text"
                    value={venueName}
                    onChange={(e) => setVenueName(e.target.value)}
                    placeholder="e.g. 91springboard"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#18181B]">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Bengaluru"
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
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#18181B]">
                    State / Region
                  </label>
                  <input
                    type="text"
                    value={stateRegion}
                    onChange={(e) => setStateRegion(e.target.value)}
                    placeholder="e.g. Karnataka"
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#18181B]">
                    Country
                  </label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="India"
                    className={inputClass}
                  />
                </div>
                </div>
              </div>
            )}

            {(format === "ONLINE" || format === "HYBRID") && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#18181B]">
                    Meeting URL
                  </label>
                  <input
                    type="url"
                    value={meetingUrl}
                    onChange={(e) => setMeetingUrl(e.target.value)}
                    placeholder="https://meet.google.com/..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#18181B]">
                    Joining Instructions
                  </label>
                  <input
                    type="text"
                    value={meetingInstructions}
                    onChange={(e) => setMeetingInstructions(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            )}
          </BentoCard>

          {/* Policies & Contact */}
          <BentoCard className="space-y-4 p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-[#18181B]">
              <ShieldCheck size={18} weight="duotone" />
              <span>Policies &amp; Contact (Optional)</span>
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="organizers@example.com"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Refund Policy
                </label>
                <input
                  type="text"
                  value={refundPolicy}
                  onChange={(e) => setRefundPolicy(e.target.value)}
                  placeholder="Full refund up to 48 hours before event"
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#18181B]">
                Event Guidelines
              </label>
              <textarea
                rows={2}
                value={guidelines}
                onChange={(e) => setGuidelines(e.target.value)}
                placeholder="Code of conduct, entry requirements, what to bring..."
                className="mt-1.5 w-full rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-4 text-sm text-[#18181B] placeholder:text-[#6B7280] focus:border-[#18181B] focus:bg-white focus:outline-none"
              />
            </div>
          </BentoCard>
        </div>

        {/* Right Column: Sticky Dark Charcoal Anchor Card */}
        <div className="lg:col-span-4">
          <DarkAnchorCard className="sticky top-6 space-y-5 p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                <Ticket size={16} weight="duotone" className="text-[#D4F65B]" />
                <span>Ticketing &amp; Publish</span>
              </span>
              <StatusPill tone={isFree ? "lime" : "lavender"}>
                {isFree ? "Free (₹0)" : "Paid (4% fee)"}
              </StatusPill>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-full bg-white/10 p-1">
              <button
                type="button"
                onClick={() => setIsFree(true)}
                className={`h-9 rounded-full text-xs font-semibold transition-colors ${
                  isFree ? "bg-[#D4F65B] text-[#18181B]" : "text-zinc-300"
                }`}
              >
                Free Event
              </button>
              <button
                type="button"
                onClick={() => setIsFree(false)}
                className={`h-9 rounded-full text-xs font-semibold transition-colors ${
                  !isFree ? "bg-[#D4F65B] text-[#18181B]" : "text-zinc-300"
                }`}
              >
                Paid Event
              </button>
            </div>

            {!isFree && (
              <div className="space-y-3 rounded-2xl bg-white/5 p-4">
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-300">
                    Default Ticket Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={ticketName}
                    onChange={(e) => setTicketName(e.target.value)}
                    placeholder="General Admission"
                    className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-xs text-white focus:border-[#D4F65B] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-300">
                      Price (₹ INR) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      step="1"
                      required
                      value={ticketPriceInr}
                      onChange={(e) => setTicketPriceInr(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-xs text-white tabular-nums focus:border-[#D4F65B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-300">
                      Ticket Qty
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={ticketQty}
                      onChange={(e) => setTicketQty(e.target.value)}
                      placeholder="Unlimited"
                      className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-xs text-white tabular-nums focus:border-[#D4F65B] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400">
                  Capacity
                </label>
                <input
                  type="number"
                  min={1}
                  value={capacityRaw}
                  onChange={(e) => setCapacityRaw(e.target.value)}
                  placeholder="Unlimited"
                  className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-xs text-white tabular-nums focus:border-[#D4F65B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400">
                  Max / User
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={maxTicketsPerUser}
                  onChange={(e) => setMaxTicketsPerUser(Number(e.target.value))}
                  className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-xs text-white tabular-nums focus:border-[#D4F65B] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400">
                  Visibility
                </label>
                <select
                  value={visibility}
                  onChange={(e) =>
                    setVisibility(
                      e.target.value as "PUBLIC" | "PRIVATE" | "UNLISTED"
                    )
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#27272A] px-2.5 text-xs text-white focus:outline-none"
                >
                  <option value="PUBLIC">Public</option>
                  <option value="UNLISTED">Unlisted</option>
                  <option value="PRIVATE">Private</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400">
                  Initial Status
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as "DRAFT" | "PUBLISHED")
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#27272A] px-2.5 text-xs text-white focus:outline-none"
                >
                  <option value="PUBLISHED">Publish Now</option>
                  <option value="DRAFT">Save as Draft</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400">
                  Registration Opens (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={registrationOpensAt}
                  onChange={(e) => setRegistrationOpensAt(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-xs text-white tabular-nums focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400">
                  Registration Closes (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={registrationClosesAt}
                  onChange={(e) => setRegistrationClosesAt(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-xs text-white tabular-nums focus:outline-none"
                />
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={waitlistEnabled}
                onChange={(e) => setWaitlistEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#D4F65B]"
              />
              <span>Enable waitlist when capacity is reached</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[#D4F65B] px-6 text-sm font-bold text-[#18181B] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {submitting
                ? "Creating..."
                : status === "PUBLISHED"
                  ? "Create & Publish"
                  : "Save Draft"}
            </button>
          </DarkAnchorCard>
        </div>
      </form>
    </div>
  );
}

export default function NewEventPage() {
  return (
    <Suspense fallback={<div className="p-8" />}>
      <NewEventContent />
    </Suspense>
  );
}
