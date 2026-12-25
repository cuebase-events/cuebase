"use client";

import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  Building2,
  CalendarPlus,
  Layers,
  Megaphone,
  Settings,
  Unlink,
} from "lucide-react";
import { v1Fetch, type GroupOut } from "@/lib/api";

interface OrganizationOut {
  id: string;
  name: string;
  slug: string;
  description: string;
  logo_url?: string | null;
  cover_url?: string | null;
  brand_color: string;
  custom_domain?: string | null;
  owner_id: string;
  group_ids: string[];
  groups: {
    id: string;
    name: string;
    slug: string;
    location: string;
    members_count: number;
  }[];
}

interface NetworkCapabilities {
  organization_id: string;
  owner_id: string;
  owner_plan_code: string;
  entitlements: Record<string, boolean>;
}

interface NetworkAnalytics {
  organization_id: string;
  total_groups: number;
  total_members: number;
  total_events: number;
  total_registrations: number;
  gross_revenue_paise: number;
  groups_comparison: {
    group_id: string;
    group_name: string;
    members_count: number;
    events_count: number;
    registrations_count: number;
  }[];
}

type TabKey = "overview" | "groups" | "publish" | "announcements" | "settings";

function NetworkWorkspaceContent() {
  const params = useParams<{ id: string }>();
  const orgId = params.id;

  const [org, setOrg] = useState<OrganizationOut | null>(null);
  const [caps, setCaps] = useState<NetworkCapabilities | null>(null);
  const [analytics, setAnalytics] = useState<NetworkAnalytics | null>(null);
  const [myGroups, setMyGroups] = useState<GroupOut[]>([]);
  const [tab, setTab] = useState<TabKey>("overview");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Announcement
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");

  // Cross-group event
  const [evTitle, setEvTitle] = useState("");
  const [evDesc, setEvDesc] = useState("");
  const [evCategory, setEvCategory] = useState("Tech");
  const [evStart, setEvStart] = useState("");
  const [evEnd, setEvEnd] = useState("");
  const [evFormat, setEvFormat] = useState<"IN_PERSON" | "ONLINE" | "HYBRID">("ONLINE");
  const [evVenue, setEvVenue] = useState("");
  const [evCity, setEvCity] = useState("");
  const [evMeetingUrl, setEvMeetingUrl] = useState("");
  const [evGroupIds, setEvGroupIds] = useState<string[]>([]);
  const [publishing, setPublishing] = useState(false);

  // Settings
  const [sName, setSName] = useState("");
  const [sDesc, setSDesc] = useState("");
  const [sBrandColor, setSBrandColor] = useState("#7C3AED");
  const [sLogoUrl, setSLogoUrl] = useState("");
  const [sCoverUrl, setSCoverUrl] = useState("");
  const [sCustomDomain, setSCustomDomain] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const [o, c, a, gList] = await Promise.all([
        v1Fetch<OrganizationOut>(`/organizations/id/${orgId}`),
        v1Fetch<NetworkCapabilities>(`/organizations/${orgId}/capabilities`),
        v1Fetch<NetworkAnalytics>(`/organizations/${orgId}/analytics`).catch(() => null),
        v1Fetch<GroupOut[]>("/groups/me").catch(() => []),
      ]);
      setOrg(o);
      setCaps(c);
      setAnalytics(a);
      setMyGroups(gList);
      setEvGroupIds(o.group_ids);

      setSName(o.name);
      setSDesc(o.description || "");
      setSBrandColor(o.brand_color || "#7C3AED");
      setSLogoUrl(o.logo_url || "");
      setSCoverUrl(o.cover_url || "");
      setSCustomDomain(o.custom_domain || "");
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load network workspace");
    } finally {
      setLoading(false);
    }
  }, [orgId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAttachGroup = async (groupId: string) => {
    setErr(null);
    try {
      await v1Fetch(`/organizations/${orgId}/groups/${groupId}`, { method: "POST" });
      setNotice("Group linked to network.");
      await loadAll();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to link group");
    }
  };

  const handleDetachGroup = async (groupId: string) => {
    setErr(null);
    try {
      await v1Fetch(`/organizations/${orgId}/groups/${groupId}`, { method: "DELETE" });
      setNotice("Group detached from network.");
      await loadAll();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to detach group");
    }
  };

  const handleAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) return;
    setErr(null);
    try {
      const res = await v1Fetch<{ groups_notified: number }>(
        `/organizations/${orgId}/announcements`,
        {
          method: "POST",
          body: JSON.stringify({ title: annTitle.trim(), body: annBody.trim() }),
        }
      );
      setAnnTitle("");
      setAnnBody("");
      setNotice(`Announcement broadcast to ${res.groups_notified} groups.`);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to broadcast announcement");
    }
  };

  const handleCrossGroupPublish = async (e: FormEvent) => {
    e.preventDefault();
    if (evGroupIds.length === 0) {
      setErr("Select at least one group.");
      return;
    }
    if (!evStart || !evEnd) {
      setErr("Provide start and end date/time.");
      return;
    }
    setErr(null);
    setPublishing(true);
    try {
      const created = await v1Fetch<unknown[]>(`/organizations/${orgId}/events`, {
        method: "POST",
        body: JSON.stringify({
          title: evTitle.trim(),
          description: evDesc.trim(),
          category: evCategory,
          group_ids: evGroupIds,
          start_at: new Date(evStart).toISOString(),
          end_at: new Date(evEnd).toISOString(),
          timezone: "Asia/Kolkata",
          format: evFormat,
          venue_name: evVenue.trim(),
          city: evCity.trim(),
          meeting_url: evMeetingUrl.trim() || null,
          is_free: true,
        }),
      });
      setEvTitle("");
      setEvDesc("");
      setNotice(`Published event across ${created.length} groups.`);
      await loadAll();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to publish cross-group events");
    } finally {
      setPublishing(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    setNotice(null);
    setSavingSettings(true);
    try {
      await v1Fetch(`/organizations/${orgId}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: sName.trim(),
          description: sDesc.trim(),
          brand_color: sBrandColor,
          logo_url: sLogoUrl.trim() || null,
          cover_url: sCoverUrl.trim() || null,
          custom_domain: sCustomDomain.trim() || null,
        }),
      });
      setNotice("Organization settings updated.");
      await loadAll();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to update organization");
    } finally {
      setSavingSettings(false);
    }
  };

  if (loading && !org) {
    return (
      <div className="px-4 py-10 sm:px-6 lg:px-10">
        <div className="h-24 animate-pulse rounded-xl bg-muted/50" />
      </div>
    );
  }

  if (!org) {
    return (
      <div className="px-4 py-10 sm:px-6 lg:px-10">
        <p className="text-sm text-red-400">{err || "Organization not found."}</p>
        <Link href="/dashboard/network" className="mt-3 inline-block text-xs underline">
          Back to Networks
        </Link>
      </div>
    );
  }

  const unlinkedGroups = myGroups.filter(
    (g) =>
      (g.my_role === "OWNER" || g.my_role === "ORGANIZER") &&
      !org.group_ids.includes(g.id)
  );

  return (
    <div className="px-4 py-10 sm:px-6 lg:px-10">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <Link
            href="/dashboard/network"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Networks</span>
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <span
              className="inline-block h-4 w-4 rounded-sm border border-border"
              style={{ backgroundColor: org.brand_color }}
            />
            <h1 className="font-display text-3xl font-bold text-foreground">
              {org.name}
            </h1>
          </div>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            /{org.slug} · {org.groups.length} linked groups · Owner Plan:{" "}
            <span className="text-[#7C3AED] dark:text-[#9878FF]">
              {caps?.owner_plan_code || "FREE"}
            </span>
          </p>
        </div>
      </div>

      {caps && caps.owner_plan_code !== "NETWORK" && (
        <div className="mt-6 flex flex-col justify-between gap-3 rounded-xl border border-[#7C3AED]/30 bg-[#7C3AED]/5 px-4 py-3 sm:flex-row sm:items-center">
          <p className="text-xs text-foreground">
            <strong>Network Plan Recommended:</strong> Your current plan is{" "}
            {caps.owner_plan_code}. Upgrade to the <strong>Network</strong> plan for unlimited groups, custom domain support, organization branding, and 2.5% transaction fees.
          </p>
          <Link
            href="/dashboard/billing"
            className="shrink-0 font-mono text-xs font-semibold text-[#7C3AED] underline dark:text-[#9878FF]"
          >
            Upgrade to Network →
          </Link>
        </div>
      )}

      {err && (
        <div className="mt-4 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-xs text-red-400">
          {err}
        </div>
      )}
      {notice && (
        <div className="mt-4 rounded-xl border border-[#7C3AED]/30 bg-[#7C3AED]/10 px-4 py-3 text-xs text-[#7C3AED] dark:text-[#9878FF]">
          {notice}
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-border pb-3">
        {(
          [
            ["overview", "Overview & Analytics", BarChart3],
            ["groups", `Linked Groups (${org.groups.length})`, Layers],
            ["publish", "Cross-Group Publishing", CalendarPlus],
            ["announcements", "Broadcasts", Megaphone],
            ["settings", "Branding & Domain", Settings],
          ] as [TabKey, string, typeof Building2][]
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === key
                ? "bg-[#7C3AED] text-white"
                : "border border-border bg-surface text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "overview" && (
          <div className="space-y-6">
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
                    className="rounded-xl border border-border bg-surface p-4"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      {k}
                    </p>
                    <p className="mt-1 font-display text-2xl font-bold text-foreground">
                      {v}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {analytics && analytics.groups_comparison.length > 0 && (
              <div className="rounded-xl border border-border bg-surface p-5">
                <h2 className="font-display text-base font-bold text-foreground">
                  Group Comparison
                </h2>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border font-mono uppercase text-muted-foreground">
                      <tr>
                        <th className="py-2 pr-4">Group</th>
                        <th className="py-2 pr-4">Members</th>
                        <th className="py-2 pr-4">Events</th>
                        <th className="py-2">Registrations</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {analytics.groups_comparison.map((gc) => (
                        <tr key={gc.group_id}>
                          <td className="py-2.5 pr-4 font-semibold text-foreground">
                            <Link
                              href={`/dashboard/groups/${gc.group_id}`}
                              className="hover:text-[#7C3AED]"
                            >
                              {gc.group_name}
                            </Link>
                          </td>
                          <td className="py-2.5 pr-4 font-mono">{gc.members_count}</td>
                          <td className="py-2.5 pr-4 font-mono">{gc.events_count}</td>
                          <td className="py-2.5 font-mono">{gc.registrations_count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-border bg-surface p-5">
              <h2 className="font-display text-base font-bold text-foreground">
                Network Subscription Entitlements ({caps?.owner_plan_code || "FREE"})
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {[
                  ["Network Operations", caps?.entitlements.network_operations],
                  ["Cross-Group Publishing", caps?.entitlements.cross_group_publishing],
                  ["Organization Branding", caps?.entitlements.organization_branding],
                  ["Custom Domain", caps?.entitlements.custom_domain],
                  ["Network Analytics", caps?.entitlements.network_analytics],
                  ["Advanced Exports", caps?.entitlements.advanced_exports],
                ].map(([label, enabled]) => (
                  <div
                    key={String(label)}
                    className="flex items-center justify-between rounded-lg border border-border/70 px-3 py-2 text-xs"
                  >
                    <span className="text-foreground">{label}</span>
                    <span
                      className={`font-mono text-[10px] uppercase ${
                        enabled ? "text-emerald-500" : "text-muted-foreground"
                      }`}
                    >
                      {enabled ? "Unlocked" : "Upgrade"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "groups" && (
          <div className="space-y-6">
            <div className="rounded-xl border border-border bg-surface p-5">
              <h2 className="font-display text-base font-bold text-foreground">
                Linked Groups ({org.groups.length})
              </h2>
              <div className="mt-4 divide-y divide-border">
                {org.groups.length === 0 ? (
                  <p className="py-4 text-sm text-muted-foreground">
                    No groups linked yet.
                  </p>
                ) : (
                  org.groups.map((g) => (
                    <div
                      key={g.id}
                      className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <Link
                          href={`/dashboard/groups/${g.id}`}
                          className="text-sm font-semibold text-foreground hover:text-[#7C3AED]"
                        >
                          {g.name}
                        </Link>
                        <p className="font-mono text-xs text-muted-foreground">
                          {g.location} · {g.members_count} members
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/dashboard/groups/${g.id}`}
                          className="rounded-lg border border-border px-3 py-1 font-mono text-xs hover:border-[#7C3AED]"
                        >
                          Manage Group
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDetachGroup(g.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1 font-mono text-xs text-muted-foreground hover:text-red-400"
                        >
                          <Unlink className="h-3 w-3" />
                          <span>Detach</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {unlinkedGroups.length > 0 && (
              <div className="rounded-xl border border-border bg-surface p-5">
                <p className="font-mono text-xs uppercase text-muted-foreground">
                  Link an existing group you organize
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {unlinkedGroups.map((ug) => (
                    <button
                      key={ug.id}
                      type="button"
                      onClick={() => handleAttachGroup(ug.id)}
                      className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:border-[#7C3AED]"
                    >
                      + {ug.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "publish" && (
          <form
            onSubmit={handleCrossGroupPublish}
            className="max-w-3xl space-y-5 rounded-xl border border-border bg-surface p-6"
          >
            <h2 className="font-display text-lg font-bold text-foreground">
              Cross-Group Event Publishing
            </h2>
            <div>
              <p className="font-mono text-[11px] uppercase text-muted-foreground">
                Target Groups
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {org.groups.map((g) => (
                  <label
                    key={g.id}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs"
                  >
                    <input
                      type="checkbox"
                      checked={evGroupIds.includes(g.id)}
                      onChange={() =>
                        setEvGroupIds((prev) =>
                          prev.includes(g.id)
                            ? prev.filter((x) => x !== g.id)
                            : [...prev, g.id]
                        )
                      }
                      className="accent-[#7C3AED]"
                    />
                    <span>{g.name}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                placeholder="Event title"
                className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
              />
              <input
                type="text"
                value={evCategory}
                onChange={(e) => setEvCategory(e.target.value)}
                placeholder="Category"
                className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
              />
              <input
                type="datetime-local"
                required
                value={evStart}
                onChange={(e) => setEvStart(e.target.value)}
                className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
              />
              <input
                type="datetime-local"
                required
                value={evEnd}
                onChange={(e) => setEvEnd(e.target.value)}
                className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
              />
              <select
                value={evFormat}
                onChange={(e) =>
                  setEvFormat(e.target.value as "IN_PERSON" | "ONLINE" | "HYBRID")
                }
                className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
              >
                <option value="ONLINE">Online</option>
                <option value="IN_PERSON">In Person</option>
                <option value="HYBRID">Hybrid</option>
              </select>
              <input
                type="url"
                value={evMeetingUrl}
                onChange={(e) => setEvMeetingUrl(e.target.value)}
                placeholder="Meeting URL (if online/hybrid)"
                className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
              />
              <input
                type="text"
                value={evVenue}
                onChange={(e) => setEvVenue(e.target.value)}
                placeholder="Venue name (optional)"
                className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
              />
              <input
                type="text"
                value={evCity}
                onChange={(e) => setEvCity(e.target.value)}
                placeholder="City (optional)"
                className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
              />
            </div>
            <textarea
              required
              rows={3}
              value={evDesc}
              onChange={(e) => setEvDesc(e.target.value)}
              placeholder="Event description..."
              className="w-full rounded-lg border border-border bg-background p-3 text-sm"
            />
            <button
              type="submit"
              disabled={publishing}
              className="rounded-lg bg-[#7C3AED] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-50"
            >
              {publishing ? "Publishing..." : "Publish Across Selected Groups"}
            </button>
          </form>
        )}

        {tab === "announcements" && (
          <form
            onSubmit={handleAnnouncement}
            className="max-w-2xl space-y-4 rounded-xl border border-border bg-surface p-6"
          >
            <h2 className="font-display text-lg font-bold text-foreground">
              Network-wide Announcement
            </h2>
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement title..."
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
            />
            <textarea
              required
              rows={4}
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder="Message all linked communities..."
              className="w-full rounded-lg border border-border bg-background p-3 text-sm"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#FF6B5B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#f25a49]"
            >
              Broadcast to All Groups
            </button>
          </form>
        )}

        {tab === "settings" && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-3xl space-y-5 rounded-xl border border-border bg-surface p-6"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] uppercase text-muted-foreground">
                  Organization Name
                </label>
                <input
                  type="text"
                  required
                  value={sName}
                  onChange={(e) => setSName(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase text-muted-foreground">
                  Brand Color
                </label>
                <input
                  type="color"
                  value={sBrandColor}
                  onChange={(e) => setSBrandColor(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-2"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase text-muted-foreground">
                  Logo URL
                </label>
                <input
                  type="url"
                  value={sLogoUrl}
                  onChange={(e) => setSLogoUrl(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase text-muted-foreground">
                  Cover Banner URL
                </label>
                <input
                  type="url"
                  value={sCoverUrl}
                  onChange={(e) => setSCoverUrl(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-mono text-[11px] uppercase text-muted-foreground">
                  Custom Domain {!caps?.entitlements.custom_domain && "(Network Plan)"}
                </label>
                <input
                  type="text"
                  value={sCustomDomain}
                  onChange={(e) => setSCustomDomain(e.target.value)}
                  placeholder="events.yourorg.com"
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-muted-foreground">
                Description
              </label>
              <textarea
                rows={3}
                value={sDesc}
                onChange={(e) => setSDesc(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-border bg-background p-3 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={savingSettings}
              className="rounded-lg bg-[#7C3AED] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-50"
            >
              {savingSettings ? "Saving..." : "Save Network Settings"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function NetworkWorkspacePage() {
  return (
    <Suspense fallback={<div className="px-6 py-10" />}>
      <NetworkWorkspaceContent />
    </Suspense>
  );
}
