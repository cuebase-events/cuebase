"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ExternalLink, Layers, Plus, Trash2 } from "lucide-react";
import SupabaseImageInput from "@/components/dashboard/SupabaseImageInput";
import { apiFetch, type SuperGroupItem } from "@/lib/api";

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

export default function DashboardSuperGroupsPage() {
  const [superGroups, setSuperGroups] = useState<SuperGroupItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  // Create Super Group
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [saving, setSaving] = useState(false);

  // Buy slots state
  const [slotCounts, setSlotCounts] = useState<Record<string, number>>({});
  const [buyingId, setBuyingId] = useState<string | null>(null);

  // Child group creation state per Super Group
  const [childDrafts, setChildDrafts] = useState<
    Record<
      string,
      {
        name: string;
        city: string;
        category: string;
        thumbnailUrl: string;
      }
    >
  >({});

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await apiFetch<SuperGroupItem[]>("/dashboard/super-groups");
      setSuperGroups(data);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load Super Groups");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateSuperGroup = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setErr(null);
    try {
      await apiFetch("/super-groups", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          logo_url: logoUrl.trim() || null,
          banner_url: bannerUrl.trim() || null,
        }),
      });
      setName("");
      setDescription("");
      setLogoUrl("");
      setBannerUrl("");
      setShowForm(false);
      await loadData();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to create Super Group");
    } finally {
      setSaving(false);
    }
  };

  const handleBuyGroupSlots = async (sg: SuperGroupItem) => {
    const count = Math.max(1, slotCounts[sg.id] || 1);
    setBuyingId(sg.id);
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
          type: "super_group_plan",
          super_group_id: sg.id,
          group_count: count,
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
                type: "super_group_plan",
                super_group_id: sg.id,
                group_count: count,
                razorpay_order_id: resp.razorpay_order_id,
                razorpay_payment_id: resp.razorpay_payment_id,
                razorpay_signature: resp.razorpay_signature,
              }),
            });
            setMsg(`Added ${count} group slot(s) to ${sg.name}!`);
            await loadData();
          } catch (e: unknown) {
            setErr(e instanceof Error ? e.message : "Payment verification failed");
          } finally {
            setBuyingId(null);
          }
        },
        modal: { ondismiss: () => setBuyingId(null) },
      });
      rzp.open();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Checkout failed");
      setBuyingId(null);
    }
  };

  const handleCreateChildGroup = async (sgId: string) => {
    const draft = childDrafts[sgId];
    if (!draft?.name?.trim()) return;
    setErr(null);
    try {
      await apiFetch("/groups", {
        method: "POST",
        body: JSON.stringify({
          name: draft.name.trim(),
          city: draft.city?.trim() || "",
          category: draft.category || "Tech",
          thumbnail_url: draft.thumbnailUrl?.trim() || null,
          super_group_id: sgId,
        }),
      });
      setChildDrafts((prev) => ({
        ...prev,
        [sgId]: { name: "", city: "", category: "Tech", thumbnailUrl: "" },
      }));
      await loadData();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to create child group");
    }
  };

  const handleDeleteSuperGroup = async (sgId: string) => {
    try {
      await apiFetch(`/super-groups/${sgId}`, { method: "DELETE" });
      await loadData();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to delete Super Group");
    }
  };

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 border-b border-white/8 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9878FF]">
            Super Group Plans · ₹99 / group
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#F5F5F0]">
            Super Groups
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#C4F05A] px-5 text-sm font-semibold text-black hover:bg-[#A5D94B] hover:text-black"
        >
          <Plus className="h-4 w-4 text-black" />
          <span>{showForm ? "Cancel" : "New Super Group"}</span>
        </button>
      </div>

      {msg && (
        <div className="mt-4 border-l-2 border-[#C4F05A] pl-3 text-sm text-[#F5F5F0]">
          {msg}
        </div>
      )}
      {err && (
        <div className="mt-4 border-l-2 border-red-400 pl-3 text-sm text-red-300">
          {err}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleCreateSuperGroup}
          className="mt-6 space-y-5 border-b border-white/8 pb-8"
        >
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Super Group Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="India Systems Collective"
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <SupabaseImageInput
              label="Super Group Logo (Supabase Bucket)"
              value={logoUrl}
              onChange={setLogoUrl}
              folder="super-group-logos"
            />
            <SupabaseImageInput
              label="Super Group Banner (Supabase Bucket)"
              value={bannerUrl}
              onChange={setBannerUrl}
              folder="super-group-banners"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 items-center justify-center rounded-full bg-[#C4F05A] px-6 text-sm font-semibold text-black hover:bg-[#A5D94B] hover:text-black disabled:opacity-50"
          >
            {saving ? "Creating..." : "Create Super Group"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="py-10 font-mono text-xs text-[#92918F]">
          Loading Super Groups...
        </div>
      ) : superGroups.length === 0 ? (
        <div className="border-b border-white/8 py-14">
          <p className="text-lg font-medium text-[#F5F5F0]">
            No Super Groups yet.
          </p>
          <p className="mt-1 text-sm text-[#92918F]">
            Launch a Super Group network, purchase group slots at ₹99/group, and
            manage city chapters &amp; group leaders under one umbrella.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-white/8 border-b border-white/8">
          {superGroups.map((sg) => {
            const draft = childDrafts[sg.id] || {
              name: "",
              city: "",
              category: "Tech",
              thumbnailUrl: "",
            };
            const slotsLeft = Math.max(
              0,
              sg.plan_seats_purchased - sg.groups_used
            );
            const qty = slotCounts[sg.id] || 1;

            return (
              <div key={sg.id} className="space-y-6 py-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-4">
                    {sg.logo_url ? (
                      <img
                        src={sg.logo_url}
                        alt={sg.name}
                        className="h-14 w-14 shrink-0 rounded-full border border-white/15 object-cover"
                      />
                    ) : (
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#9878FF]/20 font-mono text-lg font-semibold text-[#9878FF]">
                        {sg.name[0]?.toUpperCase()}
                      </span>
                    )}
                    <div>
                      <div className="flex items-center gap-2 font-mono text-xs text-[#9878FF]">
                        <Layers className="h-3.5 w-3.5" />
                        <span>
                          {sg.groups_used} / {sg.plan_seats_purchased} group
                          slots used
                        </span>
                      </div>
                      <h2 className="mt-1 text-2xl font-semibold text-[#F5F5F0]">
                        {sg.name}
                      </h2>
                      {sg.description && (
                        <p className="mt-1 text-sm text-[#92918F]">
                          {sg.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <Link
                      href={`/super-groups/${sg.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 font-mono text-xs text-[#9878FF] hover:underline"
                    >
                      <span>Public Page</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDeleteSuperGroup(sg.id)}
                      aria-label="Delete Super Group"
                      className="text-[#92918F] hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Buy Group Slots (₹99 / group) */}
                <div className="flex flex-col justify-between gap-4 border border-[#9878FF]/35 bg-[#121116] p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-[#9878FF]">
                      Super Group Plan — ₹99 / group
                    </p>
                    <p className="mt-1 text-sm text-[#F5F5F0]">
                      {slotsLeft > 0
                        ? `${slotsLeft} group slot(s) available.`
                        : "Purchase group slots to create user groups under this Super Group."}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={qty}
                      onChange={(e) =>
                        setSlotCounts((prev) => ({
                          ...prev,
                          [sg.id]: Number(e.target.value),
                        }))
                      }
                      className="w-16 border-b border-white/16 bg-transparent pb-1 text-center font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleBuyGroupSlots(sg)}
                      disabled={buyingId === sg.id}
                      className="inline-flex h-10 items-center justify-center rounded-full bg-[#C4F05A] px-5 text-xs font-semibold text-black hover:bg-[#A5D94B] hover:text-black disabled:opacity-50"
                    >
                      {buyingId === sg.id
                        ? "Processing..."
                        : `Buy ${qty} Slot(s) — ₹${qty * 99}`}
                    </button>
                  </div>
                </div>

                {/* Child Groups */}
                <div className="border-t border-white/8 pt-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                    Groups under {sg.name} ({sg.groups.length})
                  </p>

                  {sg.groups.length > 0 && (
                    <div className="mt-3 divide-y divide-white/8 border-y border-white/8">
                      {sg.groups.map((g) => (
                        <div
                          key={g.id}
                          className="flex items-center justify-between py-3 text-sm"
                        >
                          <div>
                            <p className="font-medium text-[#F5F5F0]">
                              {g.name}
                            </p>
                            <p className="font-mono text-xs text-[#92918F]">
                              {g.city || "Global"} · {g.members_count} member(s) ·{" "}
                              {g.leaders.length} leader(s)
                            </p>
                          </div>
                          <Link
                            href="/dashboard/groups"
                            className="font-mono text-xs text-[#C4F05A] hover:underline"
                          >
                            Manage &amp; Leaders →
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}

                  {slotsLeft > 0 && (
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4 sm:items-end">
                      <input
                        type="text"
                        value={draft.name}
                        onChange={(e) =>
                          setChildDrafts((prev) => ({
                            ...prev,
                            [sg.id]: { ...draft, name: e.target.value },
                          }))
                        }
                        placeholder="New chapter name"
                        className="border-b border-white/16 bg-transparent pb-1.5 text-xs text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={draft.city}
                        onChange={(e) =>
                          setChildDrafts((prev) => ({
                            ...prev,
                            [sg.id]: { ...draft, city: e.target.value },
                          }))
                        }
                        placeholder="City"
                        className="border-b border-white/16 bg-transparent pb-1.5 text-xs text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
                      />
                      <input
                        type="url"
                        value={draft.thumbnailUrl}
                        onChange={(e) =>
                          setChildDrafts((prev) => ({
                            ...prev,
                            [sg.id]: { ...draft, thumbnailUrl: e.target.value },
                          }))
                        }
                        placeholder="Thumbnail URL (optional)"
                        className="border-b border-white/16 bg-transparent pb-1.5 text-xs text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleCreateChildGroup(sg.id)}
                        className="inline-flex h-9 items-center justify-center rounded-full bg-[#C4F05A] px-4 text-xs font-semibold text-black hover:bg-[#A5D94B] hover:text-black"
                      >
                        + Add Child Group
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
