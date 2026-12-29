"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  CreditCard,
  Receipt,
  WarningCircle,
} from "@phosphor-icons/react";
import { useAuth } from "@/components/Providers";
import { v1Fetch } from "@/lib/api";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";

interface UserPaymentItem {
  id: string;
  payment_type: "TICKET" | "SUBSCRIPTION";
  reference_id: string;
  event_id?: string | null;
  event_title?: string | null;
  customer_payment_paise: number;
  refunded_amount_paise: number;
  currency: string;
  status: "CREATED" | "CAPTURED" | "FAILED" | "REFUNDED" | "PARTIALLY_REFUNDED";
  razorpay_order_id: string;
  razorpay_payment_id?: string | null;
  refund_id?: string | null;
  refund_status?: string | null;
  refund_amount_paise?: number | null;
  refund_reason?: string | null;
  created_at: string;
}

function refundStatusLabel(status: string): string {
  switch (status) {
    case "PENDING":
      return "Queued for Review";
    case "PENDING_APPROVAL":
      return "Awaiting Human Approval";
    case "PROCESSED":
      return "Refund Initiated";
    case "REJECTED":
      return "Refund Declined";
    case "FAILED":
      return "Refund Failed";
    default:
      return status;
  }
}

export default function UserPaymentsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [payments, setPayments] = useState<UserPaymentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const list = await v1Fetch<UserPaymentItem[]>("/payments/me");
      setPayments(list);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load payments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?callbackUrl=/payments");
      return;
    }
    if (user) {
      loadPayments();
    }
  }, [user, authLoading, router, loadPayments]);

  const totalSpentPaise = payments
    .filter((p) => p.status !== "CREATED" && p.status !== "FAILED")
    .reduce((acc, p) => acc + p.customer_payment_paise, 0);
  const totalRefundedPaise = payments.reduce(
    (acc, p) => acc + (p.refunded_amount_paise || 0),
    0
  );
  const pendingRefundCount = payments.filter(
    (p) => p.refund_status === "PENDING" || p.refund_status === "PENDING_APPROVAL"
  ).length;

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/my-events"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B] hover:text-[#18181B]"
            >
              <ArrowLeft size={14} />
              My Events &amp; Passes
            </Link>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
              Payments &amp; Refunds
            </h1>
            <p className="mt-1 text-sm text-[#6B7280]">
              Track your ticket purchases, subscriptions, and live refund review status.
            </p>
          </div>
        </div>

        {/* Summary Bento */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <DarkAnchorCard className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">
                Total Paid
              </span>
              <CreditCard size={18} weight="duotone" className="text-[#D4F65A]" />
            </div>
            <p className="mt-3 text-3xl font-bold tabular-nums text-white">
              ₹{(totalSpentPaise / 100).toFixed(2)}
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              {payments.length} transactions
            </p>
          </DarkAnchorCard>

          <BentoCard className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#6B7280]">
                Refunded
              </span>
              <CheckCircle size={18} weight="duotone" className="text-[#18181B]" />
            </div>
            <p className="mt-3 text-3xl font-bold tabular-nums text-[#18181B]">
              ₹{(totalRefundedPaise / 100).toFixed(2)}
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">Processed back to source</p>
          </BentoCard>

          <BentoCard className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#6B7280]">
                Active Refund Reviews
              </span>
              <Clock size={18} weight="duotone" className="text-[#18181B]" />
            </div>
            <p className="mt-3 text-3xl font-bold tabular-nums text-[#18181B]">
              {pendingRefundCount}
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">
              Human-in-the-loop verification
            </p>
          </BentoCard>
        </div>

        {/* Refund Policy Note */}
        <BentoCard className="p-5">
          <div className="flex items-start gap-3 text-xs text-[#52525B]">
            <WarningCircle size={18} weight="duotone" className="mt-0.5 shrink-0 text-[#18181B]" />
            <div>
              <p className="font-semibold text-[#18181B]">
                Ticket Cancellation &amp; Refund Policy
              </p>
              <p className="mt-1">
                Cancelling 24h+ before event start: <strong>90% refund</strong> ·
                12h–24h before start: <strong>50% refund</strong> ·
                Less than 12h: <strong>0% refund</strong>. If an organizer cancels an event,{" "}
                <strong>95%</strong> is auto-refunded (5% platform fee). All refunds pass through human finance approval.
              </p>
            </div>
          </div>
        </BentoCard>

        {err && (
          <BentoCard className="border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
            {err}
          </BentoCard>
        )}

        {/* Payments Ledger */}
        <BentoCard className="p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#18181B]">
            <Receipt size={18} weight="duotone" />
            <span>Payment History</span>
          </h2>

          {loading ? (
            <div className="mt-4 h-32 animate-pulse rounded-2xl bg-[#F3F4F6]" />
          ) : payments.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#6B7280]">
              No payments yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#E5E7EB]">
              {payments.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill tone="lavender">
                        {p.payment_type === "TICKET" ? "Event Ticket" : "Subscription"}
                      </StatusPill>
                      <StatusPill
                        tone={
                          p.status === "CAPTURED"
                            ? "lime"
                            : p.status === "REFUNDED" || p.status === "PARTIALLY_REFUNDED"
                              ? "charcoal"
                              : "neutral"
                        }
                      >
                        {p.status}
                      </StatusPill>
                      {p.refund_status && (
                        <StatusPill
                          tone={
                            p.refund_status === "PROCESSED"
                              ? "lime"
                              : p.refund_status === "PENDING_APPROVAL" ||
                                  p.refund_status === "PENDING"
                                ? "lavender"
                                : "charcoal"
                          }
                        >
                          {refundStatusLabel(p.refund_status)}
                        </StatusPill>
                      )}
                    </div>

                    <p className="text-sm font-bold text-[#18181B]">
                      {p.event_title ||
                        (p.payment_type === "SUBSCRIPTION"
                          ? "Cuebase Plan Subscription"
                          : "Event Ticket")}
                    </p>
                    <p className="font-mono text-[11px] text-[#71717A]">
                      {new Date(p.created_at).toLocaleString("en-IN")} · Order{" "}
                      {p.razorpay_order_id}
                    </p>
                    {p.refund_reason && (
                      <p className="text-xs text-[#52525B]">
                        Refund note: {p.refund_reason}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0 text-left sm:text-right">
                    <p className="text-base font-bold tabular-nums text-[#18181B]">
                      ₹{(p.customer_payment_paise / 100).toFixed(2)}
                    </p>
                    {p.refund_amount_paise ? (
                      <p className="text-xs font-semibold tabular-nums text-[#52525B]">
                        Refund: ₹{(p.refund_amount_paise / 100).toFixed(2)}
                      </p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </BentoCard>
      </div>
    </div>
  );
}
