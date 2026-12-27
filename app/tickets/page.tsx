"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowUpRight,
  CalendarBlank,
  Certificate,
  CheckCircle,
  Gear,
  Globe,
  MapPin,
  Ticket,
  User,
  XCircle,
} from "@phosphor-icons/react";
import {
  v1Fetch,
  type RegistrationOut,
  type UserProfile,
} from "@/lib/api";
import { useAuth } from "@/components/Providers";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";

type PassFilter = "UPCOMING" | "ATTENDED" | "PAST" | "ALL";

export default function TicketsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [registrations, setRegistrations] = useState<RegistrationOut[]>([]);
  const [filter, setFilter] = useState<PassFilter>("UPCOMING");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const [prof, regs] = await Promise.all([
        v1Fetch<UserProfile>("/users/me").catch(() => null),
        v1Fetch<RegistrationOut[]>("/registrations/me"),
      ]);
      setProfile(prof);
      setRegistrations(regs);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load profile & tickets");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?callbackUrl=/tickets");
      return;
    }
    loadData();
  }, [user, authLoading, router, loadData]);

  const handleCancel = async (reg: RegistrationOut) => {
    if (!window.confirm(`Cancel registration for "${reg.event_title}"?`)) return;
    setErr(null);
    try {
      await v1Fetch(`/registrations/${reg.id}/cancel`, { method: "POST" });
      await loadData();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to cancel registration");
    }
  };

  if (authLoading || !user) {
    return <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6]" />;
  }

  const nowMs = Date.now();
  const isPastEvent = (r: RegistrationOut) =>
    Boolean(r.event_start_at && new Date(r.event_start_at).getTime() < nowMs);

  const upcomingCount = registrations.filter(
    (r) =>
      !isPastEvent(r) &&
      ["CONFIRMED", "PENDING", "WAITLISTED"].includes(r.status)
  ).length;
  const attendedCount = registrations.filter((r) => r.checked_in).length;
  const pastCount = registrations.filter(
    (r) => isPastEvent(r) || ["CANCELLED", "REFUNDED"].includes(r.status)
  ).length;

  const filtered = registrations.filter((r) => {
    if (filter === "UPCOMING") {
      return (
        !isPastEvent(r) &&
        ["CONFIRMED", "PENDING", "WAITLISTED"].includes(r.status)
      );
    }
    if (filter === "ATTENDED") return r.checked_in;
    if (filter === "PAST") {
      return isPastEvent(r) || ["CANCELLED", "REFUNDED"].includes(r.status);
    }
    return true;
  });

  const displayName =
    profile?.full_name || user.displayName || user.email?.split("@")[0] || "Attendee";
  const initials =
    displayName
      .split(/\s+/)
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "CB";

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Profile + Stats Bento Header */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <BentoCard className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={displayName}
                  className="h-16 w-16 shrink-0 rounded-2xl object-cover"
                />
              ) : (
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#18181B] text-xl font-bold text-[#D4F65B]">
                  {initials}
                </span>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill tone="lavender">
                    @{profile?.username || user.username || "member"}
                  </StatusPill>
                  {profile?.is_verified && (
                    <StatusPill tone="lime">Verified</StatusPill>
                  )}
                </div>
                <h1 className="mt-2 truncate text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
                  {displayName}
                </h1>
                {profile?.bio ? (
                  <p className="mt-1.5 line-clamp-2 text-sm text-[#6B7280]">
                    {profile.bio}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-[#6B7280]">
                    {profile?.email || user.email}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#6B7280]">
                  {profile?.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={13} />
                      <span>{profile.location}</span>
                    </span>
                  )}
                  {profile?.website && (
                    <a
                      href={profile.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#18181B] hover:underline"
                    >
                      <Globe size={13} />
                      <span>Website</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[#E5E7EB] pt-4">
              <Link
                href="/settings"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#18181B] px-4 text-xs font-semibold text-white"
              >
                <Gear size={14} weight="duotone" />
                <span>Edit Profile</span>
              </Link>
              {(profile?.username || user.username) && (
                <Link
                  href={`/u/${profile?.username || user.username}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#18181B] hover:border-[#18181B]/30"
                >
                  <User size={14} />
                  <span>Public Profile</span>
                </Link>
              )}
              <Link
                href="/certificates"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#18181B] hover:border-[#18181B]/30"
              >
                <Certificate size={14} weight="duotone" />
                <span>Certificates</span>
              </Link>
            </div>
          </BentoCard>

          {/* Attendee Activity Summary */}
          <DarkAnchorCard className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                <Ticket size={15} weight="duotone" className="text-[#D4F65B]" />
                <span>Activity Summary</span>
              </span>
              <Link
                href="/events"
                className="text-xs font-semibold text-[#D4F65B] hover:underline"
              >
                Explore Events →
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-white/5 p-3.5">
                <p className="text-[11px] text-zinc-400">Upcoming</p>
                <p className="mt-1 text-2xl font-bold text-[#D4F65B] tabular-nums">
                  {upcomingCount}
                </p>
              </div>
              <div className="rounded-2xl bg-white/5 p-3.5">
                <p className="text-[11px] text-zinc-400">Attended</p>
                <p className="mt-1 text-2xl font-bold text-[#B7B1F2] tabular-nums">
                  {attendedCount}
                </p>
              </div>
              <div className="rounded-2xl bg-white/5 p-3.5">
                <p className="text-[11px] text-zinc-400">Past / Ended</p>
                <p className="mt-1 text-2xl font-bold text-white tabular-nums">
                  {pastCount}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs text-zinc-400 tabular-nums">
              {registrations.length} total{" "}
              {registrations.length === 1 ? "registration" : "registrations"} on Cuebase.
            </p>
          </DarkAnchorCard>
        </div>

        {err && (
          <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {err}
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["UPCOMING", `Upcoming (${upcomingCount})`],
                ["ATTENDED", `Attended (${attendedCount})`],
                ["PAST", `Past Registered (${pastCount})`],
                ["ALL", `All (${registrations.length})`],
              ] as [PassFilter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-full px-4 py-2 text-xs font-semibold tabular-nums transition-colors ${
                  filter === key
                    ? "bg-[#18181B] text-white"
                    : "border border-[#E5E7EB] bg-white text-[#6B7280] hover:text-[#18181B]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tickets & Registrations Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-56 animate-pulse rounded-3xl border border-[#E5E7EB] bg-white"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <BentoCard className="p-12 text-center">
            <Ticket size={32} weight="duotone" className="mx-auto text-[#6B7280]" />
            <p className="mt-3 text-base font-semibold text-[#18181B]">
              No passes in this view
            </p>
            <p className="mt-1 text-sm text-[#6B7280]">
              {filter === "UPCOMING"
                ? "Register for an upcoming event to get your QR gate pass."
                : "Your attended and past event registrations will appear here."}
            </p>
            <Link
              href="/events"
              className="mt-5 inline-flex h-11 items-center rounded-full bg-[#D4F65B] px-6 text-xs font-bold text-[#18181B]"
            >
              Browse Events
            </Link>
          </BentoCard>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filtered.map((reg) => {
              const showQr = reg.status === "CONFIRMED" && !isPastEvent(reg);
              const startDate = reg.event_start_at
                ? new Date(reg.event_start_at).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : "Upcoming";

              return (
                <BentoCard key={reg.id} className="overflow-hidden">
                  <div className="flex items-center justify-between bg-[#18181B] px-5 py-3.5 text-white">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          reg.checked_in ? "bg-[#D4F65B]" : "bg-[#B7B1F2]"
                        }`}
                      />
                      <span className="text-xs font-semibold tracking-tight">
                        {reg.checked_in ? "Attended · Checked In" : reg.status}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
                      x{reg.quantity} ·{" "}
                      {reg.total_amount_paise > 0
                        ? `₹${(reg.total_amount_paise / 100).toFixed(0)}`
                        : "FREE"}
                    </span>
                  </div>

                  <div className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusPill tone="lavender">
                          {reg.ticket_name || "General"}
                        </StatusPill>
                        {reg.checked_in && (
                          <StatusPill tone="lime">
                            <CheckCircle size={13} weight="fill" />
                            <span>Gate Verified</span>
                          </StatusPill>
                        )}
                      </div>

                      <h2 className="text-lg font-bold tracking-tight text-[#18181B]">
                        {reg.event_title}
                      </h2>

                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] tabular-nums">
                        <CalendarBlank size={14} weight="duotone" />
                        <span>{startDate}</span>
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        {reg.event_slug && (
                          <Link
                            href={`/events/${reg.event_slug}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#18181B] underline"
                          >
                            <span>Event Page</span>
                            <ArrowUpRight size={13} weight="bold" />
                          </Link>
                        )}
                        {!isPastEvent(reg) &&
                          ["CONFIRMED", "WAITLISTED", "PENDING"].includes(
                            reg.status
                          ) && (
                            <button
                              type="button"
                              onClick={() => handleCancel(reg)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                            >
                              <XCircle size={13} />
                              <span>Cancel</span>
                            </button>
                          )}
                      </div>
                    </div>

                    {showQr && reg.qr_code_token && (
                      <div className="flex shrink-0 flex-col items-center rounded-2xl border border-[#E5E7EB] bg-white p-3">
                        <QRCodeSVG
                          value={reg.qr_code_token}
                          size={128}
                          bgColor="#FFFFFF"
                          fgColor="#18181B"
                          level="M"
                        />
                        <span className="mt-2 font-mono text-[10px] font-semibold tracking-wider text-[#6B7280]">
                          SCAN AT GATE
                        </span>
                      </div>
                    )}
                  </div>
                </BentoCard>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
