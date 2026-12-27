"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, CreditCard, Receipt, XCircle } from "@phosphor-icons/react";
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
  price_inr_monthly_paise: number;
  price_inr_yearly_paise: number;
  price_usd_monthly_cents: number;
  price_usd_yearly_cents: number;
  transaction_fee_bps: number;
  max_groups?: number | null;
}

interface SubscriptionOut {
  id: string;
  plan_id: string;
  plan_code: string;
  plan_name: string;
  billing_interval: string;
  billing_currency: string;
  transaction_fee_bps: number;
  status: string;
  current_period_start: string;
  current_period_end?: string | null;
}

interface PaymentOut {
  id: string;
  payment_type: string;
  customer_payment_paise: number;
  platform_fee_paise: number;
  gateway_fee_paise: number;
  currency: string;
  status: string;
  razorpay_payment_id?: string | null;
  created_at: string;
}

interface InvoiceOut {
  id: string;
  invoice_number: string;
  payment_id: string;
  payment_type: string;
  gross_amount_paise: number;
  gateway_cost_paise: number;
  cuebase_fee_paise: number;
  organizer_proceeds_paise: number;
  currency: string;
  issued_at: string;
}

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

export default function BillingClient() {
  const [plans, setPlans] = useState<PlanOut[]>([]);
  const [subs, setSubs] = useState<SubscriptionOut[]>([]);
  const [payments, setPayments] = useState<PaymentOut[]>([]);
  const [invoices, setInvoices] = useState<InvoiceOut[]>([]);
  const [billing, setBilling] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [loading, setLoading] = useState(true);
  const [busyPlanId, setBusyPlanId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const [pList, sList, payList, invList] = await Promise.all([
        v1Fetch<PlanOut[]>("/subscriptions/plans"),
        v1Fetch<SubscriptionOut[]>("/subscriptions/me"),
        v1Fetch<PaymentOut[]>("/payments/me"),
        v1Fetch<InvoiceOut[]>("/payments/invoices/me"),
      ]);
      setPlans(pList);
      setSubs(sList);
      setPayments(payList);
      setInvoices(invList);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load billing details");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const activeSub = subs.find((s) => s.status === "ACTIVE") || null;
  const currentCode = activeSub?.plan_code || "FREE";

  const formatPlanPrice = (plan: PlanOut) => {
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

  const handleUpgrade = async (plan: PlanOut) => {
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
          setMsg(`Upgraded to ${plan.name} successfully.`);
          await loadAll();
        },
      });
      rzp.open();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to initiate Razorpay payment");
    } finally {
      setBusyPlanId(null);
    }
  };

  const handleCancelSub = async (subId: string) => {
    if (!window.confirm("Cancel your active subscription?")) return;
    setErr(null);
    try {
      await v1Fetch("/subscriptions/cancel", {
        method: "POST",
        body: JSON.stringify({ subscription_id: subId }),
      });
      setMsg("Subscription cancelled.");
      await loadAll();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to cancel subscription");
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <BentoCard className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-end">
        <div>
          <StatusPill tone="lavender">Subscription &amp; Invoices</StatusPill>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#18181B]">
            Plan &amp; Billing
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Manage your active plan, upgrade via Razorpay, and view payment receipts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-[#E5E7EB] bg-[#F3F4F6] p-1 text-xs font-semibold">
            {(["MONTHLY", "YEARLY"] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBilling(b)}
                className={`rounded-full px-3.5 py-1.5 ${
                  billing === b
                    ? "bg-[#18181B] text-white"
                    : "text-[#6B7280] hover:text-[#18181B]"
                }`}
              >
                {b === "MONTHLY" ? "Monthly" : "Yearly"}
              </button>
            ))}
          </div>
          <div className="inline-flex rounded-full border border-[#E5E7EB] bg-[#F3F4F6] p-1 font-mono text-xs font-semibold">
            {(["INR", "USD"] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`rounded-full px-3 py-1.5 ${
                  currency === c
                    ? "bg-[#18181B] text-white"
                    : "text-[#6B7280] hover:text-[#18181B]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </BentoCard>

      {err && (
        <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {err}
        </div>
      )}
      {msg && (
        <div className="rounded-2xl border border-[#D4F65B] bg-[#D4F65B]/25 px-4 py-3 text-xs font-semibold text-[#18181B]">
          {msg}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse rounded-3xl bg-white" />
      ) : (
        <div className="space-y-6">
          <DarkAnchorCard className="p-6 sm:p-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <StatusPill tone="lime">Present Plan</StatusPill>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-white">
                  {activeSub ? activeSub.plan_name : "Free Plan"}
                </h2>
                <p className="mt-1 font-mono text-xs text-zinc-400 tabular-nums">
                  {activeSub
                    ? `Active (${activeSub.billing_interval}) · ${(activeSub.transaction_fee_bps / 100).toFixed(1)}% transaction fee${
                        activeSub.current_period_end
                          ? ` · Period ends ${new Date(activeSub.current_period_end).toLocaleDateString("en-IN")}`
                          : ""
                      }`
                    : "1 group · 1 venue / event · 4 sessions / event · 2 checkpoints / event · 4.5% tx fee"}
                </p>
              </div>

              {activeSub && (
                <button
                  type="button"
                  onClick={() => handleCancelSub(activeSub.id)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-red-400/40 px-4 text-xs font-semibold text-red-300 hover:bg-red-500/10"
                >
                  <XCircle size={14} />
                  <span>Cancel Subscription</span>
                </button>
              )}
            </div>
          </DarkAnchorCard>

          <section>
            <h2 className="text-lg font-bold tracking-tight text-[#18181B]">
              Available Plans
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
              {plans.map((plan) => {
                const isCurrent = currentCode === plan.code;
                const feePct = (plan.transaction_fee_bps / 100)
                  .toFixed(1)
                  .replace(/\.0$/, "");
                return (
                  <BentoCard
                    key={plan.id}
                    className={`flex flex-col justify-between p-6 ${
                      isCurrent ? "border-[#18181B] ring-1 ring-[#18181B]" : ""
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <StatusPill tone="lavender">
                          {plan.max_groups == null
                            ? "Unlimited groups"
                            : `Up to ${plan.max_groups} ${plan.max_groups === 1 ? "group" : "groups"}`}
                        </StatusPill>
                        <span className="font-mono font-semibold text-[#18181B] tabular-nums">
                          {feePct}% tx fee
                        </span>
                      </div>
                      <h3 className="mt-3 text-xl font-bold text-[#18181B]">
                        {plan.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#6B7280]">
                        {plan.description}
                      </p>
                      <p className="mt-4 text-3xl font-bold text-[#18181B] tabular-nums">
                        {formatPlanPrice(plan)}{" "}
                        <span className="text-xs font-normal text-[#6B7280]">
                          / {billing === "YEARLY" ? "yr" : "mo"}
                        </span>
                      </p>
                    </div>

                    <div className="mt-6">
                      {isCurrent ? (
                        <span className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#D4F65B] text-xs font-bold text-[#18181B]">
                          <Check size={15} weight="bold" />
                          Current Plan
                        </span>
                      ) : plan.code === "FREE" ? (
                        <span className="inline-flex h-10 w-full items-center justify-center rounded-full border border-[#E5E7EB] text-xs font-semibold text-[#6B7280]">
                          Base Free Tier
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={busyPlanId === plan.id}
                          onClick={() => handleUpgrade(plan)}
                          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#18181B] text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
                        >
                          <CreditCard size={14} />
                          <span>
                            {busyPlanId === plan.id
                              ? "Opening Razorpay..."
                              : `Upgrade to ${plan.name}`}
                          </span>
                        </button>
                      )}
                    </div>
                  </BentoCard>
                );
              })}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <BentoCard className="p-6">
              <h2 className="inline-flex items-center gap-2 text-base font-bold text-[#18181B]">
                <Receipt size={16} weight="duotone" className="text-[#18181B]" />
                <span>Invoices &amp; Receipts ({invoices.length})</span>
              </h2>
              <div className="mt-4 divide-y divide-border">
                {invoices.length === 0 ? (
                  <p className="py-6 text-xs text-muted-foreground">
                    No invoices issued yet.
                  </p>
                ) : (
                  invoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="flex items-center justify-between py-3 text-xs"
                    >
                      <div>
                        <p className="font-mono font-semibold text-foreground">
                          {inv.invoice_number} · {inv.payment_type}
                        </p>
                        <p className="font-mono text-muted-foreground">
                          {new Date(inv.issued_at).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-foreground">
                        {inv.currency === "USD" ? "$" : "₹"}
                        {(inv.gross_amount_paise / 100).toFixed(2)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </BentoCard>

            <BentoCard className="p-6">
              <h2 className="text-base font-bold text-[#18181B]">
                Payment History ({payments.length})
              </h2>
              <div className="mt-4 divide-y divide-[#E5E7EB]">
                {payments.length === 0 ? (
                  <p className="py-6 text-xs text-[#6B7280]">
                    No transactions recorded yet.
                  </p>
                ) : (
                  payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between py-3 text-xs tabular-nums"
                    >
                      <div>
                        <p className="font-mono font-semibold text-[#18181B]">
                          {p.payment_type} · {p.status}
                        </p>
                        <p className="font-mono text-[#6B7280]">
                          {p.razorpay_payment_id || p.id}
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-[#18181B]">
                        {p.currency === "USD" ? "$" : "₹"}
                        {(p.customer_payment_paise / 100).toFixed(2)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </BentoCard>
          </section>
        </div>
      )}
    </div>
  );
}
