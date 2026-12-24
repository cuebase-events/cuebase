"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { ArrowUpRight, Calendar, CheckCircle2, MapPin } from "lucide-react";
import { apiFetch, type RegistrationItem } from "@/lib/api";
import { useAuth } from "@/components/Providers";

export default function MyEventsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [registrations, setRegistrations] = useState<RegistrationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?callbackUrl=/my-events");
      return;
    }

    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const data = await apiFetch<RegistrationItem[]>("/me/registrations");
        if (active) setRegistrations(data);
      } catch {
        if (active) setRegistrations([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#09090B] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="h-8 w-48 animate-pulse bg-white/6" />
          <div className="h-32 w-full animate-pulse bg-white/4" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#09090B] py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-white/8 pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C4F05A]">
              Attendee Passes
            </p>
            <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#F5F5F0] sm:text-5xl">
              My Events &amp; QR Passes
            </h1>
          </div>
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C4F05A] hover:underline"
          >
            <span>Browse more events</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {registrations.length === 0 ? (
          <div className="mt-10 border-b border-white/8 py-14">
            <p className="text-lg font-medium text-[#F5F5F0]">
              You haven&apos;t registered for any events yet.
            </p>
            <p className="mt-1 text-sm text-[#92918F]">
              Once you register for a free or paid event, your live QR pass and
              checkpoint check-in history will appear here.
            </p>
            <Link
              href="/events"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#C4F05A] px-6 text-sm font-semibold text-black hover:bg-[#A5D94B] hover:text-black"
            >
              Find an Event
            </Link>
          </div>
        ) : (
          <div className="mt-8 divide-y divide-white/8 border-b border-white/8">
            {registrations.map((reg) => (
              <div
                key={reg.id}
                className="flex flex-col justify-between gap-8 py-8 md:flex-row md:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider">
                    <span className="text-[#C4F05A]">
                      {reg.tier_name || "Free Pass"}
                    </span>
                    <span className="text-[#92918F]">•</span>
                    <span className="text-[#92918F]">{reg.payment_status}</span>
                  </div>

                  <Link
                    href={`/events/${reg.event_slug}`}
                    className="mt-2 block text-2xl font-semibold text-[#F5F5F0] hover:text-[#C4F05A]"
                  >
                    {reg.event_title}
                  </Link>

                  <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#92918F] sm:text-sm">
                    <span className="inline-flex items-center gap-1.5 font-mono">
                      <Calendar className="h-3.5 w-3.5" />
                      {reg.event_end_date && reg.event_end_date !== reg.event_start_date
                        ? `${reg.event_start_date} → ${reg.event_end_date}`
                        : reg.event_start_date}{" "}
                      · {reg.event_start_time}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {reg.event_venue_name}
                      {reg.event_city ? `, ${reg.event_city}` : ""}
                    </span>
                  </div>

                  {reg.checkins.length > 0 && (
                    <div className="mt-5 border-t border-white/8 pt-4">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                        Checkpoint Attendance
                      </p>
                      <div className="mt-2 flex flex-wrap gap-4">
                        {reg.checkins.map((c) => (
                          <span
                            key={c.id}
                            className="inline-flex items-center gap-1.5 font-mono text-xs text-[#C4F05A]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Day {c.day_number} · {c.checkpoint_name} (In{" "}
                            {new Date(c.checked_in_at).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                            {c.checked_out_at
                              ? ` / Out ${new Date(
                                  c.checked_out_at
                                ).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}`
                              : ""}
                            )
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 flex-col items-center border border-white/10 bg-[#121116] p-4">
                  <div className="bg-white p-2.5">
                    <QRCodeSVG value={reg.qr_token} size={132} />
                  </div>
                  <p className="mt-2.5 font-mono text-[11px] tracking-wider text-[#92918F]">
                    {reg.qr_token}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
