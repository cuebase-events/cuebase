"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import { apiFetch, type EventManage } from "@/lib/api";

function TicketsManager({
  event,
  reload,
}: {
  event: EventManage;
  reload: () => Promise<void>;
}) {
  const [err, setErr] = useState<string | null>(null);

  // Tier form
  const [tierName, setTierName] = useState("");
  const [tierDesc, setTierDesc] = useState("");
  const [tierPriceInr, setTierPriceInr] = useState(499);
  const [tierQty, setTierQty] = useState(100);
  const [savingTier, setSavingTier] = useState(false);

  // Coupon form
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENT" | "FLAT">("PERCENT");
  const [discountValue, setDiscountValue] = useState(20);
  const [maxUses, setMaxUses] = useState("");
  const [savingCoupon, setSavingCoupon] = useState(false);

  if (event.is_free) {
    return (
      <div className="border-y border-white/8 py-10">
        <p className="text-base font-medium text-[#F5F5F0]">
          This is a Free Event.
        </p>
        <p className="mt-1 text-sm text-[#92918F]">
          Ticket tiers and promo codes are only available on Paid Events.
        </p>
      </div>
    );
  }

  const handleCreateTier = async (e: FormEvent) => {
    e.preventDefault();
    if (!tierName.trim()) return;
    setSavingTier(true);
    setErr(null);
    try {
      await apiFetch(`/events/${event.id}/tiers`, {
        method: "POST",
        body: JSON.stringify({
          name: tierName.trim(),
          description: tierDesc.trim() || null,
          price_paise: Math.round(Number(tierPriceInr) * 100),
          quantity: Number(tierQty) || 1,
          is_active: true,
        }),
      });
      setTierName("");
      setTierDesc("");
      await reload();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to create tier");
    } finally {
      setSavingTier(false);
    }
  };

  const handleToggleTier = async (tierId: string, active: boolean) => {
    try {
      await apiFetch(`/events/${event.id}/tiers/${tierId}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !active }),
      });
      await reload();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to update tier");
    }
  };

  const handleDeleteTier = async (tierId: string) => {
    try {
      await apiFetch(`/events/${event.id}/tiers/${tierId}`, { method: "DELETE" });
      await reload();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to delete tier");
    }
  };

  const handleCreateCoupon = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setSavingCoupon(true);
    setErr(null);
    try {
      await apiFetch(`/events/${event.id}/coupons`, {
        method: "POST",
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          discount_type: discountType,
          discount_value:
            discountType === "FLAT"
              ? Math.round(Number(discountValue) * 100)
              : Number(discountValue),
          max_uses: maxUses ? Number(maxUses) : null,
          is_active: true,
        }),
      });
      setCode("");
      setMaxUses("");
      await reload();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to create coupon");
    } finally {
      setSavingCoupon(false);
    }
  };

  const handleDeleteCoupon = async (couponId: string) => {
    try {
      await apiFetch(`/events/${event.id}/coupons/${couponId}`, {
        method: "DELETE",
      });
      await reload();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to delete coupon");
    }
  };

  return (
    <div className="space-y-12">
      {err && (
        <div className="border-l-2 border-red-400 pl-3 text-sm text-red-300">
          {err}
        </div>
      )}

      {/* Ticket Tiers */}
      <section>
        <h2 className="text-xl font-semibold text-[#F5F5F0]">Ticket Tiers</h2>
        <p className="mt-1 text-xs text-[#92918F]">
          4% flat fee per ticket covers Razorpay gateway charges.
        </p>

        <form
          onSubmit={handleCreateTier}
          className="mt-5 grid grid-cols-1 gap-4 border-y border-white/8 py-5 sm:grid-cols-5 sm:items-end"
        >
          <div className="sm:col-span-2">
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Tier Name *
            </label>
            <input
              type="text"
              required
              value={tierName}
              onChange={(e) => setTierName(e.target.value)}
              placeholder="Early Bird"
              className="mt-1.5 w-full border-b border-white/16 bg-transparent pb-1.5 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Price (₹)
            </label>
            <input
              type="number"
              min={1}
              required
              value={tierPriceInr}
              onChange={(e) => setTierPriceInr(Number(e.target.value))}
              className="mt-1.5 w-full border-b border-white/16 bg-transparent pb-1.5 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Quantity
            </label>
            <input
              type="number"
              min={1}
              required
              value={tierQty}
              onChange={(e) => setTierQty(Number(e.target.value))}
              className="mt-1.5 w-full border-b border-white/16 bg-transparent pb-1.5 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={savingTier}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#C4F05A] px-4 text-xs font-semibold text-black hover:bg-[#A5D94B] hover:text-black"
          >
            <Plus className="h-3.5 w-3.5 text-black" />
            <span>{savingTier ? "Adding..." : "Add Tier"}</span>
          </button>
        </form>

        <div className="divide-y divide-white/8 border-b border-white/8">
          {event.tiers.length === 0 ? (
            <p className="py-6 text-sm text-[#92918F]">No ticket tiers yet.</p>
          ) : (
            event.tiers.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div>
                  <p className="font-medium text-[#F5F5F0]">{t.name}</p>
                  <p className="font-mono text-xs text-[#92918F]">
                    ₹{(t.price_paise / 100).toFixed(0)} · {t.sold_count} /{" "}
                    {t.quantity} sold
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleToggleTier(t.id, t.is_active)}
                    className={`font-mono text-xs uppercase ${
                      t.is_active ? "text-[#C4F05A]" : "text-[#92918F]"
                    }`}
                  >
                    {t.is_active ? "Active" : "Paused"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteTier(t.id)}
                    aria-label="Delete tier"
                    className="text-[#92918F] hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Coupons */}
      <section>
        <h2 className="text-xl font-semibold text-[#F5F5F0]">Coupon Codes</h2>

        <form
          onSubmit={handleCreateCoupon}
          className="mt-5 grid grid-cols-1 gap-4 border-y border-white/8 py-5 sm:grid-cols-5 sm:items-end"
        >
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Code *
            </label>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="EARLY20"
              className="mt-1.5 w-full border-b border-white/16 bg-transparent pb-1.5 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Type
            </label>
            <select
              value={discountType}
              onChange={(e) =>
                setDiscountType(e.target.value as "PERCENT" | "FLAT")
              }
              className="mt-1.5 w-full border-b border-white/16 bg-[#09090B] pb-1.5 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            >
              <option value="PERCENT">% Off</option>
              <option value="FLAT">Flat ₹ Off</option>
            </select>
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Value ({discountType === "PERCENT" ? "%" : "₹"})
            </label>
            <input
              type="number"
              min={1}
              required
              value={discountValue}
              onChange={(e) => setDiscountValue(Number(e.target.value))}
              className="mt-1.5 w-full border-b border-white/16 bg-transparent pb-1.5 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Max Uses
            </label>
            <input
              type="number"
              min={1}
              value={maxUses}
              onChange={(e) => setMaxUses(e.target.value)}
              placeholder="Unlimited"
              className="mt-1.5 w-full border-b border-white/16 bg-transparent pb-1.5 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={savingCoupon}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#C4F05A] px-4 text-xs font-semibold text-black hover:bg-[#A5D94B] hover:text-black"
          >
            <Plus className="h-3.5 w-3.5 text-black" />
            <span>{savingCoupon ? "Adding..." : "Add Coupon"}</span>
          </button>
        </form>

        <div className="divide-y divide-white/8 border-b border-white/8">
          {event.coupons.length === 0 ? (
            <p className="py-6 text-sm text-[#92918F]">No coupons created yet.</p>
          ) : (
            event.coupons.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div>
                  <p className="font-mono text-sm font-semibold text-[#C4F05A]">
                    {c.code}
                  </p>
                  <p className="font-mono text-xs text-[#92918F]">
                    {c.discount_type === "PERCENT"
                      ? `${c.discount_value}% off`
                      : `₹${(c.discount_value / 100).toFixed(0)} off`}{" "}
                    · {c.used_count}
                    {c.max_uses ? ` / ${c.max_uses}` : ""} used
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCoupon(c.id)}
                  aria-label="Delete coupon"
                  className="text-[#92918F] hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function EventTicketsInner() {
  const params = useParams<{ id: string }>();
  return (
    <EventWorkspaceShell eventId={params.id}>
      {({ event, reload }) => <TicketsManager event={event} reload={reload} />}
    </EventWorkspaceShell>
  );
}

export default function EventTicketsPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse bg-white/4" />}>
      <EventTicketsInner />
    </Suspense>
  );
}
