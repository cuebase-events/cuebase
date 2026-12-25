"use client";

import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import { v1Fetch, type EventOut, type TicketTierOut } from "@/lib/api";

function TicketsContent({ event }: { event: EventOut }) {
  const [tiers, setTiers] = useState<TicketTierOut[]>([]);
  const [name, setName] = useState("");
  const [priceInr, setPriceInr] = useState("499");
  const [qty, setQty] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const list = await v1Fetch<TicketTierOut[]>(`/events/${event.id}/tickets`);
      setTiers(list);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load tickets");
    }
  }, [event.id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setErr(null);
    try {
      await v1Fetch(`/events/${event.id}/tickets`, {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          ticket_type: "GENERAL_ADMISSION",
          price_paise: Math.max(0, Math.round(Number(priceInr || 0) * 100)),
          quantity: qty.trim() ? Number(qty.trim()) : null,
        }),
      });
      setName("");
      setQty("");
      await load();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to create ticket tier");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tid: string) => {
    setErr(null);
    try {
      await v1Fetch(`/events/${event.id}/tickets/${tid}`, { method: "DELETE" });
      await load();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to delete ticket tier");
    }
  };

  return (
    <div className="space-y-8">
      {err && (
        <div className="rounded-xl border border-[#FF6B6B]/40 bg-[#FF6B6B]/10 px-4 py-3 text-xs text-[#FF6B6B]">
          {err}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-surface p-5 sm:grid-cols-4"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ticket name (e.g. Early Bird)"
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        />
        <input
          type="number"
          min={0}
          value={priceInr}
          onChange={(e) => setPriceInr(e.target.value)}
          placeholder="Price (INR)"
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        />
        <input
          type="number"
          min={1}
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          placeholder="Quantity (blank = unlimited)"
          className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
        />
        <button
          type="submit"
          disabled={saving}
          className="crayon-btn inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#7C3AED] px-4 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>{saving ? "Adding..." : "Add Ticket Tier"}</span>
        </button>
      </form>

      <div className="divide-y divide-border rounded-xl border border-border bg-surface">
        {tiers.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No ticket tiers created yet.
          </p>
        ) : (
          tiers.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between px-5 py-4"
            >
              <div>
                <p className="text-sm font-semibold text-foreground">{t.name}</p>
                <p className="font-mono text-xs text-muted-foreground">
                  ₹{(t.price_paise / 100).toFixed(0)} · {t.sold_count} sold
                  {t.quantity != null ? ` / ${t.quantity}` : " (unlimited)"}
                </p>
              </div>
              {t.sold_count === 0 && (
                <button
                  type="button"
                  onClick={() => handleDelete(t.id)}
                  className="rounded-lg border border-border p-2 text-muted-foreground hover:border-[#FF6B6B] hover:text-[#FF6B6B]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function TicketsPageInner() {
  const params = useParams<{ id: string }>();
  return (
    <EventWorkspaceShell eventId={params.id}>
      {({ event }) => <TicketsContent event={event} />}
    </EventWorkspaceShell>
  );
}

export default function TicketsPage() {
  return (
    <Suspense fallback={<div className="p-8" />}>
      <TicketsPageInner />
    </Suspense>
  );
}
