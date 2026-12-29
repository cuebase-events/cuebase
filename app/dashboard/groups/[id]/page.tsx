"use client";

import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChartBar,
  CalendarBlank,
  Check,
  ArrowUpRight,
  Megaphone,
  ChatText,
  Plus,
  Gear,
  Shield,
  Trash,
  UserMinus,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import { v1Fetch, type EventOut, type GroupMemberOut, type GroupOut } from "@/lib/api";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";
import { WorldMapPins } from "@/components/WorldMapPins";

interface GroupCapabilities {
  group_id: string;
  owner_id: string;
  owner_plan_code: string;
  my_role: string;
  max_organizers: number | null;
  max_volunteers: number | null;
  entitlements: Record<string, boolean>;
}

interface GroupAnalytics {
  group_id: string;
  active_members: number;
  pending_members: number;
  total_events: number;
  total_registrations: number;
  discussions_count: number;
  announcements_count: number;
}

interface GroupPost {
  id: string;
  title: string;
  body: string;
  author_name: string;
  created_at: string;
}

const CATEGORIES = [
  "Tech",
  "Design",
  "Hackathon",
  "Workshop",
  "Community",
  "Music",
  "Business",
];

const GROUP_ORGANIZER_PERMS = [
  "edit_event",
  "manage_registrations",
  "manage_attendees",
  "manage_sessions",
  "manage_venues",
  "manage_checkpoints",
  "manage_volunteers",
  "assign_volunteers",
  "view_attendance",
  "export_attendance",
  "send_announcements",
  "view_analytics",
  "manage_checkin",
  "scan_qr",
  "view_finances",
  "manage_tickets",
];

const GROUP_VOLUNTEER_PERMS = [
  "scan_qr",
  "checkin_assigned",
  "view_assigned_ops",
  "view_tasks",
  "update_own_tasks",
];

type TabKey = "overview" | "members" | "events" | "comms" | "settings";

function GroupWorkspaceContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const groupId = params.id;

  const [group, setGroup] = useState<GroupOut | null>(null);
  const [caps, setCaps] = useState<GroupCapabilities | null>(null);
  const [analytics, setAnalytics] = useState<GroupAnalytics | null>(null);
  const [members, setMembers] = useState<GroupMemberOut[]>([]);
  const [events, setEvents] = useState<EventOut[]>([]);
  const [announcements, setAnnouncements] = useState<GroupPost[]>([]);
  const [discussions, setDiscussions] = useState<GroupPost[]>([]);

  const [tab, setTab] = useState<TabKey>("overview");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Permissions editor
  const [editingPermsUserId, setEditingPermsUserId] = useState<string | null>(null);
  const [editingPermsList, setEditingPermsList] = useState<string[]>([]);

  // Comms forms
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [discTitle, setDiscTitle] = useState("");
  const [discBody, setDiscBody] = useState("");

  // Settings form
  const [sName, setSName] = useState("");
  const [sSlug, setSSlug] = useState("");
  const [sDescription, setSDescription] = useState("");
  const [sCategory, setSCategory] = useState("Tech");
  const [sLocation, setSLocation] = useState("");
  const [sCountry, setSCountry] = useState("India");
  const [sLat, setSLat] = useState<number | null>(null);
  const [sLng, setSLng] = useState<number | null>(null);
  const [sWebsite, setSWebsite] = useState("");
  const [sLogoUrl, setSLogoUrl] = useState("");
  const [sCoverUrl, setSCoverUrl] = useState("");
  const [sGuidelines, setSGuidelines] = useState("");
  const [sTagsRaw, setSTagsRaw] = useState("");
  const [sVisibility, setSVisibility] = useState<"PUBLIC" | "PRIVATE">("PUBLIC");
  const [sApproval, setSApproval] = useState<"AUTO" | "MANUAL">("AUTO");
  const [savingSettings, setSavingSettings] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const [g, c, m] = await Promise.all([
        v1Fetch<GroupOut>(`/groups/id/${groupId}`),
        v1Fetch<GroupCapabilities>(`/groups/${groupId}/capabilities`),
        v1Fetch<GroupMemberOut[]>(`/groups/${groupId}/members`).catch(() => []),
      ]);
      setGroup(g);
      setCaps(c);
      setMembers(m);

      setSName(g.name);
      setSDescription(g.description);
      setSCategory(g.category);
      setSLocation(g.location);
      setSName(g.name);
      setSSlug(g.slug || "");
      setSDescription(g.description || "");
      setSCategory(g.category || "Tech");
      setSLocation(g.location || "");
      setSCountry(g.country || "India");
      setSLat(g.latitude ?? null);
      setSLng(g.longitude ?? null);
      setSWebsite(g.website || "");
      setSLogoUrl(g.logo_url || "");
      setSCoverUrl(g.cover_url || "");
      setSGuidelines(g.guidelines || "");
      setSTagsRaw((g.tags || []).join(", "));
      setSVisibility(g.visibility);
      setSApproval(g.approval_mode);

      const [evList, anList, diList, anData] = await Promise.all([
        v1Fetch<EventOut[]>(`/groups/${groupId}/events`).catch(() => []),
        v1Fetch<GroupPost[]>(`/groups/${groupId}/announcements`).catch(() => []),
        v1Fetch<GroupPost[]>(`/groups/${groupId}/discussions`).catch(() => []),
        v1Fetch<GroupAnalytics>(`/groups/${groupId}/analytics`).catch(() => null),
      ]);
      setEvents(evList);
      setAnnouncements(anList);
      setDiscussions(diList);
      setAnalytics(anData);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load group workspace");
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleMemberAction = async (
    userId: string,
    action: "approve" | "reject" | "ban" | "remove"
  ) => {
    setErr(null);
    setNotice(null);
    try {
      await v1Fetch(`/groups/${groupId}/members/${userId}/${action}`, {
        method: "POST",
      });
      await loadAll();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : `Failed to ${action} member`);
    }
  };

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"LEADER" | "MANAGER" | "VOLUNTEER">("VOLUNTEER");
  const [inviting, setInviting] = useState(false);

  const handleInviteTeam = async (e: FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviting(true);
    setErr(null);
    setNotice(null);
    try {
      await v1Fetch(`/groups/${groupId}/members/invite`, {
        method: "POST",
        body: JSON.stringify({
          email: inviteEmail.trim(),
          role: inviteRole,
        }),
      });
      setInviteEmail("");
      setNotice(`Added team member as ${inviteRole}.`);
      await loadAll();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to invite member");
    } finally {
      setInviting(false);
    }
  };

  const handleRoleUpdate = async (
    userId: string,
    role: "LEADER" | "MANAGER" | "ORGANIZER" | "VOLUNTEER" | "MEMBER",
    eventPermissions?: string[]
  ) => {
    setErr(null);
    setNotice(null);
    try {
      await v1Fetch(`/groups/${groupId}/members/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({
          role,
          ...(eventPermissions !== undefined
            ? { event_permissions: eventPermissions }
            : {}),
        }),
      });
      setNotice("Group member role & inherited event permissions updated.");
      setEditingPermsUserId(null);
      await loadAll();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to update role");
    }
  };

  const handleTransferOwnership = async (newOwnerId: string) => {
    if (!window.confirm("Transfer group ownership? You will become an Organizer.")) {
      return;
    }
    setErr(null);
    try {
      await v1Fetch(`/groups/${groupId}/transfer-ownership`, {
        method: "POST",
        body: JSON.stringify({ new_owner_user_id: newOwnerId }),
      });
      setNotice("Ownership transferred.");
      await loadAll();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to transfer ownership");
    }
  };

  const handlePostAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) return;
    setErr(null);
    try {
      await v1Fetch(`/groups/${groupId}/announcements`, {
        method: "POST",
        body: JSON.stringify({ title: annTitle.trim(), body: annBody.trim() }),
      });
      setAnnTitle("");
      setAnnBody("");
      setNotice("Announcement published.");
      await loadAll();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to post announcement");
    }
  };

  const handlePostDiscussion = async (e: FormEvent) => {
    e.preventDefault();
    if (!discTitle.trim() || !discBody.trim()) return;
    setErr(null);
    try {
      await v1Fetch(`/groups/${groupId}/discussions`, {
        method: "POST",
        body: JSON.stringify({ title: discTitle.trim(), body: discBody.trim() }),
      });
      setDiscTitle("");
      setDiscBody("");
      setNotice("Discussion started.");
      await loadAll();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to start discussion");
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    setNotice(null);
    setSavingSettings(true);
    try {
      await v1Fetch(`/groups/${groupId}`, {
        method: "PATCH",
        body: JSON.stringify({
          ...(group?.network ? {} : { name: sName.trim() }),
          ...(group?.network && sSlug.trim() ? { slug: sSlug.trim() } : {}),
          description: sDescription.trim(),
          category: sCategory,
          location: sLocation.trim(),
          country: sCountry,
          latitude: sLat,
          longitude: sLng,
          website: sWebsite.trim() || null,
          logo_url: sLogoUrl.trim() || null,
          cover_url: sCoverUrl.trim() || null,
          guidelines: sGuidelines.trim(),
          tags: sTagsRaw
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          visibility: sVisibility,
          approval_mode: sApproval,
        }),
      });
      setNotice("Group settings saved.");
      await loadAll();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to save settings");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleDeleteGroup = async () => {
    if (!window.confirm("Delete this group? This cannot be undone.")) return;
    setErr(null);
    try {
      await v1Fetch(`/groups/${groupId}`, { method: "DELETE" });
      router.push("/dashboard/groups");
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to delete group");
    }
  };

  if (loading && !group) {
    return (
      <div className="px-4 py-10 sm:px-6 lg:px-10">
        <div className="h-24 animate-pulse rounded-xl bg-muted/50" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="px-4 py-10 sm:px-6 lg:px-10">
        <p className="text-sm text-red-400">{err || "Group not found."}</p>
        <Link href="/dashboard/groups" className="mt-3 inline-block text-xs underline">
          Back to Groups
        </Link>
      </div>
    );
  }

  const isOwner = caps?.my_role === "OWNER";
  const isLeaderOrOwner = caps?.my_role === "OWNER" || caps?.my_role === "LEADER";
  const isManager =
    caps?.my_role === "OWNER" ||
    caps?.my_role === "LEADER" ||
    caps?.my_role === "MANAGER" ||
    caps?.my_role === "ORGANIZER";
  const organizerCount = members.filter(
    (m) =>
      m.status === "ACTIVE" &&
      (m.role === "LEADER" || m.role === "MANAGER" || m.role === "ORGANIZER")
  ).length;
  const volunteerCount = members.filter(
    (m) => m.status === "ACTIVE" && m.role === "VOLUNTEER"
  ).length;

  return (
    <div className="space-y-6 pb-8">
      <BentoCard className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-end">
        <div>
          <Link
            href="/dashboard/groups"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] hover:text-[#18181B]"
          >
            <ArrowLeft size={14} />
            <span>All Groups</span>
          </Link>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#18181B]">
            {group.name}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusPill tone="lavender">{group.category}</StatusPill>
            <StatusPill tone="neutral">{group.location}</StatusPill>
            <StatusPill tone="lime">
              {caps?.my_role || group.my_role}
            </StatusPill>
            <StatusPill tone="charcoal">
              Plan: {caps?.owner_plan_code || "FREE"}
            </StatusPill>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/groups/${group.slug}`}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#18181B] hover:border-[#18181B]/30"
          >
            <ArrowUpRight size={14} />
            <span>Public Page</span>
          </Link>
          {isManager && (
            <Link
              href={`/dashboard/events/new?group_id=${group.id}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#D4F65B] px-5 text-xs font-bold text-[#18181B] hover:opacity-90"
            >
              <Plus size={14} weight="bold" />
              <span>Create Group Event</span>
            </Link>
          )}
        </div>
      </BentoCard>

      {/* Subscription Capability Banner */}
      {caps && caps.owner_plan_code === "FREE" && (
        <DarkAnchorCard className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
          <p className="text-xs text-zinc-300 tabular-nums">
            <strong className="text-[#D4F65B]">Free Plan Group Limits:</strong>{" "}
            {organizerCount}/{caps.max_organizers ?? 1} extra organizer ·{" "}
            {volunteerCount}/{caps.max_volunteers ?? 4} volunteers (inherited by all group events). Upgrade to Organizer Plus or Network for unlimited team members &amp; custom branding.
          </p>
          <Link
            href="/dashboard/billing"
            className="inline-flex h-9 shrink-0 items-center rounded-full bg-[#D4F65B] px-4 text-xs font-bold text-[#18181B]"
          >
            Manage Plan →
          </Link>
        </DarkAnchorCard>
      )}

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

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["overview", "Overview & Analytics", ChartBar],
            ["members", `Members & Team (${members.length})`, UsersThree],
            ["events", `Events (${events.length})`, CalendarBlank],
            ["comms", "Announcements & Discussions", Megaphone],
            ...(isManager ? [["settings", "Settings & Branding", Gear]] : []),
          ] as [TabKey, string, typeof UsersThree][]
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
              tab === key
                ? "bg-[#18181B] text-white"
                : "border border-[#E5E7EB] bg-white text-[#6B7280] hover:text-[#18181B]"
            }`}
          >
            <Icon size={14} weight={tab === key ? "duotone" : "regular"} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {[
                ["Active Members", analytics?.active_members ?? group.members_count],
                ["Pending Requests", analytics?.pending_members ?? 0],
                ["Events", analytics?.total_events ?? events.length],
                ["Registrations", analytics?.total_registrations ?? 0],
                ["Announcements", analytics?.announcements_count ?? announcements.length],
                ["Discussions", analytics?.discussions_count ?? discussions.length],
              ].map(([label, val]) => (
                <div
                  key={String(label)}
                  className="rounded-xl border border-border bg-surface p-4"
                >
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {label}
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-foreground">
                    {val}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-border bg-surface p-5">
              <h2 className="font-display text-base font-bold text-foreground">
                Subscription Entitlements ({caps?.owner_plan_code || "FREE"})
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {[
                  ["Unlimited Organizers & Volunteers", caps?.entitlements.advanced_team_permissions],
                  ["Custom Group Branding", caps?.entitlements.custom_branding],
                  ["Advanced Analytics", caps?.entitlements.advanced_analytics],
                  ["Data Exports", caps?.entitlements.data_export],
                  ["Scheduled Announcements", caps?.entitlements.scheduled_announcements],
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

        {tab === "members" && (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Free tier: {organizerCount}/{caps?.max_organizers ?? "∞"} extra leader/manager ·{" "}
              {volunteerCount}/{caps?.max_volunteers ?? "∞"} volunteers. Group leaders, managers &amp; volunteers automatically inherit permissions for all events under this group.
            </p>
            {isLeaderOrOwner && (
              <form
                onSubmit={handleInviteTeam}
                className="flex flex-col gap-2 rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:flex-row sm:items-center"
              >
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="Add leader, manager, or volunteer by email..."
                  className="h-10 flex-1 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-4 text-xs text-[#18181B] outline-none focus:border-[#18181B]"
                />
                <select
                  value={inviteRole}
                  onChange={(e) =>
                    setInviteRole(e.target.value as "LEADER" | "MANAGER" | "VOLUNTEER")
                  }
                  className="h-10 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-4 text-xs font-semibold text-[#18181B] outline-none"
                >
                  <option value="LEADER">Leader (Full Group &amp; Event Access)</option>
                  <option value="MANAGER">Manager (Group Events &amp; Ops)</option>
                  <option value="VOLUNTEER">Volunteer (Attendance &amp; QR)</option>
                </select>
                <button
                  type="submit"
                  disabled={inviting}
                  className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-[#D4F65A] px-5 text-xs font-bold text-[#18181B] disabled:opacity-50"
                >
                  {inviting ? "Adding..." : "Add to Team"}
                </button>
              </form>
            )}
            <div className="divide-y divide-border rounded-xl border border-border bg-surface px-4">
              {members.map((m) => (
                <div key={m.id} className="py-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground">
                          {m.full_name || m.username || m.email || m.user_id}
                        </span>
                        <span className="font-mono text-[10px] uppercase text-[#9878FF]">
                          {m.role}
                        </span>
                        <span className="font-mono text-[10px] uppercase text-muted-foreground">
                          {m.status}
                        </span>
                      </div>
                      {m.email && (
                        <p className="font-mono text-xs text-muted-foreground">{m.email}</p>
                      )}
                    </div>

                    {m.role !== "OWNER" && isManager && (
                      <div className="flex flex-wrap items-center gap-2">
                        {m.status === "PENDING" && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleMemberAction(m.user_id, "approve")}
                              className="inline-flex items-center gap-1 border border-[#7C3AED]/40 px-2.5 py-1 font-mono text-[11px] text-[#7C3AED] dark:text-[#9878FF]"
                            >
                              <Check className="h-3 w-3" />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMemberAction(m.user_id, "reject")}
                              className="inline-flex items-center gap-1 border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground"
                            >
                              <X className="h-3 w-3" />
                              Reject
                            </button>
                          </>
                        )}

                        {m.status === "ACTIVE" && isLeaderOrOwner && (
                          <>
                            {m.role !== "LEADER" && (
                              <button
                                type="button"
                                onClick={() => handleRoleUpdate(m.user_id, "LEADER")}
                                className="inline-flex items-center gap-1 border border-border px-2.5 py-1 font-mono text-[11px] hover:border-[#D4F65A]"
                              >
                                <Shield className="h-3 w-3 text-[#18181B]" />
                                Make Leader
                              </button>
                            )}
                            {m.role !== "MANAGER" && m.role !== "ORGANIZER" && (
                              <button
                                type="button"
                                onClick={() => handleRoleUpdate(m.user_id, "MANAGER")}
                                className="inline-flex items-center gap-1 border border-border px-2.5 py-1 font-mono text-[11px] hover:border-[#9878FF]"
                              >
                                <Shield className="h-3 w-3 text-[#9878FF]" />
                                Make Manager
                              </button>
                            )}
                            {m.role !== "VOLUNTEER" && (
                              <button
                                type="button"
                                onClick={() => handleRoleUpdate(m.user_id, "VOLUNTEER")}
                                className="border border-border px-2.5 py-1 font-mono text-[11px] hover:border-[#2EC4B6]"
                              >
                                Make Volunteer
                              </button>
                            )}
                            {m.role !== "MEMBER" && (
                              <button
                                type="button"
                                onClick={() => handleRoleUpdate(m.user_id, "MEMBER")}
                                className="border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground"
                              >
                                Demote to Attendee
                              </button>
                            )}
                            {(m.role === "MANAGER" || m.role === "ORGANIZER" || m.role === "VOLUNTEER") && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (editingPermsUserId === m.user_id) {
                                    setEditingPermsUserId(null);
                                  } else {
                                    setEditingPermsUserId(m.user_id);
                                    setEditingPermsList(
                                      m.event_permissions && m.event_permissions.length > 0
                                        ? m.event_permissions
                                        : m.role === "VOLUNTEER"
                                          ? GROUP_VOLUNTEER_PERMS
                                          : GROUP_ORGANIZER_PERMS
                                    );
                                  }
                                }}
                                className="border border-border px-2.5 py-1 font-mono text-[11px] hover:border-[#7C3AED]"
                              >
                                Event Perms
                              </button>
                            )}
                            {isOwner && (
                              <button
                                type="button"
                                onClick={() => handleTransferOwnership(m.user_id)}
                                className="border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground"
                              >
                                Transfer Owner
                              </button>
                            )}
                          </>
                        )}

                        {m.status === "ACTIVE" && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleMemberAction(m.user_id, "remove")}
                              className="inline-flex items-center gap-1 border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground"
                            >
                              <UserMinus className="h-3 w-3" />
                              Remove
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMemberAction(m.user_id, "ban")}
                              className="inline-flex items-center gap-1 border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground hover:text-red-400"
                            >
                              <BanIcon />
                              Ban
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {editingPermsUserId === m.user_id &&
                    (m.role === "ORGANIZER" || m.role === "VOLUNTEER") && (
                      <div className="mt-3 border-t border-border/60 pt-3">
                        <p className="font-mono text-[11px] uppercase text-muted-foreground">
                          Inherited Event Permissions ({m.role})
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {(m.role === "ORGANIZER"
                            ? GROUP_ORGANIZER_PERMS
                            : GROUP_VOLUNTEER_PERMS
                          ).map((perm) => (
                            <label
                              key={perm}
                              className="inline-flex cursor-pointer items-center gap-1.5 border border-border bg-background px-2.5 py-1 text-xs"
                            >
                              <input
                                type="checkbox"
                                checked={editingPermsList.includes(perm)}
                                onChange={() =>
                                  setEditingPermsList((prev) =>
                                    prev.includes(perm)
                                      ? prev.filter((x) => x !== perm)
                                      : [...prev, perm]
                                  )
                                }
                                className="accent-[#7C3AED]"
                              />
                              <span>{perm.replaceAll("_", " ")}</span>
                            </label>
                          ))}
                        </div>
                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleRoleUpdate(
                                m.user_id,
                                m.role as "ORGANIZER" | "VOLUNTEER",
                                editingPermsList
                              )
                            }
                            className="bg-[#7C3AED] px-3 py-1 font-mono text-[11px] font-semibold text-white"
                          >
                            Save Permissions
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPermsUserId(null)}
                            className="border border-border px-3 py-1 font-mono text-[11px] text-muted-foreground"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "events" && (
          <div className="space-y-4">
            {events.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No events in this group yet.
              </p>
            ) : (
              <div className="divide-y divide-border rounded-xl border border-border bg-surface px-4">
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-semibold text-foreground">{ev.title}</p>
                      <p className="font-mono text-xs text-muted-foreground">
                        {ev.status} · {ev.format} · {ev.registered_count} registered
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/events/${ev.id}`}
                        className="rounded-lg border border-border px-3 py-1.5 font-mono text-xs hover:border-[#7C3AED]"
                      >
                        Manage Event
                      </Link>
                      <Link
                        href={`/events/${ev.slug}`}
                        className="rounded-lg border border-border px-3 py-1.5 font-mono text-xs text-muted-foreground"
                      >
                        Public
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "comms" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="space-y-4 rounded-xl border border-border bg-surface p-5">
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold">
                <Megaphone className="h-4 w-4 text-[#FF6B5B]" />
                <span>Announcements ({announcements.length})</span>
              </h2>
              {isManager && (
                <form onSubmit={handlePostAnnouncement} className="space-y-3">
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
                    rows={3}
                    value={annBody}
                    onChange={(e) => setAnnBody(e.target.value)}
                    placeholder="Message all members..."
                    className="w-full rounded-lg border border-border bg-background p-3 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Publish Announcement
                  </button>
                </form>
              )}
              <div className="divide-y divide-border">
                {announcements.map((a) => (
                  <div key={a.id} className="py-3">
                    <p className="text-sm font-semibold text-foreground">{a.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{a.body}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 rounded-xl border border-border bg-surface p-5">
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold">
                <ChatText size={16} className="text-[#18181B]" />
                <span>Discussions ({discussions.length})</span>
              </h2>
              <form onSubmit={handlePostDiscussion} className="space-y-3">
                <input
                  type="text"
                  required
                  value={discTitle}
                  onChange={(e) => setDiscTitle(e.target.value)}
                  placeholder="Discussion topic..."
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  value={discBody}
                  onChange={(e) => setDiscBody(e.target.value)}
                  placeholder="Start a conversation..."
                  className="w-full rounded-lg border border-border bg-background p-3 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-lg border border-border px-4 py-2 text-xs font-semibold text-foreground hover:border-[#7C3AED]"
                >
                  Post Discussion
                </button>
              </form>
              <div className="divide-y divide-border">
                {discussions.map((d) => (
                  <div key={d.id} className="py-3">
                    <p className="text-sm font-semibold text-foreground">{d.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{d.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "settings" && isManager && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-3xl space-y-5 rounded-xl border border-border bg-surface p-6"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] uppercase text-muted-foreground">
                  Group Name {group.network ? "(Managed by Network)" : ""}
                </label>
                <input
                  type="text"
                  required
                  disabled={Boolean(group.network)}
                  value={sName}
                  onChange={(e) => setSName(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm disabled:opacity-60"
                />
                {group.network && (
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Name is locked while under {group.network.name}.
                  </p>
                )}
              </div>
              {group.network && (
                <div>
                  <label className="block font-mono text-[11px] uppercase text-muted-foreground">
                    Custom URL Slug (Network Plan)
                  </label>
                  <input
                    type="text"
                    value={sSlug}
                    onChange={(e) => setSSlug(e.target.value)}
                    placeholder="custom-group-url"
                    className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm"
                  />
                </div>
              )}
              <div>
                <label className="block font-mono text-[11px] uppercase text-muted-foreground">
                  Category
                </label>
                <select
                  value={sCategory}
                  onChange={(e) => setSCategory(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase text-muted-foreground">
                  Location
                </label>
                <input
                  type="text"
                  required
                  value={sLocation}
                  onChange={(e) => setSLocation(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase text-muted-foreground">
                  Country
                </label>
                <select
                  value={sCountry}
                  onChange={(e) => setSCountry(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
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
                <WorldMapPins
                  mode="picker"
                  title="Group Map Pin"
                  pickedLat={sLat}
                  pickedLng={sLng}
                  onPick={(lat, lng) => {
                    setSLat(lat);
                    setSLng(lng);
                  }}
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase text-muted-foreground">
                  Website
                </label>
                <input
                  type="url"
                  value={sWebsite}
                  onChange={(e) => setSWebsite(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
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
                  Cover Banner URL{" "}
                  {!caps?.entitlements.custom_branding && "(Organizer Plus+)"}
                </label>
                <input
                  type="url"
                  value={sCoverUrl}
                  onChange={(e) => setSCoverUrl(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase text-muted-foreground">
                  Visibility
                </label>
                <select
                  value={sVisibility}
                  onChange={(e) =>
                    setSVisibility(e.target.value as "PUBLIC" | "PRIVATE")
                  }
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                >
                  <option value="PUBLIC">Public</option>
                  <option value="PRIVATE">Private</option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase text-muted-foreground">
                  Membership Approval
                </label>
                <select
                  value={sApproval}
                  onChange={(e) =>
                    setSApproval(e.target.value as "AUTO" | "MANUAL")
                  }
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                >
                  <option value="AUTO">Automatic</option>
                  <option value="MANUAL">Organizer Approval</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase text-muted-foreground">
                Description
              </label>
              <textarea
                rows={4}
                required
                value={sDescription}
                onChange={(e) => setSDescription(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-border bg-background p-3 text-sm"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase text-muted-foreground">
                Guidelines &amp; Tags (comma-separated)
              </label>
              <input
                type="text"
                value={sTagsRaw}
                onChange={(e) => setSTagsRaw(e.target.value)}
                placeholder="tags: python, meetups, design"
                className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
              />
              <textarea
                rows={2}
                value={sGuidelines}
                onChange={(e) => setSGuidelines(e.target.value)}
                placeholder="Community guidelines..."
                className="mt-2 w-full rounded-lg border border-border bg-background p-3 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                disabled={savingSettings}
                className="rounded-lg bg-[#7C3AED] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-50"
              >
                {savingSettings ? "Saving..." : "Save Group Settings"}
              </button>
              {isOwner && (
                <button
                  type="button"
                  onClick={handleDeleteGroup}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/40 px-4 py-2 text-xs font-semibold text-red-400 hover:bg-red-400/10"
                >
                  <Trash size={14} />
                  <span>Delete Group</span>
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function BanIcon() {
  return <span className="inline-block h-2.5 w-2.5 rounded-full border border-current" />;
}

export default function GroupWorkspacePage() {
  return (
    <Suspense fallback={<div className="px-6 py-10" />}>
      <GroupWorkspaceContent />
    </Suspense>
  );
}
