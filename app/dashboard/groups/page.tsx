"use client";

import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Prohibit,
  Check,
  ArrowUpRight,
  Plus,
  Shield,
  Trash,
  UserMinus,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import {
  v1Fetch,
  type GroupMemberOut,
  type GroupOut,
} from "@/lib/api";
import { BentoCard, StatusPill } from "@/components/ui/BentoPrimitives";
import { WorldMapPins } from "@/components/WorldMapPins";

const CATEGORIES = [
  "Tech",
  "Design",
  "Hackathon",
  "Workshop",
  "Community",
  "Music",
  "Business",
];

const COUNTRIES = [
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

function DashboardGroupsContent() {
  const searchParams = useSearchParams();
  const initialManageId = searchParams.get("manage");

  const [groups, setGroups] = useState<GroupOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Create form
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [country, setCountry] = useState("India");
  const [latitude, setLatitude] = useState<number | null>(12.9716);
  const [longitude, setLongitude] = useState<number | null>(77.5946);
  const [category, setCategory] = useState("Tech");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<"PUBLIC" | "PRIVATE">("PUBLIC");
  const [approvalMode, setApprovalMode] = useState<"AUTO" | "MANUAL">("AUTO");
  const [guidelines, setGuidelines] = useState("");
  const [tagsRaw, setTagsRaw] = useState("");
  const [saving, setSaving] = useState(false);

  // Selected group management
  const [selectedId, setSelectedId] = useState<string | null>(initialManageId);
  const [members, setMembers] = useState<GroupMemberOut[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [editingPermsUserId, setEditingPermsUserId] = useState<string | null>(null);
  const [editingPermsList, setEditingPermsList] = useState<string[]>([]);

  const loadGroups = useCallback(async () => {
    setLoading(true);
    try {
      const data = await v1Fetch<GroupOut[]>("/groups/me");
      setGroups(data);
      if (initialManageId && data.some((g) => g.id === initialManageId)) {
        setSelectedId(initialManageId);
      }
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load your groups");
    } finally {
      setLoading(false);
    }
  }, [initialManageId]);

  const loadMembers = useCallback(async (groupId: string) => {
    setLoadingMembers(true);
    try {
      const list = await v1Fetch<GroupMemberOut[]>(`/groups/${groupId}/members`);
      setMembers(list);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load members");
    } finally {
      setLoadingMembers(false);
    }
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  useEffect(() => {
    if (selectedId) {
      loadMembers(selectedId);
    } else {
      setMembers([]);
    }
  }, [selectedId, loadMembers]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location.trim() || !description.trim()) return;
    setSaving(true);
    setErr(null);
    setNotice(null);
    try {
      const tags = tagsRaw
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const created = await v1Fetch<GroupOut>("/groups", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          location: location.trim(),
          country,
          latitude,
          longitude,
          category,
          description: description.trim(),
          visibility,
          approval_mode: approvalMode,
          guidelines: guidelines.trim(),
          tags,
        }),
      });
      setName("");
      setLocation("");
      setDescription("");
      setGuidelines("");
      setTagsRaw("");
      setShowCreate(false);
      setNotice(`Created group "${created.name}".`);
      await loadGroups();
      setSelectedId(created.id);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to create group");
    } finally {
      setSaving(false);
    }
  };

  const handleMemberAction = async (
    groupId: string,
    userId: string,
    action: "approve" | "reject" | "ban" | "remove" | "promote" | "demote"
  ) => {
    setErr(null);
    const base =
      action === "promote" || action === "demote" ? "organizers" : "members";
    try {
      await v1Fetch(`/groups/${groupId}/${base}/${userId}/${action}`, {
        method: "POST",
      });
      await loadMembers(groupId);
      await loadGroups();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : `Failed to ${action} member`);
    }
  };

  const handleRoleUpdate = async (
    groupId: string,
    userId: string,
    role: "ORGANIZER" | "VOLUNTEER" | "MEMBER",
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
      setNotice("Member role and event permissions updated.");
      setEditingPermsUserId(null);
      await loadMembers(groupId);
      await loadGroups();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to update role");
    }
  };

  const handleTransferOwnership = async (groupId: string, newOwnerId: string) => {
    if (
      !window.confirm(
        "Transfer ownership to this member? You will become an Organizer."
      )
    ) {
      return;
    }
    setErr(null);
    try {
      await v1Fetch(`/groups/${groupId}/transfer-ownership`, {
        method: "POST",
        body: JSON.stringify({ new_owner_user_id: newOwnerId }),
      });
      setNotice("Ownership transferred.");
      await loadGroups();
      await loadMembers(groupId);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to transfer ownership");
    }
  };

  const handleDeleteGroup = async (group: GroupOut) => {
    if (!window.confirm(`Delete "${group.name}" permanently?`)) return;
    setErr(null);
    try {
      await v1Fetch(`/groups/${group.id}`, { method: "DELETE" });
      if (selectedId === group.id) setSelectedId(null);
      setNotice(`Deleted "${group.name}".`);
      await loadGroups();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to delete group");
    }
  };

  const selectedGroup = groups.find((g) => g.id === selectedId) || null;
  const canManageSelected =
    selectedGroup &&
    (selectedGroup.my_role === "OWNER" ||
      selectedGroup.my_role === "ORGANIZER");

  const inputClass =
    "mt-1.5 h-11 w-full rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] px-4 text-sm text-[#18181B] placeholder:text-[#6B7280] focus:border-[#18181B] focus:bg-white focus:outline-none";

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <StatusPill tone="lavender">Communities</StatusPill>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#18181B]">
            My Groups
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Create communities, approve members, and manage organizers &amp; volunteers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#D4F65B] px-5 text-xs font-bold text-[#18181B] hover:opacity-90"
        >
          <Plus size={14} weight="bold" />
          <span>{showCreate ? "Close Form" : "New Group"}</span>
        </button>
      </div>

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

      {/* Create Form */}
      {showCreate && (
        <BentoCard className="p-6 sm:p-7">
          <form onSubmit={handleCreate} className="space-y-5">
            <h2 className="text-base font-bold tracking-tight text-[#18181B]">
              Create a Community Group
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Group Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Bengaluru Systems Meetup"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Location / City *
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Bengaluru or Online"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Country *
                </label>
                <select
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className={inputClass}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={inputClass}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#18181B]">
                    Visibility
                  </label>
                  <select
                    value={visibility}
                    onChange={(e) =>
                      setVisibility(e.target.value as "PUBLIC" | "PRIVATE")
                    }
                    className={inputClass}
                  >
                    <option value="PUBLIC">Public</option>
                    <option value="PRIVATE">Private</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#18181B]">
                    Approval
                  </label>
                  <select
                    value={approvalMode}
                    onChange={(e) =>
                      setApprovalMode(e.target.value as "AUTO" | "MANUAL")
                    }
                    className={inputClass}
                  >
                    <option value="AUTO">Automatic</option>
                    <option value="MANUAL">Manual</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#18181B]">
                Description *
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What brings this community together?"
                className="mt-1.5 w-full rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-4 text-sm text-[#18181B] placeholder:text-[#6B7280] focus:border-[#18181B] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={tagsRaw}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  placeholder="rust, backend, systems"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Group Guidelines (optional)
                </label>
                <input
                  type="text"
                  value={guidelines}
                  onChange={(e) => setGuidelines(e.target.value)}
                  placeholder="Be respectful, no spam..."
                  className={inputClass}
                />
              </div>
            </div>

            <WorldMapPins
              mode="picker"
              title="Pin Group on World Map"
              pickedLat={latitude}
              pickedLng={longitude}
              onPick={(lat, lng) => {
                setLatitude(lat);
                setLongitude(lng);
              }}
            />

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-10 items-center rounded-full bg-[#18181B] px-6 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                {saving ? "Creating..." : "Create Group"}
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 text-xs font-semibold text-[#6B7280] hover:text-[#18181B]"
              >
                Cancel
              </button>
            </div>
          </form>
        </BentoCard>
      )}

      {/* Groups List */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-3xl bg-white" />
          ))}
        </div>
      ) : groups.length === 0 ? (
        <BentoCard className="p-12 text-center">
          <p className="text-base font-semibold text-[#18181B]">
            You haven&apos;t joined or created any groups yet
          </p>
          <p className="mt-1 text-sm text-[#6B7280]">
            Start a new community or explore existing groups.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="inline-flex h-10 items-center rounded-full bg-[#D4F65B] px-5 text-xs font-bold text-[#18181B]"
            >
              Create Group
            </button>
            <Link
              href="/groups"
              className="inline-flex h-10 items-center rounded-full border border-[#E5E7EB] bg-white px-5 text-xs font-semibold text-[#18181B]"
            >
              Browse Groups
            </Link>
          </div>
        </BentoCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {groups.map((g) => {
            const isSelected = g.id === selectedId;
            const canManage =
              g.my_role === "OWNER" || g.my_role === "ORGANIZER";
            return (
              <BentoCard
                key={g.id}
                className="flex flex-col justify-between gap-4 p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusPill tone="lime">
                        {g.my_role || "MEMBER"}
                      </StatusPill>
                      <StatusPill tone="lavender">{g.category}</StatusPill>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B7280] tabular-nums">
                      <UsersThree size={14} />
                      {g.members_count}
                    </span>
                  </div>

                  <h3 className="mt-3 text-xl font-bold tracking-tight text-[#18181B]">
                    {g.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#6B7280]">{g.location}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-[#E5E7EB] pt-4">
                  <Link
                    href={`/groups/${g.slug}`}
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-[#E5E7EB] px-3 text-xs font-semibold text-[#18181B] hover:border-[#18181B]/40"
                  >
                    <ArrowUpRight size={13} />
                    <span>View</span>
                  </Link>

                  {canManage && (
                    <>
                      <Link
                        href={`/dashboard/groups/${g.id}`}
                        className="inline-flex h-8 items-center rounded-full bg-[#18181B] px-3.5 text-xs font-semibold text-white hover:opacity-90"
                      >
                        Manage Group
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedId(isSelected ? null : g.id)
                        }
                        className={`inline-flex h-8 items-center rounded-full border px-3 text-xs font-semibold transition-colors ${
                          isSelected
                            ? "border-[#18181B] bg-[#D4F65B] text-[#18181B]"
                            : "border-[#E5E7EB] text-[#6B7280] hover:text-[#18181B]"
                        }`}
                      >
                        {isSelected ? "Close Members" : "Quick Members"}
                      </button>
                    </>
                  )}

                  {g.my_role === "OWNER" && (
                    <button
                      type="button"
                      onClick={() => handleDeleteGroup(g)}
                      title="Delete group"
                      className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] text-[#6B7280] hover:border-red-300 hover:text-red-600"
                    >
                      <Trash size={14} />
                    </button>
                  )}
                </div>
              </BentoCard>
            );
          })}
        </div>
      )}

      {/* Selected Group Member Management */}
      {selectedGroup && canManageSelected && (
        <div className="mt-10 border-t border-border pt-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF]">
                Member Management
              </p>
              <h2 className="mt-1 text-xl font-semibold text-foreground">
                {selectedGroup.name}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Free tier: up to 1 additional organizer and 4 volunteers. Group organizers and volunteers automatically inherit permissions on all events in this group.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Close
            </button>
          </div>

          {loadingMembers ? (
            <div className="mt-6 h-24 animate-pulse bg-muted/50" />
          ) : (
            <div className="mt-6 divide-y divide-border border-y border-border">
              {members.map((m) => (
                <div key={m.id} className="py-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-medium text-foreground">
                        {m.full_name || m.username || m.email || m.user_id}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#9878FF]">
                        {m.role}
                      </span>
                      <span
                        className={`font-mono text-[10px] uppercase tracking-wider ${
                          m.status === "ACTIVE"
                            ? "text-[#7C3AED] dark:text-[#9878FF]"
                            : m.status === "PENDING"
                              ? "text-amber-300"
                              : "text-red-400"
                        }`}
                      >
                        {m.status}
                      </span>
                    </div>
                    {m.email && (
                      <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                        {m.email}
                      </p>
                    )}
                    {m.answers.length > 0 && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Answers: {m.answers.join(" | ")}
                      </p>
                    )}
                  </div>

                  {m.role !== "OWNER" && (
                    <div className="flex flex-wrap items-center gap-2">
                      {/* actions */}
                      {m.status === "PENDING" && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              handleMemberAction(
                                selectedGroup.id,
                                m.user_id,
                                "approve"
                              )
                            }
                            className="inline-flex items-center gap-1 border border-[#7C3AED]/40 px-2.5 py-1 font-mono text-[11px] text-[#7C3AED] dark:text-[#9878FF] hover:bg-[#7C3AED]/10"
                          >
                            <Check className="h-3 w-3" />
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleMemberAction(
                                selectedGroup.id,
                                m.user_id,
                                "reject"
                              )
                            }
                            className="inline-flex items-center gap-1 border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground hover:text-red-300"
                          >
                            <X className="h-3 w-3" />
                            Reject
                          </button>
                        </>
                      )}

                      {m.status === "ACTIVE" && selectedGroup.my_role === "OWNER" && (
                        <>
                          {m.role !== "ORGANIZER" && (
                            <button
                              type="button"
                              onClick={() =>
                                handleRoleUpdate(
                                  selectedGroup.id,
                                  m.user_id,
                                  "ORGANIZER"
                                )
                              }
                              className="inline-flex items-center gap-1 border border-border px-2.5 py-1 font-mono text-[11px] text-foreground hover:border-[#9878FF]"
                            >
                              <Shield className="h-3 w-3 text-[#9878FF]" />
                              Make Organizer
                            </button>
                          )}
                          {m.role !== "VOLUNTEER" && (
                            <button
                              type="button"
                              onClick={() =>
                                handleRoleUpdate(
                                  selectedGroup.id,
                                  m.user_id,
                                  "VOLUNTEER"
                                )
                              }
                              className="inline-flex items-center gap-1 border border-border px-2.5 py-1 font-mono text-[11px] text-foreground hover:border-[#2EC4B6]"
                            >
                              Make Volunteer
                            </button>
                          )}
                          {m.role !== "MEMBER" && (
                            <button
                              type="button"
                              onClick={() =>
                                handleRoleUpdate(
                                  selectedGroup.id,
                                  m.user_id,
                                  "MEMBER"
                                )
                              }
                              className="border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground hover:text-foreground"
                            >
                              Demote
                            </button>
                          )}
                          {(m.role === "ORGANIZER" || m.role === "VOLUNTEER") && (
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
                                      : m.role === "ORGANIZER"
                                        ? GROUP_ORGANIZER_PERMS
                                        : GROUP_VOLUNTEER_PERMS
                                  );
                                }
                              }}
                              className="border border-border px-2.5 py-1 font-mono text-[11px] text-foreground hover:border-[#7C3AED]"
                            >
                              Event Perms
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              handleTransferOwnership(
                                selectedGroup.id,
                                m.user_id
                              )
                            }
                            className="border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground hover:text-[#7C3AED] dark:text-[#9878FF]"
                          >
                            Transfer Owner
                          </button>
                        </>
                      )}

                      {m.status === "ACTIVE" && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              handleMemberAction(
                                selectedGroup.id,
                                m.user_id,
                                "remove"
                              )
                            }
                            title="Remove member"
                            className="inline-flex items-center gap-1 border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground hover:text-foreground"
                          >
                            <UserMinus className="h-3 w-3" />
                            Remove
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleMemberAction(
                                selectedGroup.id,
                                m.user_id,
                                "ban"
                              )
                            }
                            title="Ban member"
                            className="inline-flex items-center gap-1 border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground hover:text-red-400"
                          >
                            <Prohibit size={12} />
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
                      <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        Inherited Event Permissions ({m.role})
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(m.role === "ORGANIZER"
                          ? GROUP_ORGANIZER_PERMS
                          : GROUP_VOLUNTEER_PERMS
                        ).map((perm) => (
                          <label
                            key={perm}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-border bg-background px-2.5 py-1 text-xs text-foreground"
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
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleRoleUpdate(
                              selectedGroup.id,
                              m.user_id,
                              m.role as "ORGANIZER" | "VOLUNTEER",
                              editingPermsList
                            )
                          }
                          className="bg-[#7C3AED] px-3 py-1 font-mono text-[11px] font-semibold text-white hover:bg-[#6D28D9]"
                        >
                          Save Event Permissions
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPermsUserId(null)}
                          className="border border-border px-3 py-1 font-mono text-[11px] text-muted-foreground hover:text-foreground"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
              </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function DashboardGroupsPage() {
  return (
    <Suspense fallback={<div className="py-10 px-6" />}>
      <DashboardGroupsContent />
    </Suspense>
  );
}
