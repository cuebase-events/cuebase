"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Buildings, Stack, Megaphone, Plus } from "@phosphor-icons/react";
import { useAuth } from "@/components/Providers";
import { v1Fetch, type GroupOut } from "@/lib/api";
import { WorldMapPins } from "@/components/WorldMapPins";

interface OrganizationOut {
  id: string;
  name: string;
  slug: string;
  description: string;
  brand_color: string;
  custom_domain?: string | null;
  owner_id?: string;
  group_ids: string[];
  groups: {
    id: string;
    name: string;
    slug: string;
    location: string;
    country?: string;
    latitude?: number | null;
    longitude?: number | null;
    members_count: number;
  }[];
}

interface NetworkAnalytics {
  organization_id: string;
  total_groups: number;
  total_members: number;
  total_events: number;
  total_registrations: number;
  gross_revenue_paise: number;
}

export default function NetworkDashboardPage() {
  const { user } = useAuth();
  const [orgs, setOrgs] = useState<OrganizationOut[]>([]);
  const [myGroups, setMyGroups] = useState<GroupOut[]>([]);
  const [hasNetworkPlan, setHasNetworkPlan] = useState<boolean>(false);
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<NetworkAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [brandColor, setBrandColor] = useState("#7C3AED");
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");

  // Network admin group settings editor (Network plan only)
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [gName, setGName] = useState("");
  const [gSlug, setGSlug] = useState("");
  const [gLocation, setGLocation] = useState("");
  const [gCountry, setGCountry] = useState("India");
  const [gLat, setGLat] = useState<number | null>(null);
  const [gLng, setGLng] = useState<number | null>(null);
  const [gWebsite, setGWebsite] = useState("");
  const [savingGroup, setSavingGroup] = useState(false);

  const openGroupEditor = async (groupId: string) => {
    setErr(null);
    try {
      const full = await v1Fetch<GroupOut>(`/groups/id/${groupId}`);
      setEditingGroupId(groupId);
      setGName(full.name);
      setGSlug(full.slug);
      setGLocation(full.location || "");
      setGCountry(full.country || "India");
      setGLat(full.latitude ?? null);
      setGLng(full.longitude ?? null);
      setGWebsite(full.website || "");
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Could not load group settings");
    }
  };

  const handleSaveNetworkGroup = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedOrgId || !editingGroupId) return;
    setSavingGroup(true);
    setErr(null);
    setNotice(null);
    try {
      await v1Fetch(`/organizations/${selectedOrgId}/groups/${editingGroupId}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: gName.trim(),
          slug: gSlug.trim(),
          location: gLocation.trim(),
          country: gCountry,
          latitude: gLat,
          longitude: gLng,
          website: gWebsite.trim() || null,
        }),
      });
      setNotice("Group settings updated by Network Admin.");
      setEditingGroupId(null);
      await loadData();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to update group");
    } finally {
      setSavingGroup(false);
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [oList, gList, netEnt, subs] = await Promise.all([
        v1Fetch<OrganizationOut[]>("/organizations/me"),
        v1Fetch<GroupOut[]>("/groups/me"),
        v1Fetch<{ enabled: boolean }>(
          "/entitlements/check?key=network_operations"
        ).catch(() => ({ enabled: false })),
        v1Fetch<{ plan_code: string; status: string }[]>("/subscriptions/me").catch(
          () => []
        ),
      ]);
      setOrgs(oList);
      setMyGroups(gList);
      const hasActiveNetworkSub = subs.some(
        (s) => s.status === "ACTIVE" && s.plan_code === "NETWORK"
      );
      setHasNetworkPlan(Boolean(netEnt?.enabled) || hasActiveNetworkSub);
      if (oList.length > 0 && !selectedOrgId) {
        setSelectedOrgId(oList[0].id);
      }
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load organizations");
    } finally {
      setLoading(false);
    }
  }, [selectedOrgId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!selectedOrgId) return;
    v1Fetch<NetworkAnalytics>(`/organizations/${selectedOrgId}/analytics`)
      .then(setAnalytics)
      .catch(() => setAnalytics(null));
  }, [selectedOrgId]);

  const handleCreateOrg = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setErr(null);
    try {
      const created = await v1Fetch<OrganizationOut>("/organizations", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          brand_color: brandColor,
        }),
      });
      setName("");
      setDescription("");
      setNotice(`Created organization "${created.name}".`);
      setSelectedOrgId(created.id);
      await loadData();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to create organization");
    }
  };

  const handleAttachGroup = async (orgId: string, groupId: string) => {
    setErr(null);
    try {
      await v1Fetch(`/organizations/${orgId}/groups/${groupId}`, {
        method: "POST",
      });
      await loadData();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to link group");
    }
  };

  const handleAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedOrgId || !annTitle.trim() || !annBody.trim()) return;
    setErr(null);
    try {
      const res = await v1Fetch<{ groups_notified: number }>(
        `/organizations/${selectedOrgId}/announcements`,
        {
          method: "POST",
          body: JSON.stringify({ title: annTitle.trim(), body: annBody.trim() }),
        }
      );
      setAnnTitle("");
      setAnnBody("");
      setNotice(`Announcement sent to ${res.groups_notified} groups.`);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to send announcement");
    }
  };

  const selectedOrg = orgs.find((o) => o.id === selectedOrgId) || null;
  const unlinkedGroups = selectedOrg
    ? myGroups.filter(
        (g) =>
          (g.my_role === "OWNER" || g.my_role === "ORGANIZER") &&
          !selectedOrg.group_ids.includes(g.id)
      )
    : [];

  return (
    <div className="px-4 py-10 sm:px-6 lg:px-10">
      <div className="border-b border-border pb-6">
        <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF]">
          <Buildings size={14} />
          <span>Network Console</span>
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-foreground">
          Organizations &amp; Networks
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage multiple independent communities, cross-group announcements, and network analytics.
        </p>
      </div>

      {err && (
        <div className="mt-6 rounded-2xl border border-[#FF6B5B]/40 bg-[#FF6B5B]/10 px-4 py-3 text-xs text-[#FF6B5B]">
          {err}
        </div>
      )}
      {notice && (
        <div className="mt-6 rounded-2xl border border-[#34D399]/40 bg-[#34D399]/10 px-4 py-3 text-xs text-emerald-700 dark:text-[#34D399]">
          {notice}
        </div>
      )}

      {/* Create Organization (Network Plan Required) */}
      {!loading && !hasNetworkPlan ? (
        <div className="mt-8 rounded-3xl bg-[#18181B] p-7 text-white">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#D4F65B]">
            Paid Module · Network Plan
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight">
            Upgrade to the Network Plan to create a Network
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            Network organizations are available exclusively on the paid Network plan—unlocking unlimited independent groups, cross-group event publishing, network-wide broadcasts, custom domains, and 2.5% transaction fees.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/dashboard/billing"
              className="inline-flex h-11 items-center rounded-full bg-[#D4F65B] px-6 text-xs font-bold text-[#18181B] hover:opacity-90"
            >
              Upgrade in Plan &amp; Billing →
            </Link>
            <Link
              href="/pricing"
              className="inline-flex h-11 items-center rounded-full border border-white/15 px-6 text-xs font-semibold text-white hover:bg-white/10"
            >
              Compare Plans
            </Link>
          </div>
        </div>
      ) : orgs.some((o) => !o.owner_id || o.owner_id === user?.uid) ? (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-border bg-surface p-5">
          <div>
            <p className="text-sm font-bold text-foreground">
              1 Network per account limit active
            </p>
            <p className="text-xs text-muted-foreground">
              Your account already owns a Network. You can link unlimited groups under it below.
            </p>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleCreateOrg}
          className="mt-8 grid grid-cols-1 gap-4 rounded-3xl border border-border bg-surface p-6 sm:grid-cols-4"
        >
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Organization name..."
            className="h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground"
          />
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description..."
            className="h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground"
          />
          <input
            type="color"
            value={brandColor}
            onChange={(e) => setBrandColor(e.target.value)}
            className="h-11 w-full rounded-xl border border-border bg-background px-2"
          />
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#18181B] px-5 text-xs font-semibold text-white hover:opacity-90"
          >
            <Plus size={15} weight="bold" />
            <span>Create Organization</span>
          </button>
        </form>
      )}

      {loading ? (
        <div className="mt-8 h-32 animate-pulse rounded-3xl bg-muted" />
      ) : orgs.length === 0 ? (
        <p className="mt-10 text-sm text-muted-foreground">
          No organizations yet. Create one above to manage multiple independent groups.
        </p>
      ) : (
        <div className="mt-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {orgs.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setSelectedOrgId(o.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                    o.id === selectedOrgId
                      ? "bg-[#7C3AED] text-white"
                      : "border border-border bg-surface text-foreground"
                  }`}
                >
                  {o.name}
                </button>
              ))}
            </div>
            {selectedOrg && (
              <Link
                href={`/dashboard/network/${selectedOrg.id}`}
                className="rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9]"
              >
                Open Network Workspace →
              </Link>
            )}
          </div>

          {selectedOrg && (
            <>
              {analytics && (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                  {[
                    ["Groups", analytics.total_groups],
                    ["Members", analytics.total_members],
                    ["Events", analytics.total_events],
                    ["Registrations", analytics.total_registrations],
                    ["Gross Revenue", `₹${(analytics.gross_revenue_paise / 100).toFixed(0)}`],
                  ].map(([k, v]) => (
                    <div
                      key={String(k)}
                      className="rounded-2xl border border-border bg-surface p-4"
                    >
                      <p className="font-mono text-[11px] uppercase text-muted-foreground">
                        {k}
                      </p>
                      <p className="mt-1 font-display text-2xl font-bold text-foreground">
                        {v}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Linked Groups */}
              <div className="rounded-3xl border border-border bg-surface p-6">
                <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-foreground">
                  <Stack size={16} className="text-[#18181B]" />
                  <span>Linked Groups ({selectedOrg.groups.length})</span>
                </h2>

                <div className="mt-4 divide-y divide-border">
                  {selectedOrg.groups.map((g) => (
                    <div
                      key={g.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                    >
                      <Link
                        href={`/groups/${g.slug}`}
                        className="font-semibold text-foreground hover:text-[#7C3AED]"
                      >
                        {g.name}
                      </Link>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs text-muted-foreground">
                          {g.location} · {g.members_count} members
                        </span>
                        {hasNetworkPlan && (
                          <button
                            type="button"
                            onClick={() => openGroupEditor(g.id)}
                            className="rounded-full bg-[#18181B] px-3 py-1 text-[11px] font-semibold text-white"
                          >
                            Manage Settings
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {editingGroupId && hasNetworkPlan && (
                  <form
                    onSubmit={handleSaveNetworkGroup}
                    className="mt-5 space-y-4 rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#18181B]">
                        Network Group Settings
                      </h3>
                      <button
                        type="button"
                        onClick={() => setEditingGroupId(null)}
                        className="text-xs font-semibold text-[#52525B]"
                      >
                        Close
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-[#18181B]">
                          Group Name
                        </label>
                        <input
                          type="text"
                          required
                          value={gName}
                          onChange={(e) => setGName(e.target.value)}
                          className="mt-1 h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-xs text-[#18181B]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#18181B]">
                          Custom URL Slug
                        </label>
                        <input
                          type="text"
                          required
                          value={gSlug}
                          onChange={(e) => setGSlug(e.target.value)}
                          className="mt-1 h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 font-mono text-xs text-[#18181B]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#18181B]">
                          Location / City
                        </label>
                        <input
                          type="text"
                          required
                          value={gLocation}
                          onChange={(e) => setGLocation(e.target.value)}
                          className="mt-1 h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-xs text-[#18181B]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#18181B]">
                          Country
                        </label>
                        <select
                          value={gCountry}
                          onChange={(e) => setGCountry(e.target.value)}
                          className="mt-1 h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-xs text-[#18181B]"
                        >
                          {[
                            "India",
                            "United States",
                            "United Kingdom",
                            "Singapore",
                            "Canada",
                            "Australia",
                            "Germany",
                            "United Arab Emirates",
                            "France",
                            "Netherlands",
                            "Japan",
                            "Brazil",
                            "Indonesia",
                            "Global / Remote",
                          ].map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-[#18181B]">
                          Website URL
                        </label>
                        <input
                          type="url"
                          value={gWebsite}
                          onChange={(e) => setGWebsite(e.target.value)}
                          placeholder="https://..."
                          className="mt-1 h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-xs text-[#18181B]"
                        />
                      </div>
                    </div>

                    <WorldMapPins
                      mode="picker"
                      title="Pin Group on Map"
                      pickedLat={gLat}
                      pickedLng={gLng}
                      onPick={(lat, lng) => {
                        setGLat(lat);
                        setGLng(lng);
                      }}
                    />

                    <button
                      type="submit"
                      disabled={savingGroup}
                      className="inline-flex h-10 items-center rounded-full bg-[#D4F65A] px-5 text-xs font-bold text-[#18181B] disabled:opacity-50"
                    >
                      {savingGroup ? "Saving..." : "Save Group Settings"}
                    </button>
                  </form>
                )}

                {unlinkedGroups.length > 0 && (
                  <div className="mt-5 border-t border-border pt-4">
                    <p className="text-xs font-semibold text-muted-foreground">
                      Link an existing group you organize:
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {unlinkedGroups.map((ug) => (
                        <button
                          key={ug.id}
                          type="button"
                          onClick={() => handleAttachGroup(selectedOrg.id, ug.id)}
                          className="rounded-xl border border-border px-3 py-1 text-xs font-semibold text-foreground hover:border-[#7C3AED]"
                        >
                          + {ug.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Network-wide Announcement */}
              <form
                onSubmit={handleAnnouncement}
                className="space-y-4 rounded-3xl border border-border bg-surface p-6"
              >
                <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-foreground">
                  <Megaphone className="h-4 w-4 text-[#FF6B5B]" />
                  <span>Network-wide Announcement</span>
                </h2>
                <input
                  type="text"
                  required
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="Announcement title..."
                  className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground"
                />
                <textarea
                  required
                  rows={3}
                  value={annBody}
                  onChange={(e) => setAnnBody(e.target.value)}
                  placeholder="Message all linked communities..."
                  className="w-full rounded-xl border border-border bg-background p-3.5 text-sm text-foreground"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 items-center rounded-xl bg-[#FF6B5B] px-6 text-xs font-semibold text-white hover:bg-[#f25a49]"
                >
                  Broadcast to All Groups
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}
