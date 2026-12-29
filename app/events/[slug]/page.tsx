"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarBlank,
  CheckCircle,
  Clock,
  Globe,
  MapPin,
  Microphone,
  Repeat,
  SlidersHorizontal,
  Ticket,
  UsersThree,
} from "@phosphor-icons/react";
import { useAuth } from "@/components/Providers";
import {
  ApiError,
  v1Fetch,
  type EventOccurrenceOut,
  type EventOut,
  type RegistrationOut,
  type RegistrationQuestion,
  type TicketTierOut,
} from "@/lib/api";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";
import {
  DiscussionThreads,
  type ThreadPost,
} from "@/components/DiscussionThreads";

function EventDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const router = useRouter();
  const { user } = useAuth();

  const [event, setEvent] = useState<EventOut | null>(null);
  const [occurrences, setOccurrences] = useState<EventOccurrenceOut[]>([]);
  const [tickets, setTickets] = useState<TicketTierOut[]>([]);
  const [questions, setQuestions] = useState<RegistrationQuestion[]>([]);
  const [discussions, setDiscussions] = useState<ThreadPost[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<string>("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [regResult, setRegResult] = useState<RegistrationOut | null>(null);
  const [regError, setRegError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEvent = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const data = await v1Fetch<EventOut>(`/events/${slug}`, {
        requireAuth: false,
      });
      setEvent(data);
      const [tix, qs, disc] = await Promise.all([
        v1Fetch<TicketTierOut[]>(`/events/${data.id}/tickets`, {
          requireAuth: false,
        }).catch(() => []),
        v1Fetch<RegistrationQuestion[]>(`/events/${data.id}/questions`, {
          requireAuth: false,
        }).catch(() => []),
        v1Fetch<ThreadPost[]>(`/events/${data.id}/discussions`, {
          requireAuth: false,
        }).catch(() => []),
      ]);
      setTickets(tix);
      if (tix.length > 0) setSelectedTicketId(tix[0].id);
      setQuestions(qs);
      setDiscussions(disc);
      if (user) {
        setAnswers((prev) => ({
          default_name: prev.default_name || user.displayName || "",
          default_email: prev.default_email || user.email || "",
          ...prev,
        }));
      }
      if (data.occurrences_count > 0) {
        const occs = await v1Fetch<EventOccurrenceOut[]>(
          `/events/${data.id}/occurrences`,
          { requireAuth: false }
        );
        setOccurrences(occs);
      }
    } catch (e: unknown) {
      if (e instanceof ApiError && e.status === 403) {
        setError("This is a private event. Join the host group to view details.");
      } else if (e instanceof ApiError && e.status === 404) {
        setError("Event not found.");
      } else {
        setError(e instanceof Error ? e.message : "Failed to load event.");
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  if (loading) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-10 sm:px-6">
        <div className="mx-auto max-w-7xl space-y-4">
          <div className="h-8 w-40 animate-pulse rounded-full bg-white" />
          <div className="h-80 w-full animate-pulse rounded-3xl bg-white" />
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-20 sm:px-6">
        <BentoCard className="mx-auto max-w-xl p-10 text-center">
          <h1 className="text-2xl font-bold text-[#18181B]">
            {error || "Event not found"}
          </h1>
          <Link
            href="/events"
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-[#18181B] px-5 text-xs font-semibold text-white"
          >
            <ArrowLeft size={14} />
            <span>Back to Events</span>
          </Link>
        </BentoCard>
      </div>
    );
  }

  const start = new Date(event.start_at);
  const end = new Date(event.end_at);
  const dateLabel = start.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const timeLabel = `${start.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  })} – ${end.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;

  const selectedTier = tickets.find((t) => t.id === selectedTicketId) || null;
  const pricePaise = selectedTier ? selectedTier.price_paise : 0;
  const remainingCapacity =
    event.capacity !== null && event.capacity !== undefined
      ? Math.max(0, event.capacity - event.registered_count)
      : null;

  const submitRegistration = async () => {
    if (!event) return;
    setRegistering(true);
    setRegError(null);
    try {
      const created = await v1Fetch<RegistrationOut>(
        `/events/${event.id}/registrations`,
        {
          method: "POST",
          body: JSON.stringify({
            ticket_id: selectedTicketId || null,
            quantity: 1,
            answers,
          }),
        }
      );

      if (created.status === "PENDING" && created.total_amount_paise > 0) {
        const order = await v1Fetch<{
          razorpay_order_id: string;
          razorpay_key_id: string;
          amount_paise: number;
          currency: string;
        }>("/payments/create", {
          method: "POST",
          body: JSON.stringify({
            payment_type: "TICKET",
            reference_id: created.id,
          }),
        });

        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => {
            const win = window as unknown as {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              Razorpay?: any;
            };
            if (!win.Razorpay) {
              reject(new Error("Razorpay Checkout unavailable"));
              return;
            }
            const rzp = new win.Razorpay({
              key: order.razorpay_key_id,
              amount: order.amount_paise,
              currency: order.currency,
              name: "Cuebase",
              description: event.title,
              order_id: order.razorpay_order_id,
              handler: async (resp: {
                razorpay_order_id: string;
                razorpay_payment_id: string;
                razorpay_signature: string;
              }) => {
                try {
                  await v1Fetch("/payments/verify", {
                    method: "POST",
                    body: JSON.stringify(resp),
                  });
                  setRegResult({ ...created, status: "CONFIRMED" });
                  setShowRegisterForm(false);
                  await loadEvent();
                  resolve();
                } catch (err) {
                  reject(err);
                }
              },
            });
            rzp.open();
          };
          script.onerror = () => reject(new Error("Failed to load Razorpay"));
          document.body.appendChild(script);
        });
        return;
      }

      setRegResult(created);
      setShowRegisterForm(false);
      await loadEvent();
    } catch (e: unknown) {
      setRegError(e instanceof Error ? e.message : "Registration failed");
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/events"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#18181B] hover:border-[#18181B]/30"
          >
            <ArrowLeft size={14} />
            <span>All Events</span>
          </Link>

          {event.can_manage && (
            <Link
              href={`/dashboard/events/${event.id}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#18181B] px-4 text-xs font-semibold text-white"
            >
              <SlidersHorizontal size={14} weight="duotone" />
              <span>Manage Event</span>
            </Link>
          )}
        </div>

        {/* 2-Column Bento Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column (White Bento Cards) */}
          <div className="space-y-6 lg:col-span-8">
            {event.cover_url && (
              <BentoCard className="overflow-hidden">
                <img
                  src={event.cover_url}
                  alt={event.title}
                  className="h-64 w-full object-cover sm:h-80"
                />
              </BentoCard>
            )}

            <BentoCard className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill tone="lavender">{event.category}</StatusPill>
                {event.is_free ? (
                  <StatusPill tone="lime">Free Event</StatusPill>
                ) : (
                  <StatusPill tone="charcoal">Paid Event</StatusPill>
                )}
                <StatusPill tone="neutral">
                  {event.format.replace("_", " ")}
                </StatusPill>
                {event.status === "CANCELLED" && (
                  <StatusPill tone="charcoal">CANCELLED</StatusPill>
                )}
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl">
                {event.title}
              </h1>

              {(event.group || event.network) && (
                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[#6B7280]">
                  {event.group && (
                    <span>
                      Hosted by{" "}
                      <Link
                        href={`/groups/${event.group.slug}`}
                        className="font-semibold text-[#18181B] underline"
                      >
                        {event.group.name}
                      </Link>
                    </span>
                  )}
                  {event.network && (
                    <Link
                      href={`/network/${event.network.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-2.5 py-0.5 text-xs font-semibold text-[#18181B] hover:border-[#18181B]"
                    >
                      {event.network.logo_url && (
                        <img
                          src={event.network.logo_url}
                          alt={event.network.name}
                          className="h-4 w-4 rounded-full object-cover"
                        />
                      )}
                      <span>Under {event.network.name}</span>
                    </Link>
                  )}
                </div>
              )}

              <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#E5E7EB] pt-6 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-2xl bg-[#F3F4F6] p-4">
                  <CalendarBlank
                    size={20}
                    weight="duotone"
                    className="mt-0.5 shrink-0 text-[#18181B]"
                  />
                  <div className="text-xs tabular-nums">
                    <p className="font-semibold text-[#18181B]">{dateLabel}</p>
                    <p className="mt-0.5 text-[#6B7280]">{timeLabel}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl bg-[#F3F4F6] p-4">
                  {event.format === "ONLINE" ? (
                    <Globe
                      size={20}
                      weight="duotone"
                      className="mt-0.5 shrink-0 text-[#18181B]"
                    />
                  ) : (
                    <MapPin
                      size={20}
                      weight="duotone"
                      className="mt-0.5 shrink-0 text-[#18181B]"
                    />
                  )}
                  <div className="text-xs">
                    <p className="font-semibold text-[#18181B]">
                      {event.format === "ONLINE"
                        ? "Online Event"
                        : event.venue_name || event.city || "Venue TBA"}
                    </p>
                    <p className="mt-0.5 text-[#6B7280]">
                      {[event.address, event.city, event.country]
                        .filter(Boolean)
                        .join(", ") || "Location details provided upon registration"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-[#E5E7EB] pt-6">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#6B7280]">
                  About this event
                </h2>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#18181B]">
                  {event.description}
                </p>
              </div>
            </BentoCard>

            {/* Schedule / Agenda Timeline */}
            {event.agenda && event.agenda.length > 0 && (
              <BentoCard className="p-6 sm:p-8">
                <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#18181B]">
                  <Clock size={18} weight="duotone" />
                  <span>Schedule &amp; Sessions</span>
                </h2>
                <div className="mt-4 divide-y divide-[#E5E7EB]">
                  {event.agenda.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#18181B]">
                          {item.title}
                        </p>
                        {item.description && (
                          <p className="mt-0.5 text-xs text-[#6B7280]">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {item.speaker && (
                          <StatusPill tone="lavender">{item.speaker}</StatusPill>
                        )}
                        {item.time && (
                          <span className="font-mono text-xs font-semibold text-[#18181B] tabular-nums">
                            {item.time}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </BentoCard>
            )}

            {/* Speakers Lineup */}
            {event.speakers && event.speakers.length > 0 && (
              <BentoCard className="p-6 sm:p-8">
                <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#18181B]">
                  <Microphone size={18} weight="duotone" />
                  <span>Speakers</span>
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {event.speakers.map((sp, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-4"
                    >
                      {sp.photo_url ? (
                        <img
                          src={sp.photo_url}
                          alt={sp.name}
                          className="h-12 w-12 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#18181B] text-sm font-bold text-white">
                          {sp.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                      <div>
                        <p className="text-sm font-bold text-[#18181B]">
                          {sp.name}
                        </p>
                        {(sp.title || sp.organization) && (
                          <p className="text-xs text-[#6B7280]">
                            {[sp.title, sp.organization].filter(Boolean).join(" · ")}
                          </p>
                        )}
                        {sp.bio && (
                          <p className="mt-1.5 text-xs text-[#6B7280]">{sp.bio}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </BentoCard>
            )}

            {/* Recurring Occurrences */}
            {occurrences.length > 0 && (
              <BentoCard className="p-6 sm:p-8">
                <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#18181B]">
                  <Repeat size={18} weight="duotone" />
                  <span>Upcoming Occurrences ({occurrences.length})</span>
                </h2>
                <div className="mt-4 divide-y divide-[#E5E7EB]">
                  {occurrences.map((occ) => (
                    <div
                      key={occ.id}
                      className="flex items-center justify-between py-3 text-xs tabular-nums"
                    >
                      <span className="font-semibold text-[#18181B]">
                        {new Date(occ.start_at).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <StatusPill tone="neutral">{occ.status}</StatusPill>
                    </div>
                  ))}
                </div>
              </BentoCard>
            )}

            {/* Event Discussions (Reddit-style threads) */}
            <BentoCard className="p-6 sm:p-8">
              <DiscussionThreads
                basePath={`/events/${event.id}/discussions`}
                posts={discussions}
                canPost={Boolean(user)}
                loginHint="Sign in to start a discussion thread, reply, or upvote."
                onReload={loadEvent}
              />
            </BentoCard>
          </div>

          {/* Right Column: Sticky Dark Charcoal Anchor Card */}
          <div className="lg:col-span-4">
            <DarkAnchorCard className="sticky top-24 p-6 sm:p-7">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <Ticket size={16} weight="duotone" className="text-[#D4F65B]" />
                  <span>Registration</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300 tabular-nums">
                  <UsersThree size={14} />
                  {remainingCapacity !== null
                    ? `${remainingCapacity} spots left`
                    : `${event.registered_count} going`}
                </span>
              </div>

              {regResult ? (
                <div className="mt-6 rounded-2xl bg-white/10 p-5">
                  <div className="flex items-center gap-2 text-[#D4F65B]">
                    <CheckCircle size={20} weight="fill" />
                    <span className="text-sm font-bold">
                      {regResult.status === "WAITLISTED"
                        ? "Added to Waitlist"
                        : "Registration Confirmed"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-zinc-300">
                    Your QR gate pass is ready in your Tickets wallet.
                  </p>
                  <Link
                    href="/tickets"
                    className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#D4F65B] text-xs font-semibold text-[#18181B]"
                  >
                    View My Ticket Pass
                  </Link>
                </div>
              ) : (
                <div className="mt-6 space-y-5">
                  {tickets.length > 0 ? (
                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        Select Ticket Tier
                      </p>
                      {tickets.map((t) => {
                        const selected = selectedTicketId === t.id;
                        const remaining =
                          t.quantity !== null && t.quantity !== undefined
                            ? Math.max(0, t.quantity - t.sold_count)
                            : null;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setSelectedTicketId(t.id)}
                            className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-colors ${
                              selected
                                ? "border-[#D4F65B] bg-white/10"
                                : "border-white/10 bg-white/5 hover:border-white/25"
                            }`}
                          >
                            <div>
                              <p className="text-sm font-bold text-white">
                                {t.name}
                              </p>
                              <p className="mt-0.5 text-xs text-zinc-400 tabular-nums">
                                {remaining !== null
                                  ? `${remaining} remaining`
                                  : "Unlimited availability"}
                              </p>
                            </div>
                            <span className="font-mono text-sm font-bold text-[#D4F65B] tabular-nums">
                              {t.price_paise === 0
                                ? "FREE"
                                : `₹${(t.price_paise / 100).toFixed(0)}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-white/5 p-4">
                      <p className="text-sm font-bold text-white">
                        {event.is_free ? "Free RSVP Pass" : "Standard Entry"}
                      </p>
                      <p className="mt-1 text-xs text-zinc-400">
                        Instant confirmation with QR check-in token.
                      </p>
                    </div>
                  )}

                  {!event.is_free && pricePaise > 0 && (
                    <div className="space-y-1.5 border-t border-white/10 pt-4 text-xs text-zinc-400 tabular-nums">
                      <div className="flex justify-between">
                        <span>Ticket Subtotal</span>
                        <span className="text-white">
                          ₹{(pricePaise / 100).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Gateway + Platform Fee</span>
                        <span>Included</span>
                      </div>
                    </div>
                  )}

                  {showRegisterForm && questions.length > 0 && (
                    <div className="space-y-3 border-t border-white/10 pt-4">
                      {questions.map((q) => (
                        <div key={q.id}>
                          <label className="block text-xs font-medium text-zinc-300">
                            {q.label} {q.required ? "*" : ""}
                          </label>
                          {q.question_type === "LONG_TEXT" ? (
                            <textarea
                              rows={2}
                              value={answers[q.id] || ""}
                              onChange={(e) =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: e.target.value,
                                }))
                              }
                              className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 p-3 text-xs text-white focus:border-[#D4F65B] focus:outline-none"
                            />
                          ) : q.question_type === "SINGLE_CHOICE" && q.options.length > 0 ? (
                            <select
                              value={answers[q.id] || ""}
                              onChange={(e) =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: e.target.value,
                                }))
                              }
                              className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-[#18181B] px-3 text-xs text-white focus:border-[#D4F65B] focus:outline-none"
                            >
                              <option value="">Select an option...</option>
                              {q.options.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          ) : q.question_type === "CHECKBOX" ? (
                            <label className="mt-1.5 flex items-center gap-2 text-xs text-zinc-200">
                              <input
                                type="checkbox"
                                checked={answers[q.id] === "yes"}
                                onChange={(e) =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [q.id]: e.target.checked ? "yes" : "",
                                  }))
                                }
                                className="h-4 w-4 accent-[#D4F65B]"
                              />
                              <span>Yes</span>
                            </label>
                          ) : (
                            <input
                              type={
                                q.question_type === "EMAIL"
                                  ? "email"
                                  : q.question_type === "NUMBER"
                                    ? "number"
                                    : q.question_type === "URL"
                                      ? "url"
                                      : q.id === "default_phone"
                                        ? "tel"
                                        : "text"
                              }
                              placeholder={
                                q.id === "default_phone" ? "+91 98765 43210" : undefined
                              }
                              value={answers[q.id] || ""}
                              onChange={(e) =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: e.target.value,
                                }))
                              }
                              className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-xs text-white focus:border-[#D4F65B] focus:outline-none"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {regError && (
                    <div className="rounded-xl border border-red-400/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                      {regError}
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={registering || event.status === "CANCELLED"}
                    onClick={() => {
                      if (!user) {
                        router.push(`/login?callbackUrl=/events/${event.slug}`);
                        return;
                      }
                      if (questions.length > 0 && !showRegisterForm) {
                        setShowRegisterForm(true);
                        return;
                      }
                      submitRegistration();
                    }}
                    className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[#D4F65B] px-6 text-sm font-bold text-[#18181B] transition-opacity hover:opacity-90 disabled:opacity-50"
                  >
                    {registering
                      ? "Processing..."
                      : event.status === "CANCELLED"
                        ? "Event Cancelled"
                        : pricePaise > 0
                          ? `Pay ₹${(pricePaise / 100).toFixed(0)} with Razorpay`
                          : "Get Free Ticket"}
                  </button>
                </div>
              )}
            </DarkAnchorCard>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EventDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3F4F6]" />}>
      <EventDetailContent />
    </Suspense>
  );
}
