"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  CreditCard,
  Minus,
  ShieldCheck,
  WarningCircle,
} from "@phosphor-icons/react";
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

const PLAN_ORDER: Record<string, number> = {
  FREE: 0,
  ORGANIZER_PLUS: 1,
  NETWORK: 2,
};

const PLAN_HIGHLIGHTS: Record<string, string[]> = {
  FREE: [
    "1 community group (1 organizer + 4 volunteers)",
    "1 venue, up to 4 sessions & 2 checkpoints",
    "Unlimited group events & registrations",
    "Custom registration questions (Name, Email, Phone locked)",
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

const COMPARISON_ROWS: {
  label: string;
  free: string | boolean;
  plus: string | boolean;
  network: string | boolean;
}[] = [
  { label: "Community Groups", free: "1", plus: "Up to 3", network: "Unlimited" },
  { label: "Standalone & Group Events", free: "Unlimited", plus: "Unlimited", network: "Unlimited" },
  { label: "Attendee Registrations", free: "Unlimited", plus: "Unlimited", network: "Unlimited" },
  { label: "Paid Ticket Transaction Fee", free: "4.5%", plus: "3.0%", network: "2.5%" },
  { label: "Venues per Event", free: "1", plus: "Unlimited", network: "Unlimited" },
  { label: "Sessions per Event", free: "Up to 4", plus: "Unlimited", network: "Unlimited" },
  { label: "Check-in Checkpoints", free: "Up to 2", plus: "Unlimited", network: "Unlimited" },
  { label: "Volunteer Recruitment & Tasks", free: false, plus: true, network: true },
  { label: "Custom Registration Questions", free: true, plus: true, network: true },
  { label: "CSV Exports & Analytics", free: "Basic", plus: "Advanced", network: "Network-wide" },
  { label: "Multi-Group Network Dashboard", free: false, plus: false, network: true },
  { label: "Custom Domain & Branding", free: false, plus: "Group", network: "Organization" },
];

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

function renderCell(val: string | boolean) {
  if (val === true) {
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#D4F65A] text-[#18181B]">
        <Check size={13} weight="bold" />
      </span>
    );
  }
  if (val === false) {
    return <Minus size={14} className="mx-auto text-[#A1A1AA]" />;
  }
  return <span className="font-medium tabular-nums text-[#18181B]">{val}</span>;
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
    setErr(null);
    try {
      const pList = await v1Fetch<PlanOut[]>("/subscriptions/plans", {
        requireAuth: false,
      });
      const sorted = [...pList].sort(
        (a, b) => (PLAN_ORDER[a.code] ?? 99) - (PLAN_ORDER[b.code] ?? 99)
      );
      setPlans(sorted);
      if (user) {
        const subs = await v1Fetch<SubscriptionOut[]>("/subscriptions/me").catch(
          () => []
        );
        const active = subs.find((s) => s.status === "ACTIVE") || null;
        setActiveSub(active);
      } else {
        setActiveSub(null);
      }
    } catch (e: unknown) {
      setPlans([]);
      setErr(
        e instanceof Error
          ? e.message
          : "Unable to load subscription plans right now."
      );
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
        prefill: {
          name: user.displayName || "",
          email: user.email || "",
        },
        theme: { color: "#18181B" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await v1Fetch("/payments/verify", {
              method: "POST",
              body: JSON.stringify(response),
            });
            setMsg(`${plan.name} is now active on your account.`);
            await loadData();
          } catch (verifyErr: unknown) {
            setErr(
              verifyErr instanceof Error
                ? verifyErr.message
                : "Payment verification failed. Contact support if debited."
            );
          } finally {
            setBusyPlanId(null);
          }
        },
        modal: {
          ondismiss: () => {
            setBusyPlanId(null);
          },
        },
      });
      rzp.on("payment.failed", (resp: { error?: { description?: string } }) => {
        setErr(resp?.error?.description || "Payment failed. Please try again.");
        setBusyPlanId(null);
      });
      rzp.open();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Could not start checkout");
      setBusyPlanId(null);
    }
  };

  const currentCode = activeSub?.plan_code || "FREE";
  const currentRank = PLAN_ORDER[currentCode] ?? 0;

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header Bento */}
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
                className={`rounded-full px-4 py-1.5 transition-colors ${
                  billing === "MONTHLY"
                    ? "bg-[#18181B] text-white"
                    : "text-[#6B7280] hover:text-[#18181B]"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBilling("YEARLY")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 transition-colors ${
                  billing === "YEARLY"
                    ? "bg-[#18181B] text-white"
                    : "text-[#6B7280] hover:text-[#18181B]"
                }`}
              >
                <span>Yearly</span>
                <span className="rounded-full bg-[#D4F65A] px-2 py-0.5 text-[10px] font-bold text-[#18181B]">
                  2 mo free
                </span>
              </button>
            </div>

            <div className="flex rounded-full border border-[#E5E7EB] bg-[#F3F4F6] p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setCurrency("INR")}
                className={`rounded-full px-3.5 py-1.5 transition-colors ${
                  currency === "INR"
                    ? "bg-[#18181B] text-white"
                    : "text-[#6B7280] hover:text-[#18181B]"
                }`}
              >
                ₹ INR
              </button>
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`rounded-full px-3.5 py-1.5 transition-colors ${
                  currency === "USD"
                    ? "bg-[#18181B] text-white"
                    : "text-[#6B7280] hover:text-[#18181B]"
                }`}
              >
                $ USD
              </button>
            </div>
          </div>
        </BentoCard>

        {activeSub && (
          <BentoCard className="flex flex-col items-start justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-xs font-medium text-[#52525B]">
              <ShieldCheck size={16} weight="duotone" className="text-[#18181B]" />
              <span>
                You are currently on{" "}
                <strong className="text-[#18181B]">{activeSub.plan_name}</strong>.
              </span>
            </div>
            <Link
              href="/dashboard/billing"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#18181B] hover:underline"
            >
              Manage billing & invoices
              <ArrowRight size={13} />
            </Link>
          </BentoCard>
        )}

        {msg && (
          <div className="rounded-2xl border border-[#D4F65A] bg-[#D4F65A]/25 px-4 py-3 text-xs font-semibold text-[#18181B]">
            {msg}
          </div>
        )}
        {err && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            <span className="inline-flex items-center gap-2">
              <WarningCircle size={16} weight="duotone" />
              {err}
            </span>
            <button
              type="button"
              onClick={loadData}
              className="shrink-0 rounded-full bg-red-100 px-3 py-1 font-semibold text-red-800 hover:bg-red-200"
            >
              Retry
            </button>
          </div>
        )}

        {/* Plans Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 animate-pulse rounded-3xl bg-white" />
            ))}
          </div>
        ) : plans.length === 0 ? (
          <BentoCard className="p-10 text-center">
            <p className="text-base font-semibold text-[#18181B]">
              Plans could not be loaded
            </p>
            <p className="mt-1 text-sm text-[#6B7280]">
              Please verify the backend API is reachable and try again.
            </p>
            <button
              type="button"
              onClick={loadData}
              className="mt-4 inline-flex h-10 items-center rounded-full bg-[#18181B] px-5 text-xs font-semibold text-white"
            >
              Reload Plans
            </button>
          </BentoCard>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {plans.map((plan) => {
              const isCurrent = currentCode === plan.code;
              const isHighlight = plan.code === "ORGANIZER_PLUS";
              const planRank = PLAN_ORDER[plan.code] ?? 0;
              const isLowerTier = planRank < currentRank;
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
                        isHighlight ? "text-[#D4F65A]" : "text-[#18181B]"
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
                              isHighlight ? "text-[#D4F65A]" : "text-[#18181B]"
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
                        ? "bg-[#D4F65A] text-[#18181B]"
                        : "bg-[#18181B] text-white"
                    }`}
                  >
                    {isCurrent
                      ? "Current Plan"
                      : busyPlanId === plan.id
                        ? "Opening Checkout..."
                        : plan.code === "FREE"
                          ? "Start Free"
                          : isLowerTier
                            ? `Switch to ${plan.name}`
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

        {/* Feature Comparison Bento */}
        <BentoCard className="overflow-hidden p-6 sm:p-8">
          <h2 className="text-lg font-bold tracking-tight text-[#18181B]">
            Plan Comparison
          </h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            Clear limits and capabilities across every tier.
          </p>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[#71717A]">
                  <th className="py-3 pr-4 font-semibold">Capability</th>
                  <th className="px-4 py-3 text-center font-semibold">Free</th>
                  <th className="px-4 py-3 text-center font-semibold text-[#18181B]">
                    Organizer Plus
                  </th>
                  <th className="pl-4 py-3 text-center font-semibold">Network</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6]">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label}>
                    <td className="py-3 pr-4 font-medium text-[#18181B]">
                      {row.label}
                    </td>
                    <td className="px-4 py-3 text-center">{renderCell(row.free)}</td>
                    <td className="px-4 py-3 text-center">{renderCell(row.plus)}</td>
                    <td className="pl-4 py-3 text-center">{renderCell(row.network)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </BentoCard>

        {/* Payout & Billing Notes */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <BentoCard className="p-6">
            <h3 className="text-sm font-bold text-[#18181B]">
              How do T+2 payouts & transaction fees work?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#6B7280]">
              Paid ticket revenue is automatically scheduled for settlement 2 days after capture (T+2). The displayed transaction fee (4.5% Free, 3.0% Organizer Plus, 2.5% Network) is all-inclusive of gateway charges.
            </p>
          </BentoCard>
          <BentoCard className="p-6">
            <h3 className="text-sm font-bold text-[#18181B]">
              Do attendees pay anything to join or RSVP?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#6B7280]">
              Never. Event discovery, group memberships, free event RSVPs, and digital QR passes are always free for attendees with no platform registration caps.
            </p>
          </BentoCard>
        </div>
      </div>
    </div>
  );
}
