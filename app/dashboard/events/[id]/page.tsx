"use client";

import { Suspense, useState } from "react";
import { useParams } from "next/navigation";
import { Check, Copy, Sparkles } from "lucide-react";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import { apiFetch, type EventManage } from "@/lib/api";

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

function OverviewContent({
  event,
  reload,
}: {
  event: EventManage;
  reload: () => Promise<void>;
}) {
  const [copied, setCopied] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [upgrading, setUpgrading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const canManage =
    event.role === "OWNER" || event.role === "EVENT_MANAGEMENT";

  const publicUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/events/${event.slug}`
      : `/events/${event.slug}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStatusChange = async (nextStatus: "DRAFT" | "PUBLISHED" | "ENDED") => {
    setUpdatingStatus(true);
    setErr(null);
    try {
      await apiFetch(`/events/${event.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      await reload();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to update status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleUnlockExtensionPack = async () => {
    setUpgrading(true);
    setErr(null);
    setMsg(null);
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
        description: string;
      }>("/payments/razorpay/order", {
        method: "POST",
        service: "management",
        body: JSON.stringify({
          type: "extension_pack",
          event_id: event.id,
        }),
      });

      const rzp = new window.Razorpay({
        key: order.key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount_paise,
        currency: order.currency,
        name: "Cuebase",
        description: order.description,
        order_id: order.order_id,
        theme: { color: "#9878FF" },
        handler: async (resp: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await apiFetch("/payments/razorpay/verify", {
              method: "POST",
              service: "management",
              body: JSON.stringify({
                type: "extension_pack",
                event_id: event.id,
                razorpay_order_id: resp.razorpay_order_id,
                razorpay_payment_id: resp.razorpay_payment_id,
                razorpay_signature: resp.razorpay_signature,
              }),
            });
            setMsg("Extension Pack unlocked! Analytics & Multiple Checkpoints are now active.");
            await reload();
          } catch (e: unknown) {
            setErr(e instanceof Error ? e.message : "Verification failed");
          } finally {
            setUpgrading(false);
          }
        },
        modal: { ondismiss: () => setUpgrading(false) },
      });
      rzp.open();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Upgrade failed");
      setUpgrading(false);
    }
  };

  return (
    <div className="space-y-8">
      {msg && (
        <div className="border-l-2 border-[#C4F05A] pl-3 text-sm text-[#F5F5F0]">
          {msg}
        </div>
      )}
      {err && (
        <div className="border-l-2 border-red-400 pl-3 text-sm text-red-300">
          {err}
        </div>
      )}

      {/* Extension Pack Banner for Free Events */}
      {canManage && event.is_free && !event.has_extension_pack && (
        <div className="flex flex-col justify-between gap-4 border border-[#9878FF]/40 bg-[#121116] p-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#9878FF]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Free Event Extension Pack — ₹299</span>
            </div>
            <p className="mt-1.5 text-sm text-[#F5F5F0]">
              Unlock Real-Time Analytics and Multiple Live Checkpoints for this
              event with a one-time payment.
            </p>
          </div>
          <button
            type="button"
            onClick={handleUnlockExtensionPack}
            disabled={upgrading}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-[#C4F05A] px-6 text-sm font-semibold text-black hover:bg-[#A5D94B] hover:text-black disabled:opacity-50"
          >
            {upgrading ? "Opening Checkout..." : "Unlock Extension Pack (₹299)"}
          </button>
        </div>
      )}

      {/* Quick Metrics */}
      <div className="grid grid-cols-2 divide-x divide-white/8 border-y border-white/8 sm:grid-cols-4">
        <div className="py-5 pr-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Registered
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#F5F5F0]">
            {event.registrations_count} / {event.max_capacity}
          </p>
        </div>
        <div className="px-4 py-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Checked In
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#C4F05A]">
            {event.checked_in_count}
          </p>
        </div>
        <div className="border-t border-white/8 py-5 pr-4 sm:border-t-0 sm:px-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Checkpoints
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#F5F5F0]">
            {event.checkpoints.length}
          </p>
        </div>
        <div className="border-t border-white/8 py-5 pl-4 sm:border-t-0">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Status
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#F5F5F0]">
            {event.status}
          </p>
        </div>
      </div>

      {/* Public Link & Status Controls */}
      <div className="grid grid-cols-1 gap-8 border-b border-white/8 pb-8 md:grid-cols-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Public Event Link
          </p>
          <div className="mt-2.5 flex items-center justify-between gap-3 border border-white/10 bg-[#121116] px-4 py-2.5">
            <span className="truncate font-mono text-xs text-[#F5F5F0]">
              {publicUrl}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs text-[#C4F05A] hover:underline"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>
        </div>

        {canManage && (
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Event Lifecycle
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {(["DRAFT", "PUBLISHED", "ENDED"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  disabled={updatingStatus || event.status === st}
                  onClick={() => handleStatusChange(st)}
                  className={`rounded-full px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                    event.status === st
                      ? "bg-[#C4F05A] font-semibold text-black"
                      : "border border-white/12 text-[#92918F] hover:border-white/30 hover:text-[#F5F5F0]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function EventOverviewInner() {
  const params = useParams<{ id: string }>();
  return (
    <EventWorkspaceShell eventId={params.id}>
      {({ event, reload }) => <OverviewContent event={event} reload={reload} />}
    </EventWorkspaceShell>
  );
}

export default function EventOverviewPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse bg-white/4" />}>
      <EventOverviewInner />
    </Suspense>
  );
}
