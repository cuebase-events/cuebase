"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Sparkles } from "lucide-react";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import {
  apiFetch,
  type EventAnalytics,
  type EventManage,
} from "@/lib/api";

function AnalyticsView({ event }: { event: EventManage }) {
  const [data, setData] = useState<EventAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const unlocked = !event.is_free || event.has_extension_pack;

  useEffect(() => {
    if (!unlocked) {
      setLoading(false);
      return;
    }
    let active = true;
    apiFetch<EventAnalytics>(`/events/${event.id}/analytics`)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((e: unknown) => {
        if (active) {
          setErr(e instanceof Error ? e.message : "Failed to load analytics");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [event.id, unlocked]);

  if (!unlocked) {
    return (
      <div className="border border-[#9878FF]/40 bg-[#121116] p-8">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#9878FF]">
          <Sparkles className="h-4 w-4" />
          <span>Extension Pack Required</span>
        </div>
        <h2 className="mt-2 text-2xl font-semibold text-[#F5F5F0]">
          Unlock Real-Time Analytics — ₹299
        </h2>
        <p className="mt-2 max-w-xl text-sm text-[#92918F]">
          Real-time check-in rates, checkpoint footfall, and attendance
          breakdowns are included in Paid Events or unlocked via the one-time
          ₹299 Extension Pack on the Overview tab.
        </p>
        <Link
          href={`/dashboard/events/${event.id}`}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#C4F05A] px-6 text-sm font-semibold text-black hover:bg-[#A5D94B] hover:text-black"
        >
          Go to Overview to Unlock
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="py-10 font-mono text-xs text-[#92918F]">
        Loading real-time analytics...
      </div>
    );
  }

  if (err || !data) {
    return <p className="text-sm text-red-300">{err || "No analytics data"}</p>;
  }

  const maxFootfall = Math.max(
    1,
    ...data.checkpoint_footfall.map((c) => c.count)
  );

  return (
    <div className="space-y-10">
      {/* Top KPIs */}
      <div className="grid grid-cols-2 divide-x divide-white/8 border-y border-white/8 sm:grid-cols-4">
        <div className="py-5 pr-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Registrations
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#F5F5F0]">
            {data.total_registrations}
          </p>
        </div>
        <div className="px-4 py-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Check-In Rate
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#C4F05A]">
            {data.check_in_rate_percent}%
          </p>
        </div>
        <div className="border-t border-white/8 py-5 pr-4 sm:border-t-0 sm:px-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Gross Revenue
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#F5F5F0]">
            ₹{(data.gross_revenue_paise / 100).toFixed(0)}
          </p>
        </div>
        <div className="border-t border-white/8 py-5 pl-4 sm:border-t-0">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Net Payout (after 4%)
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#C4F05A]">
            ₹{(data.net_payout_paise / 100).toFixed(0)}
          </p>
        </div>
      </div>

      {/* Checkpoint Footfall */}
      <div>
        <h3 className="font-mono text-xs uppercase tracking-widest text-[#92918F]">
          Footfall by Checkpoint
        </h3>
        <div className="mt-4 space-y-4 border-y border-white/8 py-5">
          {data.checkpoint_footfall.map((cp) => (
            <div key={cp.checkpoint_id}>
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-[#F5F5F0]">{cp.name}</span>
                <span className="text-[#C4F05A]">{cp.count}</span>
              </div>
              <div className="mt-1.5 h-2 w-full bg-white/6">
                <div
                  className="h-full bg-[#C4F05A]"
                  style={{ width: `${(cp.count / maxFootfall) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tier Breakdown */}
      {data.tier_breakdown.length > 0 && (
        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest text-[#92918F]">
            Sales by Ticket Tier
          </h3>
          <div className="mt-4 divide-y divide-white/8 border-y border-white/8">
            {data.tier_breakdown.map((t) => (
              <div
                key={t.tier_id}
                className="flex items-center justify-between py-4 text-sm"
              >
                <div>
                  <p className="font-medium text-[#F5F5F0]">{t.name}</p>
                  <p className="font-mono text-xs text-[#92918F]">
                    {t.sold} / {t.quantity} sold
                  </p>
                </div>
                <span className="font-mono text-sm font-semibold text-[#F5F5F0]">
                  ₹{(t.revenue_paise / 100).toFixed(0)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Coupon Redemptions */}
      {data.coupon_redemptions.length > 0 && (
        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest text-[#92918F]">
            Coupon Redemptions
          </h3>
          <div className="mt-4 divide-y divide-white/8 border-y border-white/8">
            {data.coupon_redemptions.map((c) => (
              <div
                key={c.code}
                className="flex items-center justify-between py-3 font-mono text-xs"
              >
                <span className="text-[#C4F05A]">{c.code}</span>
                <span className="text-[#F5F5F0]">
                  {c.used_count}
                  {c.max_uses ? ` / ${c.max_uses}` : ""} redeemed
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function EventAnalyticsInner() {
  const params = useParams<{ id: string }>();
  return (
    <EventWorkspaceShell eventId={params.id}>
      {({ event }) => <AnalyticsView event={event} />}
    </EventWorkspaceShell>
  );
}

export default function EventAnalyticsPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse bg-white/4" />}>
      <EventAnalyticsInner />
    </Suspense>
  );
}
