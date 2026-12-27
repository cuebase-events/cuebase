"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { DownloadSimple, MagnifyingGlass } from "@phosphor-icons/react";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import {
  API_V1_URL,
  getStoredToken,
  v1Fetch,
  type EventOut,
  type RegistrationOut,
} from "@/lib/api";

interface RefundOut {
  id: string;
  payment_id: string;
  amount_paise: number;
  reason: string;
  status: "PENDING" | "PROCESSED" | "FAILED";
  created_at: string;
  processed_at?: string | null;
}

function AttendeesContent({ event }: { event: EventOut }) {
  const [rows, setRows] = useState<RegistrationOut[]>([]);
  const [refunds, setRefunds] = useState<RefundOut[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const [data, refList] = await Promise.all([
        v1Fetch<RegistrationOut[]>(`/events/${event.id}/registrations`),
        !event.is_free
          ? v1Fetch<RefundOut[]>(`/payments/events/${event.id}/refunds`).catch(() => [])
          : Promise.resolve([]),
      ]);
      setRows(data);
      setRefunds(refList);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load attendees");
    } finally {
      setLoading(false);
    }
  }, [event.id, event.is_free]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExport = async () => {
    const token = getStoredToken();
    const res = await fetch(
      `${API_V1_URL}/events/${event.id}/registrations/export`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendees-${event.slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRevoke = async (reg: RegistrationOut) => {
    const promptMsg = event.is_free
      ? `Revoke registration for ${reg.attendee_name || reg.attendee_email}?`
      : `Revoke ticket for ${reg.attendee_name || reg.attendee_email} and schedule a refund (processed by the 30-min refund cron)?`;
    if (!window.confirm(promptMsg)) return;
    setRevokingId(reg.id);
    setErr(null);
    setNotice(null);
    try {
      const res = await v1Fetch<{ refund?: RefundOut | null }>(
        `/events/${event.id}/registrations/${reg.id}/revoke`,
        { method: "POST" }
      );
      setNotice(
        res.refund
          ? `Ticket revoked and refund of ₹${(res.refund.amount_paise / 100).toFixed(2)} scheduled for the 30-minute refund cron.`
          : "Registration revoked."
      );
      await load();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to revoke registration");
    } finally {
      setRevokingId(null);
    }
  };

  const filtered = rows.filter(
    (r) =>
      !search.trim() ||
      r.attendee_name.toLowerCase().includes(search.toLowerCase()) ||
      r.attendee_email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 sm:w-72">
          <MagnifyingGlass size={16} className="text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search attendee name or email..."
            className="w-full bg-transparent text-xs text-foreground focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 font-mono text-xs font-semibold text-foreground hover:border-[#7C3AED]"
        >
          <DownloadSimple size={15} />
          <span>Export CSV</span>
        </button>
      </div>

      {err && (
        <div className="rounded-xl border border-[#FF6B6B]/40 bg-[#FF6B6B]/10 px-4 py-3 text-xs text-[#FF6B6B]">
          {err}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-[#7C3AED]/40 bg-[#7C3AED]/10 px-4 py-3 text-xs text-[#7C3AED] dark:text-[#9878FF]">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="h-32 animate-pulse rounded-xl bg-muted" />
      ) : filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          No registrations yet.
        </p>
      ) : (
        <div className="divide-y divide-border rounded-xl border border-border bg-surface">
          {filtered.map((r) => (
            <div
              key={r.id}
              className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {r.attendee_name || r.attendee_email}
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  {r.attendee_email} · {r.ticket_name} (x{r.quantity})
                </p>
              </div>

              <div className="flex items-center gap-4 font-mono text-xs">
                <span className="text-[#7C3AED] dark:text-[#9878FF]">
                  {r.status}
                </span>
                <span
                  className={
                    r.checked_in ? "text-[#2EC4B6]" : "text-muted-foreground"
                  }
                >
                  {r.checked_in ? "CHECKED IN" : "NOT CHECKED IN"}
                </span>
                {["CONFIRMED", "PENDING", "WAITLISTED"].includes(r.status) && (
                  <button
                    type="button"
                    disabled={revokingId === r.id}
                    onClick={() => handleRevoke(r)}
                    className="rounded-lg border border-red-400/40 px-2.5 py-1 text-[11px] font-semibold text-red-400 hover:bg-red-400/10 disabled:opacity-50"
                  >
                    {revokingId === r.id
                      ? "Revoking..."
                      : event.is_free
                        ? "Revoke"
                        : "Revoke & Refund"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {!event.is_free && refunds.length > 0 && (
        <div className="rounded-xl border border-border bg-surface p-5">
          <h3 className="font-display text-base font-bold text-foreground">
            Scheduled &amp; Processed Refunds ({refunds.length})
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Pending refunds are automatically initiated via Razorpay every 30 minutes.
          </p>
          <div className="mt-4 divide-y divide-border">
            {refunds.map((rf) => (
              <div
                key={rf.id}
                className="flex flex-col justify-between gap-2 py-3 text-xs sm:flex-row sm:items-center"
              >
                <div>
                  <span className="font-semibold text-foreground">
                    ₹{(rf.amount_paise / 100).toFixed(2)}
                  </span>{" "}
                  <span className="text-muted-foreground">· {rf.reason}</span>
                </div>
                <span
                  className={`font-mono text-[11px] uppercase ${
                    rf.status === "PROCESSED"
                      ? "text-emerald-500"
                      : rf.status === "PENDING"
                        ? "text-amber-400"
                        : "text-red-400"
                  }`}
                >
                  {rf.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AttendeesPageInner() {
  const params = useParams<{ id: string }>();
  return (
    <EventWorkspaceShell eventId={params.id}>
      {({ event }) => <AttendeesContent event={event} />}
    </EventWorkspaceShell>
  );
}

export default function AttendeesPage() {
  return (
    <Suspense fallback={<div className="p-8" />}>
      <AttendeesPageInner />
    </Suspense>
  );
}
