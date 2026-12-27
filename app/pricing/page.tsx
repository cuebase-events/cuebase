"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CreditCard } from "@phosphor-icons/react";
import { useAuth } from "@/components/Providers";
import { v1Fetch } from "@/lib/api";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Razorpay?: any;
  }
}

interface PlanOut {
  id: string;
  code: string;
  name: string;
  description: string;
  target_scope: "USER" | "GROUP" | "ORGANIZATION";
  price_inr_monthly_paise: number;
  price_inr_yearly_paise: number;
  price_usd_monthly_cents: number;
  price_usd_yearly_cents: number;
  transaction_fee_bps: number;
  max_groups?: number | null;
  features: Record<string, unknown>;
}

interface SubscriptionOut {
  id: string;
  plan_id: string;
  plan_code: string;
  plan_name: string;
  status: string;
}

const PLAN_HIGHLIGHTS: Record<string, string[]> = {
  FREE: [
    "1 community group (1 organizer + 4 volunteers)",
    "1 venue, up to 4 sessions & 2 checkpoints",
    "Unlimited standalone & group events",
    "Unlimited registrations & group members",
    "QR tickets & live check-in",
    "4.5% paid ticket transaction fee",
  ],
  ORGANIZER_PLUS: [
    "Up to 3 community groups",
    "Unlimited venues, sessions & checkpoints",
    "Full volunteer recruitment, tasks & attendance",
    "Event manager granular permissions",
    "Custom registration questions & templates",
    "Attendance & registration CSV exports",
    "Automated reminders & custom branding",
    "3.0% paid ticket transaction fee",
  ],
  NETWORK: [
    "Unlimited community groups",
    "Centralized Network organization dashboard",
    "Cross-group event publishing & broadcasts",
    "Network-wide analytics & group comparison",
    "Custom domain & organization branding",
    "Everything in Organizer Plus",
    "2.5% paid ticket transaction fee",
  ],
};

function loadRazorpay(): Promise<boolean> {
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

export default function PricingPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [plans, setPlans] = useState<PlanOut[]>([]);
  const [activeSub, setActiveSub] = useState<SubscriptionOut | null>(null);
  const [billing, setBilling] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [loading, setLoading] = useState(true);
  const [busyPlanId, setBusyPlanId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const pList = await v1Fetch<PlanOut[]>("/subscriptions/plans", {
        requireAuth: false,
      });
      setPlans(pList);
      if (user) {
        const subs = await v1Fetch<SubscriptionOut[]>("/subscriptions/me").catch(
          () => []
        );
        const active = subs.find((s) => s.status === "ACTIVE") || null;
        setActiveSub(active);
      }
    } catch {
      setPlans([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const formatPrice = (plan: PlanOut) => {
    if (currency === "USD") {
      const cents =
        billing === "YEARLY"
          ? plan.price_usd_yearly_cents
          : plan.price_usd_monthly_cents;
      return cents === 0 ? "$0" : `$${(cents / 100).toFixed(0)}`;
    }
    const paise =
      billing === "YEARLY"
        ? plan.price_inr_yearly_paise
        : plan.price_inr_monthly_paise;
    return paise === 0 ? "₹0" : `₹${(paise / 100).toLocaleString("en-IN")}`;
  };

  const handleCheckout = async (plan: PlanOut) => {
    if (!user) {
      router.push("/login?callbackUrl=/pricing");
      return;
    }
    if (plan.code === "FREE") {
      router.push("/dashboard");
      return;
    }
    setErr(null);
    setMsg(null);
    setBusyPlanId(plan.id);
    try {
      const order = await v1Fetch<{
        razorpay_order_id: string;
        razorpay_key_id: string;
        amount_paise: number;
        currency: string;
      }>("/payments/create", {
        method: "POST",
        body: JSON.stringify({
          payment_type: "SUBSCRIPTION",
          reference_id: plan.id,
          billing_interval: billing,
          billing_currency: currency,
        }),
      });

      const ok = await loadRazorpay();
      if (!ok || !window.Razorpay) {
        throw new Error("Could not load Razorpay Checkout");
      }

      const rzp = new window.Razorpay({
        key: order.razorpay_key_id,
        amount: order.amount_paise,
        currency: order.currency,
        name: "Cuebase",
        description: `${plan.name} (${billing.toLowerCase()})`,
        order_id: order.razorpay_order_id,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          await v1Fetch("/payments/verify", {
            method: "POST",
            body: JSON.stringify(response),
          });
          setMsg(`${plan.name} is now active on your account.`);
          await loadData();
        },
      });
      rzp.open();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Could not start checkout");
    } finally {
      setBusyPlanId(null);
    }
  };

  const currentCode = activeSub?.plan_code || "FREE";

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl space-y-6">
        <BentoCard className="flex flex-col justify-between gap-6 p-7 sm:p-10 lg:flex-row lg:items-end">
          <div>
            <StatusPill tone="lavender">
              <CreditCard size={14} weight="duotone" />
              <span>Transparent SaaS Pricing</span>
            </StatusPill>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#18181B] sm:text-5xl">
              Free for attendees. Built for organizers.
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-[#6B7280]">
              Unlimited registrations and unlimited group members on every plan. Upgrade for multi-venue conferences, full volunteer operations, and Network multi-group control.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-full border border-[#E5E7EB] bg-[#F3F4F6] p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setBilling("MONTHLY")}
                className={`rounded-full px-4 py-1.5 ${
                  billing === "MONTHLY"
                    ? "bg-[#18181B] text-white"
                    : "text-[#6B7280]"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBilling("YEARLY")}
                className={`rounded-full px-4 py-1.5 ${
                  billing === "YEARLY"
                    ? "bg-[#18181B] text-white"
                    : "text-[#6B7280]"
                }`}
              >
                Yearly
              </button>
            </div>

            <div className="flex rounded-full border border-[#E5E7EB] bg-[#F3F4F6] p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setCurrency("INR")}
                className={`rounded-full px-3.5 py-1.5 ${
                  currency === "INR"
                    ? "bg-[#18181B] text-white"
                    : "text-[#6B7280]"
                }`}
              >
                ₹ INR
              </button>
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`rounded-full px-3.5 py-1.5 ${
                  currency === "USD"
                    ? "bg-[#18181B] text-white"
                    : "text-[#6B7280]"
                }`}
              >
                $ USD
              </button>
            </div>
          </div>
        </BentoCard>

        {msg && (
          <div className="rounded-2xl border border-[#D4F65B] bg-[#D4F65B]/25 px-4 py-3 text-xs font-semibold text-[#18181B]">
            {msg}
          </div>
        )}
        {err && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {err}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 animate-pulse rounded-3xl bg-white" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {plans.map((plan) => {
              const isCurrent = currentCode === plan.code;
              const isHighlight = plan.code === "ORGANIZER_PLUS";
              const highlights = PLAN_HIGHLIGHTS[plan.code] || [];
              const feePct = (plan.transaction_fee_bps / 100).toFixed(1);

              const content = (
                <>
                  <div>
                    <div className="flex items-center justify-between">
                      <StatusPill
                        tone={
                          isHighlight
                            ? "lime"
                            : plan.code === "NETWORK"
                              ? "lavender"
                              : "neutral"
                        }
                      >
                        {plan.name}
                      </StatusPill>
                      {isCurrent && (
                        <StatusPill tone={isHighlight ? "lime" : "charcoal"}>
                          Active
                        </StatusPill>
                      )}
                    </div>

                    <p
                      className={`mt-5 text-4xl font-bold tracking-tight tabular-nums ${
                        isHighlight ? "text-white" : "text-[#18181B]"
                      }`}
                    >
                      {formatPrice(plan)}
                      <span
                        className={`text-sm font-normal ${
                          isHighlight ? "text-zinc-400" : "text-[#6B7280]"
                        }`}
                      >
                        /{billing === "YEARLY" ? "yr" : "mo"}
                      </span>
                    </p>

                    <p
                      className={`mt-2 text-xs leading-relaxed ${
                        isHighlight ? "text-zinc-400" : "text-[#6B7280]"
                      }`}
                    >
                      {plan.description}
                    </p>

                    <p
                      className={`mt-3 font-mono text-xs font-semibold tabular-nums ${
                        isHighlight ? "text-[#D4F65B]" : "text-[#18181B]"
                      }`}
                    >
                      {feePct}% paid ticket fee
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t border-current/10 pt-5 text-xs">
                      {highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <Check
                            size={14}
                            weight="bold"
                            className={`mt-0.5 shrink-0 ${
                              isHighlight ? "text-[#D4F65B]" : "text-[#18181B]"
                            }`}
                          />
                          <span
                            className={
                              isHighlight ? "text-zinc-200" : "text-[#18181B]"
                            }
                          >
                            {h}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    disabled={busyPlanId === plan.id || isCurrent}
                    onClick={() => handleCheckout(plan)}
                    className={`mt-7 inline-flex h-11 w-full items-center justify-center rounded-full text-xs font-bold transition-opacity hover:opacity-90 disabled:opacity-50 ${
                      isHighlight
                        ? "bg-[#D4F65B] text-[#18181B]"
                        : "bg-[#18181B] text-white"
                    }`}
                  >
                    {isCurrent
                      ? "Current Plan"
                      : busyPlanId === plan.id
                        ? "Opening Checkout..."
                        : plan.code === "FREE"
                          ? "Start Free"
                          : `Upgrade to ${plan.name}`}
                  </button>
                </>
              );

              return isHighlight ? (
                <DarkAnchorCard
                  key={plan.id}
                  className="flex flex-col justify-between p-7"
                >
                  {content}
                </DarkAnchorCard>
              ) : (
                <BentoCard
                  key={plan.id}
                  className="flex flex-col justify-between p-7"
                >
                  {content}
                </BentoCard>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
