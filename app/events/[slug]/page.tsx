"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  ExternalLink,
  Globe,
  MapPin,
  Tag,
  Ticket,
  Users,
  X,
} from "lucide-react";
import {
  apiFetch,
  type EventPublicDetail,
  type Speaker,
} from "@/lib/api";
import EventThumbnail from "@/components/EventThumbnail";
import {
  DEFAULT_PAGE_BLOCKS,
  getBgPattern,
  getEventFont,
  getEventTheme,
} from "@/lib/eventThemes";
import { useAuth } from "@/components/Providers";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function EventDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const router = useRouter();
  const { user } = useAuth();

  const [event, setEvent] = useState<EventPublicDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedTierId, setSelectedTierId] = useState<string>("");
  const [couponCode, setCouponCode] = useState("");
  const [couponInfo, setCouponInfo] = useState<{
    code: string;
    discount_paise: number;
    final_paise: number;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState<string | null>(null);

  const [activeSpeaker, setActiveSpeaker] = useState<Speaker | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const data = await apiFetch<EventPublicDetail>(`/events/${slug}`, {
          requireAuth: false,
        });
        if (!active) return;
        setEvent(data);
        if (data.tiers.length > 0) {
          setSelectedTierId(data.tiers[0].id);
        }
      } catch (err: unknown) {
        if (active) {
          setError(err instanceof Error ? err.message : "Event not found");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  const sessionsByTrack = useMemo(() => {
    if (!event) return [];
    const map = new Map<string, typeof event.sessions>();
    for (const s of event.sessions) {
      const track = s.track || "Main Track";
      if (!map.has(track)) map.set(track, []);
      map.get(track)!.push(s);
    }
    return Array.from(map.entries());
  }, [event]);

  const selectedTier = event?.tiers.find((t) => t.id === selectedTierId) || null;

  const handleValidateCoupon = async () => {
    if (!event || !selectedTier || !couponCode.trim()) return;
    setCouponError(null);
    setCouponInfo(null);
    try {
      const res = await apiFetch<{
        valid: boolean;
        code: string;
        discount_paise: number;
        final_paise: number;
      }>(`/events/${event.slug}/coupons/validate`, {
        method: "POST",
        requireAuth: false,
        body: JSON.stringify({
          code: couponCode.trim(),
          tier_id: selectedTier.id,
        }),
      });
      setCouponInfo({
        code: res.code,
        discount_paise: res.discount_paise,
        final_paise: res.final_paise,
      });
    } catch (err: unknown) {
      setCouponError(err instanceof Error ? err.message : "Invalid coupon");
    }
  };

  const handleFreeRegister = async () => {
    if (!event) return;
    if (!user) {
      router.push(`/login?callbackUrl=/events/${event.slug}`);
      return;
    }
    setSubmitting(true);
    setActionErr(null);
    setActionMsg(null);
    try {
      await apiFetch(`/events/${event.slug}/register`, {
        method: "POST",
        body: JSON.stringify({
          attendee_name: user.displayName || user.email,
          attendee_email: user.email,
        }),
      });
      setActionMsg("You're registered! View your QR pass in My Events.");
      const updated = await apiFetch<EventPublicDetail>(`/events/${slug}`, {
        requireAuth: false,
      });
      setEvent(updated);
    } catch (err: unknown) {
      setActionErr(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaidCheckout = async () => {
    if (!event || !selectedTier) return;
    if (!user) {
      router.push(`/login?callbackUrl=/events/${event.slug}`);
      return;
    }
    setSubmitting(true);
    setActionErr(null);
    setActionMsg(null);

    try {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Could not load Razorpay Checkout.");
      }

      const order = await apiFetch<{
        order_id: string;
        amount_paise: number;
        currency: string;
        key_id: string;
        registration_id: string;
        description: string;
      }>("/payments/razorpay/order", {
        method: "POST",
        body: JSON.stringify({
          type: "ticket",
          event_slug: event.slug,
          tier_id: selectedTier.id,
          coupon_code: couponInfo?.code || undefined,
          attendee_name: user.displayName || user.email,
          attendee_email: user.email,
        }),
      });

      const rzp = new window.Razorpay({
        key: order.key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount_paise,
        currency: order.currency,
        name: "Cuebase",
        description: order.description,
        order_id: order.order_id,
        prefill: {
          name: user.displayName || "",
          email: user.email || "",
        },
        theme: { color: "#C4F05A" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await apiFetch("/payments/razorpay/verify", {
              method: "POST",
              body: JSON.stringify({
                type: "ticket",
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                registration_id: order.registration_id,
              }),
            });
            setActionMsg("Payment confirmed! Your QR pass is ready in My Events.");
          } catch (err: unknown) {
            setActionErr(
              err instanceof Error ? err.message : "Payment verification failed"
            );
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => setSubmitting(false),
        },
      });
      rzp.open();
    } catch (err: unknown) {
      setActionErr(err instanceof Error ? err.message : "Checkout failed");
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#09090B] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="h-6 w-32 animate-pulse bg-white/6" />
          <div className="h-12 w-2/3 animate-pulse bg-white/6" />
          <div className="h-4 w-1/2 animate-pulse bg-white/4" />
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#09090B] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl border-y border-white/8 py-12">
          <p className="font-mono text-xs uppercase tracking-widest text-red-400">
            Not Found
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-[#F5F5F0]">
            {error || "Event not found"}
          </h1>
          <Link
            href="/events"
            className="mt-6 inline-flex items-center gap-2 text-sm text-[#C4F05A] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Events</span>
          </Link>
        </div>
      </div>
    );
  }

  const finalPricePaise = couponInfo
    ? couponInfo.final_paise
    : selectedTier?.price_paise || 0;

  const theme = getEventTheme(event.theme_preset);
  const bgPattern = getBgPattern(event.bg_pattern);
  const font = getEventFont(event.font_preset);
  const dateLabel =
    event.end_date && event.end_date !== event.start_date
      ? `${event.start_date} → ${event.end_date}`
      : event.start_date;

  const posterBlock = (
    <EventThumbnail
      preset={event.thumbnail_preset}
      imageUrl={event.thumbnail_url}
      title={event.title}
      className="aspect-square w-full"
      overlayDetails={
        event.show_details_over_thumbnail
          ? {
              title: event.title,
              category: event.category,
              dateLabel,
              venueLabel: event.city || event.venue_name,
            }
          : null
      }
    />
  );

  const headerBlock = (
    <div>
      <div className="flex flex-wrap items-center gap-4 font-mono text-xs uppercase tracking-widest">
        <span className="text-[#C4F05A]">{event.category}</span>
        <span className="text-[#92918F]">•</span>
        <span className="text-[#92918F]">{event.status}</span>
      </div>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#F5F5F0] sm:text-5xl">
        {event.title}
      </h1>
      <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 border-y border-white/8 py-5 text-sm text-[#92918F]">
        <span className="inline-flex items-center gap-2 text-[#F5F5F0]">
          <Calendar className="h-4 w-4 text-[#C4F05A]" />
          {dateLabel} • {event.start_time}
          {event.end_time ? ` – ${event.end_time}` : ""}
        </span>
        <span className="inline-flex items-center gap-2 text-[#F5F5F0]">
          <MapPin className="h-4 w-4 text-[#C4F05A]" />
          {event.venue_name}
          {event.city ? `, ${event.city}` : ""}
        </span>
        <span className="inline-flex items-center gap-2 font-mono text-xs">
          <Users className="h-4 w-4 text-[#9878FF]" />
          {event.spots_remaining} of {event.max_capacity} spots left
        </span>
      </div>
    </div>
  );

  const aboutBlock = event.description ? (
    <div>
      <h2 className="font-mono text-xs uppercase tracking-widest text-[#92918F]">
        About this event
      </h2>
      <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-[#F5F5F0]/90">
        {event.description}
      </p>
    </div>
  ) : null;

  const venueBlock = event.venue ? (
    <div className="border-t border-white/8 pt-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#C4F05A]">
            Venue
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-[#F5F5F0]">
            {event.venue.name}
          </h2>
          <p className="mt-1 text-sm text-[#92918F]">
            {event.venue.address}
            {event.venue.city ? `, ${event.venue.city}` : ""}
          </p>
        </div>
        {event.venue.map_url && (
          <a
            href={event.venue.map_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[#C4F05A] hover:underline"
          >
            <span>Open Map</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
      {event.venue.rooms.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-3">
          {event.venue.rooms.map((r) => (
            <span
              key={r.id}
              className="border border-white/10 px-3 py-1.5 font-mono text-xs text-[#92918F]"
            >
              {r.name} ({r.capacity} cap)
            </span>
          ))}
        </div>
      )}
    </div>
  ) : null;

  const sessionsBlock = (
    <div className="border-t border-white/8 pt-8">
      <p className="font-mono text-xs uppercase tracking-widest text-[#C4F05A]">
        Schedule
      </p>
      <h2 className="mt-2 text-2xl font-semibold text-[#F5F5F0]">
        Sessions &amp; Agenda
      </h2>
      {sessionsByTrack.length === 0 ? (
        <p className="mt-4 text-sm text-[#92918F]">
          Agenda will be announced soon.
        </p>
      ) : (
        <div className="mt-6 space-y-10">
          {sessionsByTrack.map(([track, trackSessions]) => (
            <div key={track}>
              <h3 className="font-mono text-xs uppercase tracking-widest text-[#9878FF]">
                {track}
              </h3>
              <div className="mt-3 divide-y divide-white/8 border-y border-white/8">
                {trackSessions.map((sess) => (
                  <div key={sess.id} className="py-5">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#C4F05A]">
                        <Clock className="h-3.5 w-3.5" />
                        {sess.start_time} – {sess.end_time}
                      </span>
                      {sess.room && (
                        <span className="font-mono text-xs text-[#92918F]">
                          {sess.room.name}
                          {sess.room.floor_or_block
                            ? ` · ${sess.room.floor_or_block}`
                            : ""}
                        </span>
                      )}
                    </div>
                    <h4 className="mt-2 text-lg font-medium text-[#F5F5F0]">
                      {sess.title}
                    </h4>
                    {sess.description && (
                      <p className="mt-1 text-sm text-[#92918F]">
                        {sess.description}
                      </p>
                    )}
                    {sess.speakers.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-3">
                        {sess.speakers.map((sp) => (
                          <button
                            key={sp.id}
                            type="button"
                            onClick={() => setActiveSpeaker(sp)}
                            className="inline-flex items-center gap-2 border border-white/10 px-3 py-1 text-xs text-[#F5F5F0] transition-colors hover:border-[#C4F05A] hover:text-[#C4F05A]"
                          >
                            <span>{sp.name}</span>
                            {sp.organization && (
                              <span className="text-[#92918F]">
                                · {sp.organization}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const speakersBlock =
    event.speakers.length > 0 ? (
      <div className="border-t border-white/8 pt-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[#C4F05A]">
          Speakers
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-[#F5F5F0]">
          Featured Speakers
        </h2>
        <div className="mt-6 grid grid-cols-1 divide-y divide-white/8 border-y border-white/8 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {event.speakers.map((sp) => (
            <button
              key={sp.id}
              type="button"
              onClick={() => setActiveSpeaker(sp)}
              className="flex items-start gap-4 p-5 text-left transition-colors hover:bg-white/[0.02]"
            >
              {sp.photo_url ? (
                <img
                  src={sp.photo_url}
                  alt={sp.name}
                  className="h-12 w-12 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#19181E] font-mono text-sm font-semibold text-[#C4F05A]">
                  {sp.name[0]?.toUpperCase()}
                </span>
              )}
              <div>
                <p className="font-semibold text-[#F5F5F0]">{sp.name}</p>
                <p className="mt-0.5 text-xs text-[#92918F]">
                  {sp.title}
                  {sp.organization ? ` @ ${sp.organization}` : ""}
                </p>
                <p className="mt-2 font-mono text-[11px] text-[#C4F05A]">
                  View bio →
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    ) : null;

  const ticketsBlock = (
    <div className="border border-white/10 bg-[#121116]/90 p-6 backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-white/8 pb-4">
        <span className="font-mono text-xs uppercase tracking-widest text-[#92918F]">
          {event.is_free ? "Free Entry" : "Tickets"}
        </span>
        <span className="font-mono text-sm font-semibold text-[#C4F05A]">
          {event.is_free ? "₹0" : "Razorpay Checkout"}
        </span>
      </div>

      {actionMsg && (
        <div className="mt-4 border-l-2 border-[#C4F05A] pl-3 text-sm text-[#F5F5F0]">
          <p>{actionMsg}</p>
          <Link
            href="/my-events"
            className="mt-2 inline-block font-mono text-xs text-[#C4F05A] underline"
          >
            Go to My Events →
          </Link>
        </div>
      )}

      {actionErr && (
        <div className="mt-4 border-l-2 border-red-400 pl-3 text-sm text-red-300">
          {actionErr}
        </div>
      )}

      {event.status !== "PUBLISHED" ? (
        <p className="mt-6 text-sm text-[#92918F]">
          Registrations are currently closed ({event.status}).
        </p>
      ) : event.spots_remaining <= 0 ? (
        <p className="mt-6 text-sm text-red-300">
          This event has reached full capacity.
        </p>
      ) : event.is_free ? (
        <div className="mt-6 space-y-4">
          <p className="text-sm text-[#92918F]">
            Instant pass with live QR check-in. Up to 250 attendees.
          </p>
          <button
            type="button"
            onClick={handleFreeRegister}
            disabled={submitting}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#C4F05A] px-6 text-sm font-semibold text-black transition-colors hover:bg-[#A5D94B] hover:text-black disabled:opacity-60"
          >
            <Ticket className="h-4 w-4 text-black" />
            <span>
              {submitting
                ? "Registering..."
                : user
                ? "Register for Free"
                : "Sign in to Register"}
            </span>
          </button>
        </div>
      ) : event.tiers.length === 0 ? (
        <p className="mt-6 text-sm text-[#92918F]">
          No ticket tiers are currently available.
        </p>
      ) : (
        <div className="mt-6 space-y-5">
          <div className="space-y-2.5">
            {event.tiers.map((tier) => {
              const soldOut = tier.sold_count >= tier.quantity;
              const isSelected = selectedTierId === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  disabled={soldOut}
                  onClick={() => {
                    setSelectedTierId(tier.id);
                    setCouponInfo(null);
                    setCouponError(null);
                  }}
                  className={`flex w-full items-center justify-between border p-3.5 text-left transition-colors ${
                    isSelected
                      ? "border-[#C4F05A] bg-[#C4F05A]/5"
                      : "border-white/10 hover:border-white/25"
                  } disabled:opacity-40`}
                >
                  <div>
                    <p className="text-sm font-medium text-[#F5F5F0]">
                      {tier.name}
                    </p>
                    {tier.description && (
                      <p className="mt-0.5 text-xs text-[#92918F]">
                        {tier.description}
                      </p>
                    )}
                    <p className="mt-1 font-mono text-[11px] text-[#92918F]">
                      {soldOut
                        ? "Sold out"
                        : `${tier.quantity - tier.sold_count} left`}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#F5F5F0]">
                    ₹{(tier.price_paise / 100).toFixed(0)}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="border-t border-white/8 pt-4">
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Promo Code
            </label>
            <div className="mt-2 flex items-center gap-2">
              <Tag className="h-4 w-4 shrink-0 text-[#92918F]" />
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="EARLY20"
                className="w-full border-b border-white/16 bg-transparent pb-1.5 font-mono text-sm text-[#F5F5F0] placeholder-[#92918F]/40 focus:border-[#C4F05A] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleValidateCoupon}
                className="font-mono text-xs uppercase tracking-wider text-[#C4F05A] hover:underline"
              >
                Apply
              </button>
            </div>
            {couponError && (
              <p className="mt-1.5 text-xs text-red-400">{couponError}</p>
            )}
            {couponInfo && (
              <p className="mt-1.5 inline-flex items-center gap-1 font-mono text-xs text-[#C4F05A]">
                <Check className="h-3.5 w-3.5" />
                {couponInfo.code} applied (-₹
                {(couponInfo.discount_paise / 100).toFixed(0)})
              </p>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-white/8 pt-4 font-mono text-sm">
            <span className="text-[#92918F]">Total</span>
            <span className="text-lg font-semibold text-[#F5F5F0]">
              ₹{(finalPricePaise / 100).toFixed(0)}
            </span>
          </div>

          <button
            type="button"
            onClick={handlePaidCheckout}
            disabled={submitting || !selectedTier}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#C4F05A] px-6 text-sm font-semibold text-black transition-colors hover:bg-[#A5D94B] hover:text-black disabled:opacity-60"
          >
            <Ticket className="h-4 w-4 text-black" />
            <span>
              {submitting
                ? "Processing..."
                : user
                ? "Pay with Razorpay"
                : "Sign in to Buy Ticket"}
            </span>
          </button>
        </div>
      )}
    </div>
  );

  const COL_SPAN_CLASS: Record<number, string> = {
    4: "lg:col-span-4",
    6: "lg:col-span-6",
    8: "lg:col-span-8",
    12: "lg:col-span-12",
  };
  const HEIGHT_PAD: Record<string, string> = {
    compact: "py-0",
    normal: "py-2",
    tall: "py-6",
  };

  const activeBlocks =
    event.page_blocks && event.page_blocks.length > 0
      ? event.page_blocks
      : DEFAULT_PAGE_BLOCKS;

  return (
    <div
      className={`relative min-h-[calc(100svh-5rem)] py-10 sm:py-16 ${theme.bgClass}`}
      style={{ fontFamily: font.fontFamily }}
    >
      {bgPattern.backgroundImage && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: bgPattern.backgroundImage,
            backgroundSize: bgPattern.backgroundSize,
          }}
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: theme.glowStyle }}
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#92918F] transition-colors hover:text-[#F5F5F0]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Events</span>
        </Link>

        {event.custom_layout_enabled ? (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {activeBlocks
              .filter((b) => b.visible)
              .map((b) => {
                const node =
                  b.type === "poster"
                    ? posterBlock
                    : b.type === "header"
                    ? headerBlock
                    : b.type === "tickets"
                    ? ticketsBlock
                    : b.type === "about"
                    ? aboutBlock
                    : b.type === "venue"
                    ? venueBlock
                    : b.type === "sessions"
                    ? sessionsBlock
                    : speakersBlock;
                if (!node) return null;
                return (
                  <div
                    key={b.id}
                    className={`${COL_SPAN_CLASS[b.col_span] || "lg:col-span-12"} ${
                      HEIGHT_PAD[b.height] || ""
                    }`}
                  >
                    {node}
                  </div>
                );
              })}
          </div>
        ) : event.layout_format === "editorial" ? (
          <div className="mx-auto mt-8 max-w-3xl space-y-10">
            <div className="mx-auto max-w-md">{posterBlock}</div>
            {headerBlock}
            {ticketsBlock}
            {aboutBlock}
            {venueBlock}
            {sessionsBlock}
            {speakersBlock}
          </div>
        ) : event.layout_format === "split-hero" ? (
          <div className="mt-8 space-y-12">
            <div className="grid grid-cols-1 items-center gap-10 border-b border-white/8 pb-10 lg:grid-cols-12">
              <div className="lg:col-span-7">{headerBlock}</div>
              <div className="lg:col-span-5">{posterBlock}</div>
            </div>
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="space-y-10 lg:col-span-8">
                {aboutBlock}
                {venueBlock}
                {sessionsBlock}
                {speakersBlock}
              </div>
              <div className="lg:col-span-4">
                <div className="sticky top-28">{ticketsBlock}</div>
              </div>
            </div>
          </div>
        ) : event.layout_format === "poster-left" ? (
          <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-4">
              {posterBlock}
              <div className="sticky top-28">{ticketsBlock}</div>
            </div>
            <div className="space-y-10 lg:col-span-8">
              {headerBlock}
              {aboutBlock}
              {venueBlock}
              {sessionsBlock}
              {speakersBlock}
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-10 lg:col-span-8">
              {headerBlock}
              {aboutBlock}
              {venueBlock}
              {sessionsBlock}
              {speakersBlock}
            </div>
            <div className="space-y-6 lg:col-span-4">
              {posterBlock}
              <div className="sticky top-28">{ticketsBlock}</div>
            </div>
          </div>
        )}
      </div>

      {/* Speaker Bio Modal */}
      {activeSpeaker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-lg border border-white/12 bg-[#121116] p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                {activeSpeaker.photo_url ? (
                  <img
                    src={activeSpeaker.photo_url}
                    alt={activeSpeaker.name}
                    className="h-14 w-14 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#C4F05A] font-mono text-lg font-semibold text-black">
                    {activeSpeaker.name[0]?.toUpperCase()}
                  </span>
                )}
                <div>
                  <h3 className="text-xl font-semibold text-[#F5F5F0]">
                    {activeSpeaker.name}
                  </h3>
                  <p className="text-sm text-[#92918F]">
                    {activeSpeaker.title}
                    {activeSpeaker.organization
                      ? ` · ${activeSpeaker.organization}`
                      : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSpeaker(null)}
                aria-label="Close speaker bio"
                className="text-[#92918F] hover:text-[#F5F5F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {activeSpeaker.bio && (
              <p className="mt-5 text-sm leading-relaxed text-[#F5F5F0]/90">
                {activeSpeaker.bio}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-4 border-t border-white/8 pt-4 font-mono text-xs">
              {activeSpeaker.social_links?.linkedin && (
                <a
                  href={activeSpeaker.social_links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#C4F05A] hover:underline"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {activeSpeaker.social_links?.twitter && (
                <a
                  href={activeSpeaker.social_links.twitter}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#C4F05A] hover:underline"
                >
                  <span>X / Twitter</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {activeSpeaker.social_links?.website && (
                <a
                  href={activeSpeaker.social_links.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#C4F05A] hover:underline"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>Website</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function EventDetailPage() {
  return (
    <Suspense
      fallback={<div className="min-h-[calc(100svh-5rem)] bg-[#09090B]" />}
    >
      <EventDetailContent />
    </Suspense>
  );
}
