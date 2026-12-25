"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { ArrowUpRight, Calendar, CheckCircle2, XCircle } from "lucide-react";
import { v1Fetch, type RegistrationOut } from "@/lib/api";
import { useAuth } from "@/components/Providers";

export default function MyEventsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [registrations, setRegistrations] = useState<RegistrationOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const loadRegistrations = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const data = await v1Fetch<RegistrationOut[]>("/registrations/me");
      setRegistrations(data);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load registrations");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?callbackUrl=/my-events");
      return;
    }
    loadRegistrations();
  }, [user, authLoading, router, loadRegistrations]);

  const handleCancel = async (reg: RegistrationOut) => {
    if (!window.confirm(`Cancel registration for "${reg.event_title}"?`)) return;
    setErr(null);
    try {
      await v1Fetch(`/registrations/${reg.id}/cancel`, { method: "POST" });
      await loadRegistrations();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to cancel registration");
    }
  };

  if (authLoading || !user) {
    return <div className="min-h-[calc(100svh-5rem)] bg-background" />;
  }

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-border pb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF]">
            Attendee Hub
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            My Events &amp; Tickets
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Present your QR pass at event check-in.
          </p>
        </div>

        {err && (
          <div className="mt-6 border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {err}
          </div>
        )}

        {loading ? (
          <div className="mt-8 space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-32 animate-pulse bg-muted/50" />
            ))}
          </div>
        ) : registrations.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-base font-medium text-foreground">
              No event registrations yet
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Explore upcoming events and reserve your spot.
            </p>
            <Link
              href="/events"
              className="mt-6 inline-flex h-10 items-center rounded-xl bg-[#7C3AED] px-6 text-xs font-semibold text-white hover:bg-[#6D28D9]"
            >
              Browse Events
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border border-b border-border">
            {registrations.map((reg) => {
              const showQr = reg.status === "CONFIRMED";
              return (
                <div
                  key={reg.id}
                  className="flex flex-col justify-between gap-6 py-8 sm:flex-row sm:items-center"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-wider">
                      <span
                        className={
                          reg.status === "CONFIRMED"
                            ? "text-[#7C3AED] dark:text-[#9878FF]"
                            : reg.status === "WAITLISTED"
                              ? "text-amber-300"
                              : "text-red-400"
                        }
                      >
                        {reg.status}
                      </span>
                      <span className="text-muted-foreground/40">·</span>
                      <span className="text-[#9878FF]">{reg.ticket_name}</span>
                      {reg.quantity > 1 && (
                        <>
                          <span className="text-muted-foreground/40">·</span>
                          <span className="text-muted-foreground">
                            Qty {reg.quantity}
                          </span>
                        </>
                      )}
                      {reg.checked_in && (
                        <>
                          <span className="text-muted-foreground/40">·</span>
                          <span className="inline-flex items-center gap-1 text-[#7C3AED] dark:text-[#9878FF]">
                            <CheckCircle2 className="h-3 w-3" />
                            Checked In
                          </span>
                        </>
                      )}
                    </div>

                    <Link
                      href={`/events/${reg.event_slug}`}
                      className="inline-flex items-center gap-1.5 text-xl font-semibold text-foreground hover:text-[#7C3AED] dark:text-[#9878FF]"
                    >
                      <span>{reg.event_title}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>

                    {reg.event_start_at && (
                      <p className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(reg.event_start_at).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    )}

                    {(reg.status === "CONFIRMED" ||
                      reg.status === "WAITLISTED") &&
                      !reg.checked_in && (
                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={() => handleCancel(reg)}
                            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground hover:text-red-400"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Cancel Registration</span>
                          </button>
                        </div>
                      )}
                  </div>

                  {showQr && (
                    <div className="flex shrink-0 flex-col items-center gap-2 rounded-xl border border-border bg-white p-3">
                      <QRCodeSVG value={reg.qr_code_token} size={112} />
                      <span className="font-mono text-[10px] tracking-wider text-white/70">
                        TICKET PASS
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
