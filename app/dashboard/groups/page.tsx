"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ExternalLink, Plus, Trash2, UserPlus } from "lucide-react";
import SupabaseImageInput from "@/components/dashboard/SupabaseImageInput";
import { apiFetch, type GroupItem } from "@/lib/api";

const CATEGORIES = ["Tech", "Design", "Hackathon", "Workshop", "Community", "Music", "Business"];

export default function DashboardGroupsPage() {
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("Tech");
  const [description, setDescription] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const [leaderEmails, setLeaderEmails] = useState<Record<string, string>>({});

  const loadGroups = async () => {
    setLoading(true);
    try {
      const data = await apiFetch<GroupItem[]>("/dashboard/groups");
      setGroups(data);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load groups");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGroups();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setErr(null);
    try {
      await apiFetch("/groups", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          city: city.trim(),
          category,
          description: description.trim(),
          thumbnail_url: thumbnailUrl.trim() || null,
          logo_url: logoUrl.trim() || null,
        }),
      });
      setName("");
      setCity("");
      setDescription("");
      setThumbnailUrl("");
      setLogoUrl("");
      setShowForm(false);
      await loadGroups();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to create group");
    } finally {
      setSaving(false);
    }
  };

  const handleAssignLeader = async (groupId: string) => {
    const email = (leaderEmails[groupId] || "").trim();
    if (!email) return;
    setErr(null);
    try {
      await apiFetch(`/groups/${groupId}/leaders`, {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setLeaderEmails((prev) => ({ ...prev, [groupId]: "" }));
      await loadGroups();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to assign leader");
    }
  };

  const handleRemoveLeader = async (groupId: string, memberId: string) => {
    try {
      await apiFetch(`/groups/${groupId}/leaders/${memberId}`, {
        method: "DELETE",
      });
      await loadGroups();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to remove leader");
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    try {
      await apiFetch(`/groups/${groupId}`, { method: "DELETE" });
      await loadGroups();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to delete group");
    }
  };

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 border-b border-white/8 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C4F05A]">
            Community
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#F5F5F0]">
            Groups &amp; Leaders
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#C4F05A] px-5 text-sm font-semibold text-black hover:bg-[#A5D94B] hover:text-black"
        >
          <Plus className="h-4 w-4 text-black" />
          <span>{showForm ? "Cancel" : "Create Group"}</span>
        </button>
      </div>

      {err && (
        <div className="mt-4 border-l-2 border-red-400 pl-3 text-sm text-red-300">
          {err}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mt-6 space-y-5 border-b border-white/8 pb-8"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Group Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Bengaluru Rust & Systems"
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                City
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bengaluru"
                className="mt-2 w-full border-b border-white/16 bg-transparent pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-2 w-full border-b border-white/16 bg-[#09090B] pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <SupabaseImageInput
              label="Group Thumbnail (Supabase Bucket)"
              value={thumbnailUrl}
              onChange={setThumbnailUrl}
              folder="group-thumbnails"
            />
            <SupabaseImageInput
              label="Group Logo (Supabase Bucket)"
              value={logoUrl}
              onChange={setLogoUrl}
              folder="group-logos"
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
            {saving ? "Creating..." : "Create Group"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="py-10 font-mono text-xs text-[#92918F]">
          Loading groups...
        </div>
      ) : groups.length === 0 ? (
        <div className="border-b border-white/8 py-14">
          <p className="text-lg font-medium text-[#F5F5F0]">
            No groups managed yet.
          </p>
          <p className="mt-1 text-sm text-[#92918F]">
            Create a community group or manage chapters under a Super Group.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-white/8 border-b border-white/8">
          {groups.map((g) => (
            <div key={g.id} className="py-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="flex items-start gap-4">
                  {g.thumbnail_url || g.logo_url ? (
                    <img
                      src={g.thumbnail_url || g.logo_url || ""}
                      alt={g.name}
                      className="h-16 w-16 shrink-0 border border-white/10 object-cover"
                    />
                  ) : (
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center border border-white/10 bg-[#121116] font-mono text-lg font-semibold text-[#C4F05A]">
                      {g.name[0]?.toUpperCase()}
                    </span>
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
                      <span className="text-[#C4F05A]">{g.category}</span>
                      {g.super_group_name && (
                        <>
                          <span className="text-[#92918F]">·</span>
                          <span className="text-[#9878FF]">
                            {g.super_group_name}
                          </span>
                        </>
                      )}
                      <span className="text-[#92918F]">·</span>
                      <span className="text-[#92918F]">
                        {g.members_count} member(s)
                      </span>
                    </div>
                    <h2 className="mt-1 text-xl font-semibold text-[#F5F5F0]">
                      {g.name}
                    </h2>
                    {g.city && (
                      <p className="text-xs text-[#92918F]">{g.city}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <Link
                    href={`/groups/${g.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 font-mono text-xs text-[#C4F05A] hover:underline"
                  >
                    <span>Public Page</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDeleteGroup(g.id)}
                    aria-label="Delete group"
                    className="text-[#92918F] hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Leaders Assignment */}
              <div className="mt-6 border-t border-white/8 pt-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                  Leaders ({g.leaders.length})
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {g.leaders.map((l) => (
                    <span
                      key={l.id}
                      className="inline-flex items-center gap-2 border border-white/10 px-3 py-1 font-mono text-xs text-[#F5F5F0]"
                    >
                      <span>
                        {l.email} ({l.role})
                      </span>
                      {l.role !== "OWNER" && (
                        <button
                          type="button"
                          onClick={() => handleRemoveLeader(g.id, l.id)}
                          className="text-[#92918F] hover:text-red-400"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <input
                    type="email"
                    value={leaderEmails[g.id] || ""}
                    onChange={(e) =>
                      setLeaderEmails((prev) => ({
                        ...prev,
                        [g.id]: e.target.value,
                      }))
                    }
                    placeholder="leader@domain.com"
                    className="border-b border-white/16 bg-transparent pb-1.5 text-xs text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleAssignLeader(g.id)}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-[#C4F05A] hover:underline"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>Assign Leader</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
