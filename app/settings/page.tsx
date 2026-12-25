"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  browserSupportsWebAuthn,
  startRegistration,
} from "@simplewebauthn/browser";
import { ArrowUpRight, CheckCircle2, KeyRound, Pencil, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/components/Providers";
import { v1Fetch, type UserProfile } from "@/lib/api";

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
      <div className="min-h-[calc(100svh-5rem)] bg-background px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl h-40 animate-pulse bg-muted/60" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF]">
              Account Settings
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
              Profile &amp; Privacy
            </h1>
          </div>

          {profile.username && (
            <Link
              href={`/u/${profile.username}`}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#7C3AED] dark:text-[#9878FF] hover:underline"
            >
              <span>View Public Profile</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        <div className="mt-5 flex items-center gap-2 font-mono text-xs">
          <CheckCircle2
            className={`h-4 w-4 ${
              profile.is_verified ? "text-[#7C3AED] dark:text-[#9878FF]" : "text-muted-foreground"
            }`}
          />
          <span className="text-muted-foreground">
            {profile.email} ·{" "}
            {profile.is_verified ? "Email Verified" : "Pending Email Verification"}
          </span>
        </div>

        {msg && (
          <div className="mt-5 border-l-2 border-[#7C3AED] pl-3 text-sm text-foreground">
            {msg}
          </div>
        )}
        {err && (
          <div className="mt-5 border-l-2 border-red-400 pl-3 text-sm text-red-300">
            {err}
          </div>
        )}

        <form onSubmit={handleSave} className="mt-8 space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-2 w-full border-b border-border bg-transparent pb-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-2 w-full border-b border-border bg-transparent pb-2 font-mono text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Bengaluru, IN"
                className="mt-2 w-full border-b border-border bg-transparent pb-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Website
              </label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://..."
                className="mt-2 w-full border-b border-border bg-transparent pb-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                LinkedIn URL
              </label>
              <input
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                className="mt-2 w-full border-b border-border bg-transparent pb-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                GitHub URL
              </label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                className="mt-2 w-full border-b border-border bg-transparent pb-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="mt-2 w-full border-b border-border bg-transparent pb-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div className="space-y-3 border-t border-border pt-6">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Public Profile Privacy
            </p>
            <label className="flex items-center gap-3 text-sm text-foreground">
              <input
                type="checkbox"
                checked={showEmail}
                onChange={(e) => setShowEmail(e.target.checked)}
              />
              <span>Show my email on my public profile</span>
            </label>
            <label className="flex items-center gap-3 text-sm text-foreground">
              <input
                type="checkbox"
                checked={showGroups}
                onChange={(e) => setShowGroups(e.target.checked)}
              />
              <span>Show my joined groups publicly</span>
            </label>
            <label className="flex items-center gap-3 text-sm text-foreground">
              <input
                type="checkbox"
                checked={showEvents}
                onChange={(e) => setShowEvents(e.target.checked)}
              />
              <span>Show my attended events publicly</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-[#7C3AED] px-7 text-sm font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>

        {/* Security & Passkeys */}
        <section className="mt-14 border-t border-border pt-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF]">
                <KeyRound className="h-3.5 w-3.5" />
                <span>Security</span>
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-foreground">
                Passkeys
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Sign in passwordlessly with Face ID, Touch ID, Windows Hello, or a hardware security key.
              </p>
            </div>
          </div>

          {passkeySupported ? (
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="text"
                value={passkeyName}
                onChange={(e) => setPasskeyName(e.target.value)}
                placeholder="Device label (e.g. MacBook Touch ID)"
                className="h-11 flex-1 rounded-xl border border-border bg-surface px-3.5 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
              />
              <button
                type="button"
                disabled={passkeyBusy}
                onClick={handleAddPasskey}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 text-xs font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                <span>{passkeyBusy ? "Waiting for device..." : "Add Passkey"}</span>
              </button>
            </div>
          ) : (
            <p className="mt-4 text-xs text-muted-foreground">
              Passkeys are not supported in this browser or context.
            </p>
          )}

          <div className="mt-6 divide-y divide-border border-y border-border">
            {passkeys.length === 0 ? (
              <p className="py-6 text-sm text-muted-foreground">
                No passkeys registered yet.
              </p>
            ) : (
              passkeys.map((pk) => {
                const isLastWithoutPassword = passkeys.length <= 1 && !hasPassword;
                return (
                  <div
                    key={pk.id}
                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      {editingPasskeyId === pk.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            className="h-8 rounded-lg border border-border bg-surface px-2.5 text-sm text-foreground"
                          />
                          <button
                            type="button"
                            onClick={() => handleRenamePasskey(pk.id)}
                            className="text-xs font-semibold text-[#7C3AED]"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPasskeyId(null)}
                            className="text-xs text-muted-foreground"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <p className="text-sm font-semibold text-foreground">
                          {pk.name}
                        </p>
                      )}
                      <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                        Added {new Date(pk.created_at).toLocaleDateString()}
                        {pk.last_used_at
                          ? ` · Last used ${new Date(pk.last_used_at).toLocaleDateString()}`
                          : " · Never used"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPasskeyId(pk.id);
                          setRenameValue(pk.name);
                        }}
                        title="Rename passkey"
                        className="rounded-lg border border-border p-2 text-muted-foreground hover:text-foreground"
                      >
                        <Pencil className="h-3.5 w-3.5" />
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
                        className="rounded-lg border border-border p-2 text-muted-foreground hover:border-[#FF6B5B] hover:text-[#FF6B5B] disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
