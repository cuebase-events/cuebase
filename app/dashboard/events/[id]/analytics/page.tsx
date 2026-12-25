"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, BarChart3 } from "lucide-react";
import { v1Fetch } from "@/lib/api";

interface EventAnalyticsOut {
  event_id: string;
  total_registrations: number;
  confirmed: number;
  waitlisted: number;
  cancelled: number;
  checked_in: number;
  attendance_rate_pct: number;
  cancellation_rate_pct: number;
  gross_revenue_paise: number;
  net_payable_paise: number;
  advanced_unlocked: boolean;
  ticket_sales?: { ticket_name: string; count: number; revenue_paise: number }[] | null;
}

function AnalyticsContent() {
  const params = useParams<{ id: string }>();
  const eventId = params?.id;

  const [data, setData] = useState<EventAnalyticsOut | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!eventId) return;
    v1Fetch<EventAnalyticsOut>(`/events/${eventId}/analytics`)
      .then(setData)
      .catch((e: unknown) =>
        setErr(e instanceof Error ? e.message : "Failed to load analytics")
      )
      .finally(() => setLoading(false));
  }, [eventId]);

  return (
    <div className="px-4 py-10 sm:px-6 lg:px-10">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Dashboard</span>
      </Link>

      <div className="mt-6 border-b border-border pb-6">
        <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF]">
          <BarChart3 className="h-3.5 w-3.5" />
          <span>Event Analytics</span>
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-foreground">
          Performance &amp; Attendance
        </h1>
      </div>

      {err && (
        <div className="mt-6 rounded-xl border border-[#FF6B5B]/40 bg-[#FF6B5B]/10 px-4 py-3 text-xs text-[#FF6B5B]">
          {err}
        </div>
      )}

      {loading ? (
        <div className="mt-8 h-40 animate-pulse rounded-2xl bg-muted" />
      ) : data ? (
        <div className="mt-8 space-y-10">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              ["Confirmed", data.confirmed],
              ["Checked In", data.checked_in],
              ["Attendance Rate", `${data.attendance_rate_pct}%`],
              ["Net Proceeds", `₹${(data.net_payable_paise / 100).toFixed(0)}`],
            ].map(([label, val]) => (
              <div
                key={String(label)}
                className="rounded-2xl border border-border bg-surface p-5"
              >
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {label}
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-foreground">
                  {val}
                </p>
              </div>
            ))}
          </div>

          {data.advanced_unlocked && data.ticket_sales ? (
            <div className="rounded-2xl border border-border bg-surface p-6">
              <h2 className="font-display text-lg font-bold text-foreground">
                Ticket Sales Breakdown
              </h2>
              <div className="mt-4 divide-y divide-border">
                {data.ticket_sales.map((t) => (
                  <div
                    key={t.ticket_name}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <span className="font-medium text-foreground">
                      {t.ticket_name}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {t.count} sold · ₹{(t.revenue_paise / 100).toFixed(0)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-base font-bold text-foreground">
                  Unlock Advanced Analytics
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Upgrade to Organizer Plus or Network for per-tier sales breakdowns and registration trends.
                </p>
              </div>
              <Link
                href="/pricing"
                className="inline-flex h-10 shrink-0 items-center rounded-xl bg-[#7C3AED] px-5 text-xs font-semibold text-white hover:bg-[#6D28D9]"
              >
                View Plans
              </Link>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

export default function EventAnalyticsPage() {
  return (
    <Suspense fallback={<div className="p-10" />}>
      <AnalyticsContent />
    </Suspense>
  );
}
