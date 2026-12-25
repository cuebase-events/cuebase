"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, CreditCard } from "lucide-react";
import { useAuth } from "@/components/Providers";
import { v1Fetch } from "@/lib/api";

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
    "1 community group",
    "1 venue per event",
    "Up to 4 sessions per event",
    "Up to 2 attendance checkpoints per event",
    "Unlimited standalone & group events",
    "Unlimited registrations & group members",
    "QR tickets & check-in",
    "4.5% paid ticket transaction fee",
  ],
  ORGANIZER_PLUS: [
    "Up to 3 community groups",
    "Unlimited venues, sessions & checkpoints",
    "Full volunteer recruitment, tasks & attendance",
    "Event manager granular permissions",
    "Custom registration questions & templates",
    "Attendance & registration CSV exports",
    "Automated reminders & custom group branding",
    "3.0% paid ticket transaction fee",
  ],
  NETWORK: [
    "Unlimited community groups",
    "Centralized Network organization dashboard",
    "Cross-group event publishing & announcements",
    "Network-wide analytics & group comparison",
    "Custom domain & organization branding",
    "Everything in Organizer Plus",
    "Priority support",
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
    <div className="crayon-paper min-h-[calc(100svh-5rem)] bg-background py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="font-hand text-lg font-bold text-[#7C3AED] dark:text-[#9878FF]">
              Transparent SaaS Pricing
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
              Free for attendees. Built for organizers.
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
              Unlimited registrations and unlimited group members on every plan. Upgrade for multi-venue conferences, full volunteer operations, and Network multi-group control.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-xl border border-border bg-surface p-1 text-xs font-semibold">
              {(["MONTHLY", "YEARLY"] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBilling(b)}
                  className={`rounded-lg px-3.5 py-1.5 transition-colors ${
                    billing === b
                      ? "bg-[#7C3AED] text-white"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {b === "MONTHLY" ? "Monthly" : "Yearly (2 mos free)"}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-xl border border-border bg-surface p-1 font-mono text-xs font-semibold">
              {(["INR", "USD"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`rounded-lg px-3 py-1.5 transition-colors ${
                    currency === c
                      ? "bg-[#FF6B6B] text-white"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        {err && (
          <div className="mt-6 rounded-xl border border-[#FF6B6B]/40 bg-[#FF6B6B]/10 px-4 py-3 text-xs text-[#FF6B6B]">
            {err}
          </div>
        )}
        {msg && (
          <div className="mt-6 rounded-xl border border-[#2EC4B6]/40 bg-[#2EC4B6]/10 px-4 py-3 text-xs text-[#2EC4B6]">
            {msg}
          </div>
        )}

        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {plans.map((plan) => {
              const feePct = (plan.transaction_fee_bps / 100)
                .toFixed(1)
                .replace(/\.0$/, "");
              const highlights = PLAN_HIGHLIGHTS[plan.code] || [];
              const isCurrent = Boolean(user) && currentCode === plan.code;

              return (
                <div
                  key={plan.id}
                  className={`crayon-box-sm flex flex-col justify-between rounded-xl bg-surface p-7 ${
                    plan.code === "ORGANIZER_PLUS" ? "ring-2 ring-[#7C3AED]" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[11px] font-semibold uppercase">
                      <span className="text-[#7C3AED] dark:text-[#9878FF]">
                        {plan.max_groups == null
                          ? "Unlimited groups"
                          : `${plan.max_groups} ${plan.max_groups === 1 ? "group" : "groups"}`}
                      </span>
                      <span className="text-foreground">{feePct}% tx fee</span>
                    </div>

                    <h2 className="mt-3 font-display text-2xl font-bold text-foreground">
                      {plan.name}
                    </h2>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                      {plan.description}
                    </p>

                    <div className="mt-6 flex items-baseline gap-2">
                      <span className="font-display text-4xl font-bold text-foreground">
                        {formatPrice(plan)}
                      </span>
                      <span className="font-mono text-xs uppercase text-muted-foreground">
                        / {billing === "YEARLY" ? "year" : "month"}
                      </span>
                    </div>

                    <ul className="mt-6 space-y-2.5 border-t border-border pt-6 text-sm text-foreground/90">
                      {highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2EC4B6]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-2">
                    {isCurrent ? (
                      <Link
                        href="/dashboard"
                        className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-[#2EC4B6] bg-[#2EC4B6]/10 text-xs font-semibold text-[#2EC4B6]"
                      >
                        Current Plan · Open Console
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled={busyPlanId === plan.id}
                        onClick={() => handleCheckout(plan)}
                        className={`crayon-btn inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg text-xs font-semibold ${
                          plan.code === "ORGANIZER_PLUS"
                            ? "bg-[#7C3AED] text-white"
                            : plan.code === "NETWORK"
                              ? "bg-[#FF6B6B] text-white"
                              : "bg-background text-foreground"
                        }`}
                      >
                        {plan.code !== "FREE" && <CreditCard className="h-3.5 w-3.5" />}
                        <span>
                          {busyPlanId === plan.id
                            ? "Starting checkout..."
                            : plan.code === "FREE"
                              ? "Get Started Free"
                              : `Upgrade to ${plan.name}`}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Simple Comparison Table */}
        <div className="mt-14 overflow-x-auto rounded-xl border border-border bg-surface">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-muted/40 font-mono uppercase text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5">Capability</th>
                <th className="px-5 py-3.5">Free</th>
                <th className="px-5 py-3.5">Organizer Plus</th>
                <th className="px-5 py-3.5">Network</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-foreground">
              {[
                ["Community groups", "1", "Up to 3", "Unlimited"],
                ["Venues per event", "1", "Unlimited", "Unlimited"],
                ["Sessions per event", "Up to 4", "Unlimited", "Unlimited"],
                ["Attendance checkpoints per event", "Up to 2", "Unlimited", "Unlimited"],
                ["Registrations & group members", "Unlimited", "Unlimited", "Unlimited"],
                ["Paid ticket transaction fee", "4.5%", "3.0%", "2.5%"],
                ["Volunteer applications, tasks & shifts", "Basic team", "Full system", "Full system"],
                ["CSV exports & templates", "—", "Included", "Included"],
                ["Multi-group Network console", "—", "—", "Included"],
              ].map(([cap, f, op, net]) => (
                <tr key={cap}>
                  <td className="px-5 py-3.5 font-medium">{cap}</td>
                  <td className="px-5 py-3.5 font-mono text-muted-foreground">{f}</td>
                  <td className="px-5 py-3.5 font-mono">{op}</td>
                  <td className="px-5 py-3.5 font-mono text-[#7C3AED] dark:text-[#9878FF]">{net}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
