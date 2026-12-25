"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { v1Fetch, type EventOut, type GroupOut } from "@/lib/api";

const CATEGORIES = [
  "Tech",
  "Design",
  "Hackathon",
  "Workshop",
  "Community",
  "Music",
  "Business",
];

function NewEventContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialGroupId = searchParams.get("group_id") || "";

  const [groups, setGroups] = useState<GroupOut[]>([]);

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
      .then((list) =>
        setGroups(
          list.filter(
            (g) => g.my_role === "OWNER" || g.my_role === "ORGANIZER"
          )
        )
      )
      .catch(() => setGroups([]));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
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

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-10">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Dashboard</span>
      </Link>

      <div className="mt-6 border-b border-border pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF]">
          Host Event
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Create an Event
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Host a standalone event or associate it with one of your groups.
        </p>
      </div>

      {error && (
        <div className="mt-6 border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 max-w-3xl space-y-8">
        {/* Basic */}
        <section className="space-y-5 border-b border-border pb-8">
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Basic Information
          </h2>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Event Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Bengaluru Systems & AI Meetup"
              className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-2 w-full border-b border-border bg-background py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Community Group (Optional)
              </label>
              <select
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
                className="mt-2 w-full border-b border-border bg-background py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              >
                <option value="">Standalone Event (No Group)</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
              {groupId && (
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  Group organizers &amp; volunteers automatically inherit permissions on this event (managed in Group Settings).
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Tags (comma-separated, optional)
            </label>
            <input
              type="text"
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="react, ai, meetup"
              className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Description *
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What will attendees learn or experience?"
              className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Cover Image URL (Optional)
            </label>
            <input
              type="url"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="https://..."
              className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
            />
          </div>
        </section>

        {/* Date & Time */}
        <section className="space-y-5 border-b border-border pb-8">
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Date &amp; Time
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Start *
              </label>
              <input
                type="datetime-local"
                required
                value={startAt}
                onChange={(e) => setStartAt(e.target.value)}
                className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                End *
              </label>
              <input
                type="datetime-local"
                required
                value={endAt}
                onChange={(e) => setEndAt(e.target.value)}
                className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Timezone
              </label>
              <input
                type="text"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
              <input
                type="checkbox"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="accent-[#7C3AED]"
              />
              <span>Repeat as recurring event series</span>
            </label>

            {isRecurring && (
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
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
                    className="mt-1.5 w-full border-b border-border bg-background py-2 text-sm text-foreground"
                  >
                    <option value="DAILY">Daily</option>
                    <option value="WEEKLY">Weekly</option>
                    <option value="BIWEEKLY">Biweekly</option>
                    <option value="MONTHLY">Monthly</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Occurrences
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={52}
                    value={recurrenceCount}
                    onChange={(e) => setRecurrenceCount(Number(e.target.value))}
                    className="mt-1.5 w-full border-b border-border bg-transparent py-2 text-sm text-foreground"
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Location */}
        <section className="space-y-5 border-b border-border pb-8">
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Format &amp; Location
          </h2>

          <div className="flex gap-3">
            {(["IN_PERSON", "ONLINE", "HYBRID"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFormat(f)}
                className={`border px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                  format === f
                    ? "border-[#7C3AED] text-[#7C3AED] dark:text-[#9878FF]"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {f.replace("_", " ")}
              </button>
            ))}
          </div>

          {(format === "IN_PERSON" || format === "HYBRID") && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Venue Name
                </label>
                <input
                  type="text"
                  value={venueName}
                  onChange={(e) => setVenueName(e.target.value)}
                  placeholder="e.g. 91springboard"
                  className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  City
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Bengaluru"
                  className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Street Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  State / Region
                </label>
                <input
                  type="text"
                  value={stateRegion}
                  onChange={(e) => setStateRegion(e.target.value)}
                  placeholder="e.g. Karnataka"
                  className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Country
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="India"
                  className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
                />
              </div>
            </div>
          )}

          {(format === "ONLINE" || format === "HYBRID") && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Meeting URL
                </label>
                <input
                  type="url"
                  value={meetingUrl}
                  onChange={(e) => setMeetingUrl(e.target.value)}
                  placeholder="https://meet.google.com/..."
                  className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Joining Instructions
                </label>
                <input
                  type="text"
                  value={meetingInstructions}
                  onChange={(e) => setMeetingInstructions(e.target.value)}
                  className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
                />
              </div>
            </div>
          )}
        </section>

        {/* Registration & Visibility */}
        <section className="space-y-5 border-b border-border pb-8">
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Registration &amp; Visibility
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Pricing
              </label>
              <select
                value={isFree ? "FREE" : "PAID"}
                onChange={(e) => setIsFree(e.target.value === "FREE")}
                className="mt-2 w-full border-b border-border bg-background py-2 text-sm text-foreground"
              >
                <option value="FREE">Free Event</option>
                <option value="PAID">Paid Event</option>
              </select>
            </div>

            {!isFree && (
              <>
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Default Ticket Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={ticketName}
                    onChange={(e) => setTicketName(e.target.value)}
                    placeholder="General Admission"
                    className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Ticket Price (₹ INR) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    step="1"
                    required
                    value={ticketPriceInr}
                    onChange={(e) => setTicketPriceInr(e.target.value)}
                    placeholder="499"
                    className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Capacity (blank = unlimited)
              </label>
              <input
                type="number"
                min={1}
                value={capacityRaw}
                onChange={(e) => setCapacityRaw(e.target.value)}
                placeholder="Unlimited"
                className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Visibility
              </label>
              <select
                value={visibility}
                onChange={(e) =>
                  setVisibility(
                    e.target.value as "PUBLIC" | "PRIVATE" | "UNLISTED"
                  )
                }
                className="mt-2 w-full border-b border-border bg-background py-2 text-sm text-foreground"
              >
                <option value="PUBLIC">Public (Discoverable)</option>
                <option value="UNLISTED">Unlisted (Link Only)</option>
                <option value="PRIVATE">Private (Group Members Only)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Max Tickets / User
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={maxTicketsPerUser}
                onChange={(e) => setMaxTicketsPerUser(Number(e.target.value))}
                className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Registration Opens (Optional)
              </label>
              <input
                type="datetime-local"
                value={registrationOpensAt}
                onChange={(e) => setRegistrationOpensAt(e.target.value)}
                className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Registration Closes (Optional)
              </label>
              <input
                type="datetime-local"
                value={registrationClosesAt}
                onChange={(e) => setRegistrationClosesAt(e.target.value)}
                className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={waitlistEnabled}
                onChange={(e) => setWaitlistEnabled(e.target.checked)}
                className="accent-[#7C3AED]"
              />
              <span>Enable waitlist when capacity is reached</span>
            </label>

            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="text-muted-foreground">Initial Status:</span>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "DRAFT" | "PUBLISHED")
                }
                className="border border-border bg-background px-3 py-1 text-foreground"
              >
                <option value="PUBLISHED">Publish Now</option>
                <option value="DRAFT">Save as Draft</option>
              </select>
            </div>
          </div>
        </section>

        {/* Policies & Contact */}
        <section className="space-y-5 border-b border-border pb-8">
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Policies &amp; Contact (Optional)
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Contact Email
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="organizers@example.com"
                className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Refund Policy
              </label>
              <input
                type="text"
                value={refundPolicy}
                onChange={(e) => setRefundPolicy(e.target.value)}
                placeholder="Full refund up to 48 hours before event"
                className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Event Guidelines
            </label>
            <textarea
              rows={2}
              value={guidelines}
              onChange={(e) => setGuidelines(e.target.value)}
              placeholder="Code of conduct, entry requirements, what to bring..."
              className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
            />
          </div>
        </section>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 items-center rounded-xl bg-[#7C3AED] px-8 text-xs font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-50"
          >
            {submitting
              ? "Creating..."
              : status === "PUBLISHED"
                ? "Create & Publish"
                : "Save Draft"}
          </button>
          <Link
            href="/dashboard"
            className="px-4 py-2 text-xs text-muted-foreground hover:text-foreground"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export default function NewEventPage() {
  return (
    <Suspense fallback={<div className="py-10 px-6" />}>
      <NewEventContent />
    </Suspense>
  );
}
