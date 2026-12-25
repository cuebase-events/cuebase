"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Globe,
  MapPin,
  Repeat,
  Settings,
  Users,
} from "lucide-react";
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

function EventDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const router = useRouter();
  const { user } = useAuth();

  const [event, setEvent] = useState<EventOut | null>(null);
  const [occurrences, setOccurrences] = useState<EventOccurrenceOut[]>([]);
  const [tickets, setTickets] = useState<TicketTierOut[]>([]);
  const [questions, setQuestions] = useState<RegistrationQuestion[]>([]);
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
      const [tix, qs] = await Promise.all([
        v1Fetch<TicketTierOut[]>(`/events/${data.id}/tickets`, {
          requireAuth: false,
        }).catch(() => []),
        v1Fetch<RegistrationQuestion[]>(`/events/${data.id}/questions`, {
          requireAuth: false,
        }).catch(() => []),
      ]);
      setTickets(tix);
      if (tix.length > 0) setSelectedTicketId(tix[0].id);
      setQuestions(qs);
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
      <div className="min-h-[calc(100svh-5rem)] bg-background py-16">
        <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
          <div className="h-8 w-40 animate-pulse bg-muted" />
          <div className="h-64 w-full animate-pulse bg-muted/60" />
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-background py-20">
        <div className="mx-auto max-w-xl px-4 text-center">
          <h1 className="text-2xl font-semibold text-foreground">
            {error || "Event not found"}
          </h1>
          <Link
            href="/events"
            className="mt-6 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#7C3AED] dark:text-[#9878FF] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Events</span>
          </Link>
        </div>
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
    <div className="min-h-[calc(100svh-5rem)] bg-background pb-20">
      {event.cover_url && (
        <div className="h-56 w-full overflow-hidden border-b border-border bg-surface sm:h-80">
          <img
            src={event.cover_url}
            alt={event.title}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 lg:px-8">
        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Events</span>
        </Link>

        {/* Header */}
        <div className="mt-6 flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-wider">
              <span className="text-[#9878FF]">{event.category}</span>
              <span className="text-muted-foreground/40">·</span>
              <span className="text-[#7C3AED] dark:text-[#9878FF]">
                {event.is_free ? "Free Event" : "Paid Event"}
              </span>
              <span className="text-muted-foreground/40">·</span>
              <span className="text-muted-foreground">
                {event.format.replace("_", " ")}
              </span>
              {event.status === "CANCELLED" && (
                <>
                  <span className="text-muted-foreground/40">·</span>
                  <span className="text-red-400">CANCELLED</span>
                </>
              )}
            </div>

            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
              {event.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              {event.group ? (
                <span>
                  Hosted by{" "}
                  <Link
                    href={`/groups/${event.group.slug}`}
                    className="font-medium text-foreground hover:text-[#7C3AED] dark:text-[#9878FF]"
                  >
                    {event.group.name}
                  </Link>
                </span>
              ) : (
                event.organizer && (
                  <span>
                    Hosted by{" "}
                    <Link
                      href={`/u/${event.organizer.username}`}
                      className="font-medium text-foreground hover:text-[#7C3AED] dark:text-[#9878FF]"
                    >
                      {event.organizer.full_name || event.organizer.username}
                    </Link>
                  </span>
                )
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            {event.can_manage && (
              <Link
                href={`/dashboard/events/${event.id}`}
                className="inline-flex h-10 items-center gap-2 border border-border px-4 font-mono text-xs uppercase tracking-wider text-foreground hover:border-[#7C3AED] hover:text-[#7C3AED] dark:text-[#9878FF]"
              >
                <Settings className="h-3.5 w-3.5" />
                <span>Manage</span>
              </Link>
            )}

            {event.status === "PUBLISHED" && !regResult && (
              <button
                type="button"
                disabled={registering}
                onClick={() => {
                  if (!user) {
                    router.push(
                      `/login?callbackUrl=${encodeURIComponent(`/events/${event.slug}`)}`
                    );
                    return;
                  }
                  if (tickets.length === 0 && questions.length === 0 && event.is_free) {
                    submitRegistration();
                  } else {
                    setShowRegisterForm((v) => !v);
                  }
                }}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-[#7C3AED] px-7 text-xs font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-50"
              >
                {!user
                  ? "Sign in to Register"
                  : registering
                    ? "Registering..."
                    : "Register for Event"}
              </button>
            )}
          </div>
        </div>

        {regError && (
          <div className="mt-6 border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {regError}
          </div>
        )}

        {regResult && (
          <div className="mt-6 flex flex-col justify-between gap-4 border border-[#7C3AED]/40 bg-[#7C3AED]/10 px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[#7C3AED] dark:text-[#9878FF]">
                Registration {regResult.status}
              </p>
              <p className="mt-1 text-sm text-foreground">
                {regResult.status === "WAITLISTED"
                  ? "You are on the waitlist. We will promote you automatically if a spot opens."
                  : "Your spot is confirmed and your QR pass is ready."}
              </p>
            </div>
            <Link
              href="/my-events"
              className="inline-flex h-9 shrink-0 items-center rounded-xl bg-[#7C3AED] px-5 text-xs font-semibold text-white hover:bg-[#6D28D9]"
            >
              View Ticket
            </Link>
          </div>
        )}

        {showRegisterForm && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitRegistration();
            }}
            className="mt-8 border border-border bg-surface p-6"
          >
            <h2 className="text-base font-semibold text-foreground">
              Complete Registration
            </h2>

            {tickets.length > 0 && (
              <div className="mt-5 space-y-2.5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Select Ticket
                </p>
                <div className="divide-y divide-border border border-border">
                  {tickets.map((t) => (
                    <label
                      key={t.id}
                      className="flex cursor-pointer items-center justify-between px-4 py-3 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="ticket"
                          checked={selectedTicketId === t.id}
                          onChange={() => setSelectedTicketId(t.id)}
                          className="accent-[#7C3AED]"
                        />
                        <div>
                          <span className="font-medium text-foreground">
                            {t.name}
                          </span>
                          {t.description && (
                            <p className="text-xs text-muted-foreground">
                              {t.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="font-mono text-xs text-[#7C3AED] dark:text-[#9878FF]">
                        {t.price_paise === 0
                          ? "FREE"
                          : `₹${(t.price_paise / 100).toFixed(0)}`}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {questions.length > 0 && (
              <div className="mt-6 space-y-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Attendee Questions
                </p>
                {questions.map((q) => (
                  <div key={q.id}>
                    <label className="block text-xs font-medium text-foreground">
                      {q.label} {q.required && "*"}
                    </label>
                    <input
                      type="text"
                      required={q.required}
                      value={answers[q.id] || ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 flex items-center gap-3">
              <button
                type="submit"
                disabled={registering}
                className="inline-flex h-10 items-center rounded-xl bg-[#7C3AED] px-6 text-xs font-semibold text-white hover:bg-[#6D28D9]"
              >
                {registering ? "Confirming..." : "Confirm Registration"}
              </button>
              <button
                type="button"
                onClick={() => setShowRegisterForm(false)}
                className="px-4 py-2 text-xs text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Main Content + Details Sidebar */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-3">
          <div className="space-y-10 lg:col-span-2">
            <section>
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                About this event
              </h2>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                {event.description}
              </p>

              {event.tags.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {event.tags.map((t) => (
                    <span
                      key={t}
                      className="border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {event.agenda.length > 0 && (
              <section className="border-t border-border pt-8">
                <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Agenda
                </h2>
                <div className="mt-4 divide-y divide-border border-y border-border">
                  {event.agenda.map((item, idx) => (
                    <div key={idx} className="py-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-medium text-foreground">
                          {item.title}
                        </span>
                        {item.time && (
                          <span className="font-mono text-xs text-[#7C3AED] dark:text-[#9878FF]">
                            {item.time}
                          </span>
                        )}
                      </div>
                      {item.speaker && (
                        <p className="mt-0.5 font-mono text-xs text-[#9878FF]">
                          {item.speaker}
                        </p>
                      )}
                      {item.description && (
                        <p className="mt-1.5 text-xs text-muted-foreground">
                          {item.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {event.speakers.length > 0 && (
              <section className="border-t border-border pt-8">
                <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Speakers
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {event.speakers.map((sp, idx) => (
                    <div
                      key={idx}
                      className="border-b border-border pb-4"
                    >
                      <p className="text-sm font-semibold text-foreground">
                        {sp.name}
                      </p>
                      {(sp.title || sp.organization) && (
                        <p className="mt-0.5 font-mono text-xs text-[#9878FF]">
                          {[sp.title, sp.organization]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                      {sp.bio && (
                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                          {sp.bio}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {occurrences.length > 0 && (
              <section className="border-t border-border pt-8">
                <h2 className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  <Repeat className="h-3.5 w-3.5" />
                  <span>Upcoming Occurrences</span>
                </h2>
                <div className="mt-4 divide-y divide-border border-y border-border">
                  {occurrences.map((occ) => (
                    <div
                      key={occ.id}
                      className="flex items-center justify-between py-3 text-xs"
                    >
                      <div>
                        <span className="font-medium text-foreground">
                          {occ.title}
                        </span>
                        <p className="mt-0.5 font-mono text-muted-foreground">
                          {new Date(occ.start_at).toLocaleString("en-IN")}
                        </p>
                      </div>
                      <span
                        className={`font-mono uppercase ${
                          occ.status === "CANCELLED"
                            ? "text-red-400"
                            : "text-[#7C3AED] dark:text-[#9878FF]"
                        }`}
                      >
                        {occ.status}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {event.faqs.length > 0 && (
              <section className="border-t border-border pt-8">
                <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  FAQs
                </h2>
                <div className="mt-4 space-y-4">
                  {event.faqs.map((faq, idx) => (
                    <div key={idx} className="border-b border-border pb-4">
                      <p className="text-sm font-medium text-foreground">
                        {faq.question}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 border-t border-border pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED] dark:text-[#9878FF]" />
                <div>
                  <p className="font-medium text-foreground">{dateLabel}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {timeLabel} ({event.timezone})
                  </p>
                </div>
              </div>

              {(event.format === "IN_PERSON" || event.format === "HYBRID") && (
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9878FF]" />
                  <div>
                    <p className="font-medium text-foreground">
                      {event.venue_name || "Venue TBA"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {[event.address, event.city, event.state, event.country]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>
                </div>
              )}

              {(event.format === "ONLINE" || event.format === "HYBRID") && (
                <div className="flex items-start gap-3">
                  <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED] dark:text-[#9878FF]" />
                  <div>
                    <p className="font-medium text-foreground">Online Access</p>
                    {event.meeting_instructions ? (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {event.meeting_instructions}
                      </p>
                    ) : (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Link shared upon registration.
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">
                    {event.registered_count} registered
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                    {event.capacity != null
                      ? `${Math.max(0, event.capacity - event.registered_count)} of ${event.capacity} spots left`
                      : "Unlimited capacity"}
                  </p>
                </div>
              </div>
            </div>

            {event.guidelines && (
              <div className="border-t border-border pt-6">
                <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Guidelines
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {event.guidelines}
                </p>
              </div>
            )}

            {event.refund_policy && (
              <div className="border-t border-border pt-6">
                <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Refund Policy
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {event.refund_policy}
                </p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function EventDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100svh-5rem)] bg-background py-16" />
      }
    >
      <EventDetailContent />
    </Suspense>
  );
}
