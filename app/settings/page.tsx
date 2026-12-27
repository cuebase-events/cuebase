"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  browserSupportsWebAuthn,
  startRegistration,
} from "@simplewebauthn/browser";
import {
  ArrowUpRight,
  CheckCircle,
  Key,
  PencilSimple,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import { useAuth } from "@/components/Providers";
import { v1Fetch, type UserProfile } from "@/lib/api";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";

interface PasskeyItem {
  id: string;
  name: string;
  transports: string[];
  created_at: string;
  last_used_at?: string | null;
}

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading: authLoading, refreshUser } = useAuth();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [website, setWebsite] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [showEmail, setShowEmail] = useState(false);
  const [showGroups, setShowGroups] = useState(true);
  const [showEvents, setShowEvents] = useState(true);

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [passkeys, setPasskeys] = useState<PasskeyItem[]>([]);
  const [hasPassword, setHasPassword] = useState(true);
  const [passkeyName, setPasskeyName] = useState("My Passkey");
  const [passkeySupported, setPasskeySupported] = useState(false);
  const [passkeyBusy, setPasskeyBusy] = useState(false);
  const [editingPasskeyId, setEditingPasskeyId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const loadPasskeys = async () => {
    try {
      const res = await v1Fetch<{ passkeys: PasskeyItem[]; has_password: boolean }>(
        "/passkeys/me"
      );
      setPasskeys(res.passkeys);
      setHasPassword(res.has_password);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    setPasskeySupported(browserSupportsWebAuthn());
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?callbackUrl=/settings");
      return;
    }

    v1Fetch<UserProfile>("/users/me")
      .then((p) => {
        setProfile(p);
        setFullName(p.full_name);
        setUsername(p.username);
        setBio(p.bio || "");
        setLocation(p.location || "");
        setWebsite(p.website || "");
        setLinkedinUrl(p.linkedin_url || "");
        setGithubUrl(p.github_url || "");
        setShowEmail(p.privacy.show_email);
        setShowGroups(p.privacy.show_groups);
        setShowEvents(p.privacy.show_events);
      })
      .catch((e: unknown) => {
        setErr(e instanceof Error ? e.message : "Failed to load profile");
      });
    loadPasskeys();
  }, [user, authLoading, router]);

  const handleAddPasskey = async () => {
    setErr(null);
    setMsg(null);
    setPasskeyBusy(true);
    try {
      const optsRes = await v1Fetch<{
        options: Parameters<typeof startRegistration>[0]["optionsJSON"];
        challenge_id: string;
      }>("/passkeys/register/options", { method: "POST" });

      const credential = await startRegistration({ optionsJSON: optsRes.options });

      await v1Fetch("/passkeys/register/verify", {
        method: "POST",
        body: JSON.stringify({
          challenge_id: optsRes.challenge_id,
          name: passkeyName.trim() || "My Passkey",
          credential,
        }),
      });
      setPasskeyName("My Passkey");
      setMsg("Passkey registered.");
      await loadPasskeys();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to register passkey");
    } finally {
      setPasskeyBusy(false);
    }
  };

  const handleRenamePasskey = async (id: string) => {
    if (!renameValue.trim()) return;
    setErr(null);
    try {
      await v1Fetch(`/passkeys/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ name: renameValue.trim() }),
      });
      setEditingPasskeyId(null);
      await loadPasskeys();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to rename passkey");
    }
  };

  const handleDeletePasskey = async (id: string) => {
    if (!window.confirm("Remove this passkey?")) return;
    setErr(null);
    try {
      await v1Fetch(`/passkeys/${id}`, { method: "DELETE" });
      setMsg("Passkey removed.");
      await loadPasskeys();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to remove passkey");
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      const updated = await v1Fetch<UserProfile>("/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          full_name: fullName.trim(),
          username: username.trim().toLowerCase(),
          bio: bio.trim(),
          location: location.trim(),
          website: website.trim() || null,
          linkedin_url: linkedinUrl.trim() || null,
          github_url: githubUrl.trim() || null,
          privacy: {
            show_email: showEmail,
            show_groups: showGroups,
            show_events: showEvents,
          },
        }),
      });
      setProfile(updated);
      setMsg("Profile updated.");
      await refreshUser();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !profile) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-12 sm:px-6">
        <div className="mx-auto h-56 max-w-5xl animate-pulse rounded-3xl bg-white" />
      </div>
    );
  }

  const inputClass =
    "mt-1.5 h-11 w-full rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] px-4 text-sm text-[#18181B] placeholder:text-[#6B7280] focus:border-[#18181B] focus:bg-white focus:outline-none";

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-5xl space-y-6">
        <BentoCard className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill tone="lavender">Account Settings</StatusPill>
              <StatusPill tone={profile.is_verified ? "lime" : "neutral"}>
                <CheckCircle size={13} weight="fill" />
                <span>
                  {profile.is_verified ? "Verified" : "Pending Verification"}
                </span>
              </StatusPill>
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#18181B]">
              Edit Profile &amp; Security
            </h1>
            <p className="mt-1 font-mono text-xs text-[#6B7280]">
              {profile.email}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/tickets"
              className="inline-flex h-10 items-center rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#18181B]"
            >
              Profile &amp; Tickets
            </Link>
            {profile.username && (
              <Link
                href={`/u/${profile.username}`}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#18181B] px-4 text-xs font-semibold text-white"
              >
                <span>Public Profile</span>
                <ArrowUpRight size={14} />
              </Link>
            )}
          </div>
        </BentoCard>

        {msg && (
          <div className="rounded-2xl border border-[#D4F65B] bg-[#D4F65B]/25 px-4 py-3 text-xs font-semibold text-[#18181B]">
            {msg}
          </div>
        )}
        {err && (
          <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {err}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Edit Profile Form */}
          <BentoCard className="p-6 sm:p-8 lg:col-span-7">
            <form onSubmit={handleSave} className="space-y-5">
              <h2 className="text-base font-bold text-[#18181B]">
                Profile Details
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#18181B]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18181B]">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={`${inputClass} font-mono`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18181B]">
                    Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Bengaluru, IN"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18181B]">
                    Website
                  </label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://..."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18181B]">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18181B]">
                    GitHub URL
                  </label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Bio
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-4 text-sm text-[#18181B] focus:border-[#18181B] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-2.5 border-t border-[#E5E7EB] pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                  Public Profile Privacy
                </p>
                <label className="flex items-center gap-3 text-sm text-[#18181B]">
                  <input
                    type="checkbox"
                    checked={showEmail}
                    onChange={(e) => setShowEmail(e.target.checked)}
                    className="h-4 w-4 accent-[#18181B]"
                  />
                  <span>Show my email on my public profile</span>
                </label>
                <label className="flex items-center gap-3 text-sm text-[#18181B]">
                  <input
                    type="checkbox"
                    checked={showGroups}
                    onChange={(e) => setShowGroups(e.target.checked)}
                    className="h-4 w-4 accent-[#18181B]"
                  />
                  <span>Show my joined groups publicly</span>
                </label>
                <label className="flex items-center gap-3 text-sm text-[#18181B]">
                  <input
                    type="checkbox"
                    checked={showEvents}
                    onChange={(e) => setShowEvents(e.target.checked)}
                    className="h-4 w-4 accent-[#18181B]"
                  />
                  <span>Show my attended events publicly</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-11 items-center justify-center rounded-full bg-[#D4F65B] px-7 text-xs font-bold text-[#18181B] hover:opacity-90 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </form>
          </BentoCard>

          {/* Security & Passkeys (Dark Anchor Card) */}
          <DarkAnchorCard className="p-6 sm:p-7 lg:col-span-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D4F65B]">
              <Key size={15} weight="duotone" />
              <span>Security</span>
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
              Passkeys
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              Sign in passwordlessly with Face ID, Touch ID, Windows Hello, or a hardware security key.
            </p>

            {passkeySupported ? (
              <div className="mt-5 space-y-3">
                <input
                  type="text"
                  value={passkeyName}
                  onChange={(e) => setPasskeyName(e.target.value)}
                  placeholder="Device label (e.g. MacBook Touch ID)"
                  className="h-10 w-full rounded-full border border-white/15 bg-white/5 px-4 text-xs text-white placeholder:text-zinc-500 focus:border-[#D4F65B] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={passkeyBusy}
                  onClick={handleAddPasskey}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#D4F65B] px-5 text-xs font-bold text-[#18181B] hover:opacity-90 disabled:opacity-50"
                >
                  <Plus size={14} weight="bold" />
                  <span>{passkeyBusy ? "Waiting for device..." : "Add Passkey"}</span>
                </button>
              </div>
            ) : (
              <p className="mt-4 text-xs text-zinc-400">
                Passkeys are not supported in this browser or context.
              </p>
            )}

            <div className="mt-6 divide-y divide-white/10 border-t border-white/10">
              {passkeys.length === 0 ? (
                <p className="py-5 text-xs text-zinc-400">
                  No passkeys registered yet.
                </p>
              ) : (
                passkeys.map((pk) => {
                  const isLastWithoutPassword = passkeys.length <= 1 && !hasPassword;
                  return (
                    <div
                      key={pk.id}
                      className="flex items-center justify-between gap-3 py-4"
                    >
                      <div className="min-w-0">
                        {editingPasskeyId === pk.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={renameValue}
                              onChange={(e) => setRenameValue(e.target.value)}
                              className="h-8 rounded-lg border border-white/20 bg-white/10 px-2.5 text-xs text-white"
                            />
                            <button
                              type="button"
                              onClick={() => handleRenamePasskey(pk.id)}
                              className="text-xs font-semibold text-[#D4F65B]"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingPasskeyId(null)}
                              className="text-xs text-zinc-400"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <p className="truncate text-sm font-semibold text-white">
                            {pk.name}
                          </p>
                        )}
                        <p className="mt-0.5 font-mono text-[11px] text-zinc-400 tabular-nums">
                          Added {new Date(pk.created_at).toLocaleDateString("en-IN")}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPasskeyId(pk.id);
                            setRenameValue(pk.name);
                          }}
                          title="Rename passkey"
                          className="rounded-full border border-white/15 p-2 text-zinc-300 hover:text-white"
                        >
                          <PencilSimple size={13} />
                        </button>
                        <button
                          type="button"
                          disabled={isLastWithoutPassword}
                          onClick={() => handleDeletePasskey(pk.id)}
                          title={
                            isLastWithoutPassword
                              ? "Set a password before removing your only passkey"
                              : "Remove passkey"
                          }
                          className="rounded-full border border-white/15 p-2 text-zinc-300 hover:border-red-400 hover:text-red-400 disabled:opacity-40"
                        >
                          <Trash size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </DarkAnchorCard>
        </div>
      </div>
    </div>
  );
}
