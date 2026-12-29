"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Bank, CheckCircle, Clock } from "@phosphor-icons/react";
import { v1Fetch } from "@/lib/api";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";

interface PayoutAccountOut {
  id: string;
  user_id: string;
  account_holder_name: string;
  upi_id?: string | null;
  bank_account_masked?: string | null;
  ifsc_code?: string | null;
  bank_name?: string | null;
  verified: boolean;
  updated_at: string;
}

interface SettlementOut {
  id: string;
  organizer_id: string;
  event_id: string;
  event_title: string;
  payment_id: string;
  gross_amount_paise: number;
  total_fee_paise: number;
  net_payout_paise: number;
  currency: string;
  status:
    | "SCHEDULED"
    | "PENDING_APPROVAL"
    | "PROCESSING"
    | "SETTLED"
    | "REJECTED"
    | "FAILED"
    | "CANCELLED";
  eligible_at: string;
  payout_reference?: string | null;
  error?: string | null;
  created_at: string;
  settled_at?: string | null;
}

interface SettlementSummary {
  total_gross_paise: number;
  total_fees_paise: number;
  pending_payout_paise: number;
  settled_payout_paise: number;
  scheduled_count: number;
  settled_count: number;
  next_eligible_at?: string | null;
  payout_account?: PayoutAccountOut | null;
}

export default function SettlementsPage() {
  const [summary, setSummary] = useState<SettlementSummary | null>(null);
  const [rows, setRows] = useState<SettlementOut[]>([]);
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "SCHEDULED" | "PENDING_APPROVAL" | "SETTLED" | "REJECTED" | "CANCELLED"
  >("ALL");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Payout account form
  const [holderName, setHolderName] = useState("");
  const [upiId, setUpiId] = useState("");
  const [bankAcct, setBankAcct] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [bankName, setBankName] = useState("");
  const [savingAcct, setSavingAcct] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const [sum, list] = await Promise.all([
        v1Fetch<SettlementSummary>("/settlements/summary"),
        v1Fetch<SettlementOut[]>(
          statusFilter === "ALL"
            ? "/settlements"
            : `/settlements?status=${statusFilter}`
        ),
      ]);
      setSummary(sum);
      setRows(list);
      if (sum.payout_account) {
        setHolderName(sum.payout_account.account_holder_name || "");
        setUpiId(sum.payout_account.upi_id || "");
        setIfsc(sum.payout_account.ifsc_code || "");
        setBankName(sum.payout_account.bank_name || "");
      }
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load settlements");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveAccount = async (e: FormEvent) => {
    e.preventDefault();
    setSavingAcct(true);
    setErr(null);
    setNotice(null);
    try {
      await v1Fetch("/settlements/payout-account", {
        method: "PUT",
        body: JSON.stringify({
          account_holder_name: holderName.trim(),
          upi_id: upiId.trim() || null,
          bank_account_number: bankAcct.trim() || null,
          ifsc_code: ifsc.trim() || null,
          bank_name: bankName.trim() || null,
        }),
      });
      setBankAcct("");
      setNotice("Payout account saved. Due T+2 settlements will be credited here.");
      await loadData();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to save payout account");
    } finally {
      setSavingAcct(false);
    }
  };

  const inputClass =
    "mt-1.5 h-11 w-full rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] px-4 text-sm text-[#18181B] placeholder:text-[#6B7280] focus:border-[#18181B] focus:bg-white focus:outline-none";

  return (
    <div className="space-y-6 pb-8">
      <BentoCard className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-end">
        <div>
          <StatusPill tone="lavender">
            <Bank size={14} weight="duotone" />
            <span>T+2 Automated Payouts</span>
          </StatusPill>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-[#18181B]">
            Settlements
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Paid ticket proceeds settle automatically{" "}
            <strong className="text-[#18181B]">T+2 days</strong> after payment capture.
          </p>
        </div>

        {summary?.next_eligible_at && (
          <StatusPill tone="lime" className="tabular-nums">
            <Clock size={13} weight="bold" />
            <span>
              Next payout:{" "}
              {new Date(summary.next_eligible_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
              })}
            </span>
          </StatusPill>
        )}
      </BentoCard>

      {err && (
        <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {err}
        </div>
      )}
      {notice && (
        <div className="rounded-2xl border border-[#D4F65B] bg-[#D4F65B]/25 px-4 py-3 text-xs font-semibold text-[#18181B]">
          {notice}
        </div>
      )}

      {/* Summary Bento Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DarkAnchorCard className="p-6">
          <StatusPill tone="lime">Scheduled (T+2)</StatusPill>
          <p className="mt-4 text-3xl font-bold text-white tabular-nums">
            ₹{((summary?.pending_payout_paise ?? 0) / 100).toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-zinc-400 tabular-nums">
            {summary?.scheduled_count ?? 0} pending settlements
          </p>
        </DarkAnchorCard>

        <BentoCard className="p-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
            Total Settled
          </span>
          <p className="mt-4 text-3xl font-bold text-[#18181B] tabular-nums">
            ₹{((summary?.settled_payout_paise ?? 0) / 100).toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-[#6B7280] tabular-nums">
            {summary?.settled_count ?? 0} payouts completed
          </p>
        </BentoCard>

        <BentoCard className="p-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
            Gross Ticket Sales
          </span>
          <p className="mt-4 text-3xl font-bold text-[#18181B] tabular-nums">
            ₹{((summary?.total_gross_paise ?? 0) / 100).toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">Captured ticket volume</p>
        </BentoCard>

        <BentoCard className="p-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
            Platform &amp; Gateway Fees
          </span>
          <p className="mt-4 text-3xl font-bold text-[#18181B] tabular-nums">
            ₹{((summary?.total_fees_paise ?? 0) / 100).toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">
            All-inclusive plan tx fee
          </p>
        </BentoCard>
      </div>

      {/* Payout Account Configuration */}
      <BentoCard className="p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#18181B]">
              Payout Account (Bank / UPI)
            </h2>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              Required before the T+2 settlement cron releases scheduled payouts.
            </p>
          </div>
          {summary?.payout_account && (
            <StatusPill tone="lime">
              <CheckCircle size={13} weight="fill" />
              <span>
                Active{" "}
                {summary.payout_account.bank_account_masked ||
                  summary.payout_account.upi_id}
              </span>
            </StatusPill>
          )}
        </div>

        <form onSubmit={handleSaveAccount} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#18181B]">
                Account Holder Name *
              </label>
              <input
                type="text"
                required
                value={holderName}
                onChange={(e) => setHolderName(e.target.value)}
                placeholder="Aarav Sharma"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#18181B]">
                UPI ID (Optional if Bank added)
              </label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="aarav@okicici"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#18181B]">
                Bank Name
              </label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="HDFC Bank"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#18181B]">
                Bank Account Number
              </label>
              <input
                type="text"
                value={bankAcct}
                onChange={(e) => setBankAcct(e.target.value)}
                placeholder={
                  summary?.payout_account?.bank_account_masked || "Enter account number"
                }
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#18181B]">
                IFSC Code
              </label>
              <input
                type="text"
                value={ifsc}
                onChange={(e) => setIfsc(e.target.value)}
                placeholder="HDFC0001234"
                className={`${inputClass} font-mono uppercase`}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingAcct}
            className="inline-flex h-10 items-center rounded-full bg-[#18181B] px-6 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {savingAcct ? "Saving..." : "Save Payout Account"}
          </button>
        </form>
      </BentoCard>

      {/* Settlements Ledger */}
      <BentoCard className="p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-[#E5E7EB] pb-4 sm:flex-row sm:items-center">
          <h2 className="text-lg font-bold tracking-tight text-[#18181B]">
            Settlements Ledger ({rows.length})
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                "ALL",
                "SCHEDULED",
                "PENDING_APPROVAL",
                "SETTLED",
                "REJECTED",
                "CANCELLED",
              ] as const
            ).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setStatusFilter(f)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  statusFilter === f
                    ? "bg-[#18181B] text-white"
                    : "bg-[#F3F4F6] text-[#6B7280] hover:text-[#18181B]"
                }`}
              >
                {f === "PENDING_APPROVAL" ? "AWAITING APPROVAL" : f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="mt-4 h-32 animate-pulse rounded-2xl bg-[#F3F4F6]" />
        ) : rows.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#6B7280]">
            No settlements found for this filter. Paid ticket captures appear here automatically on a T+2 schedule.
          </p>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E7EB] font-mono uppercase text-[#6B7280]">
                <tr>
                  <th className="py-3 pr-4">Event</th>
                  <th className="py-3 pr-4">Gross</th>
                  <th className="py-3 pr-4">Fee</th>
                  <th className="py-3 pr-4">Net Payout</th>
                  <th className="py-3 pr-4">Eligible (T+2)</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] tabular-nums">
                {rows.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3.5 pr-4 font-semibold text-[#18181B]">
                      {s.event_title || s.event_id}
                    </td>
                    <td className="py-3.5 pr-4 font-mono">
                      ₹{(s.gross_amount_paise / 100).toFixed(2)}
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-[#6B7280]">
                      ₹{(s.total_fee_paise / 100).toFixed(2)}
                    </td>
                    <td className="py-3.5 pr-4 font-mono font-bold text-[#18181B]">
                      ₹{(s.net_payout_paise / 100).toFixed(2)}
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-[#6B7280]">
                      {new Date(s.eligible_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3.5 pr-4">
                      <StatusPill
                        tone={
                          s.status === "SETTLED"
                            ? "lime"
                            : s.status === "SCHEDULED" ||
                                s.status === "PENDING_APPROVAL"
                              ? "lavender"
                              : "charcoal"
                        }
                        className="px-2.5 py-0.5 text-[10px]"
                      >
                        {s.status === "PENDING_APPROVAL"
                          ? "AWAITING HUMAN APPROVAL"
                          : s.status}
                      </StatusPill>
                    </td>
                    <td className="py-3.5 font-mono text-[11px] text-[#6B7280]">
                      {s.payout_reference || s.error || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </BentoCard>
    </div>
  );
}
