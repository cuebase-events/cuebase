"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  Lock,
  MapPin,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { useAuth } from "@/components/Providers";
import { ApiError, v1Fetch, type GroupOut } from "@/lib/api";

function GroupDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const router = useRouter();
  const { user } = useAuth();

  const [group, setGroup] = useState<GroupOut | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showJoinQuestions, setShowJoinQuestions] = useState(false);
  const [answers, setAnswers] = useState<string[]>([]);

  const loadGroup = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const data = await v1Fetch<GroupOut>(`/groups/${slug}`, {
        requireAuth: false,
      });
      setGroup(data);
      setAnswers(new Array(data.membership_questions.length).fill(""));
    } catch (e: unknown) {
      if (e instanceof ApiError && e.status === 403) {
        setError("This is a private group. Only members can view its details.");
      } else if (e instanceof ApiError && e.status === 404) {
        setError("Group not found.");
      } else {
        setError(e instanceof Error ? e.message : "Failed to load group.");
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadGroup();
  }, [loadGroup]);

  const handleJoin = async (submittedAnswers?: string[]) => {
    if (!group) return;
    if (!user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/groups/${group.slug}`)}`);
      return;
    }
    if (group.membership_questions.length > 0 && !submittedAnswers) {
      setShowJoinQuestions(true);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await v1Fetch(`/groups/${group.id}/join`, {
        method: "POST",
        body: JSON.stringify({ answers: submittedAnswers || [] }),
      });
      setShowJoinQuestions(false);
      await loadGroup();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Could not join group.");
    } finally {
      setBusy(false);
    }
  };

  const handleLeave = async () => {
    if (!group) return;
    setBusy(true);
    setError(null);
    try {
      await v1Fetch(`/groups/${group.id}/leave`, { method: "POST" });
      await loadGroup();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Could not leave group.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-background py-16">
        <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
          <div className="h-8 w-40 animate-pulse bg-muted" />
          <div className="h-48 w-full animate-pulse bg-muted/60" />
        </div>
      </div>
    );
  }

  if (error && !group) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-background py-20">
        <div className="mx-auto max-w-xl px-4 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Cuebase Groups
          </p>
          <h1 className="mt-3 text-2xl font-semibold text-foreground">{error}</h1>
          <Link
            href="/groups"
            className="mt-6 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#7C3AED] dark:text-[#9878FF] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Groups</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!group) return null;

  const isOrganizer =
    group.my_role === "OWNER" || group.my_role === "ORGANIZER";
  const isActiveMember = group.my_membership_status === "ACTIVE";
  const isPending = group.my_membership_status === "PENDING";
  const isBanned = group.my_membership_status === "BANNED";

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-background pb-20">
      {group.cover_url && (
        <div className="h-52 w-full overflow-hidden border-b border-border bg-surface sm:h-72">
          <img
            src={group.cover_url}
            alt={group.name}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 lg:px-8">
        <Link
          href="/groups"
          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Groups</span>
        </Link>

        {/* Header */}
        <div className="mt-6 flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-start">
          <div className="flex items-start gap-4">
            {group.logo_url ? (
              <img
                src={group.logo_url}
                alt={group.name}
                className="h-16 w-16 shrink-0 rounded-xl border border-border object-cover sm:h-20 sm:w-20"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-border bg-surface font-mono text-xl font-semibold text-[#7C3AED] dark:text-[#9878FF] sm:h-20 sm:w-20">
                {group.name.slice(0, 2).toUpperCase()}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#9878FF]">
                  {group.category}
                </span>
                <span className="text-muted-foreground/40">·</span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  {group.location}
                </span>
                {group.visibility === "PRIVATE" && (
                  <>
                    <span className="text-muted-foreground/40">·</span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                      <Lock className="h-3 w-3" />
                      Private Group
                    </span>
                  </>
                )}
              </div>

              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                {group.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-4 font-mono text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" />
                  {group.members_count}{" "}
                  {group.members_count === 1 ? "member" : "members"}
                </span>
                <span>
                  Approval:{" "}
                  {group.approval_mode === "MANUAL"
                    ? "Organizer approval"
                    : "Automatic"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isOrganizer && (
              <Link
                href={`/dashboard/groups?manage=${group.id}`}
                className="inline-flex h-10 items-center gap-2 border border-border px-4 font-mono text-xs uppercase tracking-wider text-foreground hover:border-[#7C3AED] hover:text-[#7C3AED] dark:text-[#9878FF]"
              >
                <Settings className="h-3.5 w-3.5" />
                <span>Manage Group</span>
              </Link>
            )}

            {isActiveMember ? (
              group.my_role !== "OWNER" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleLeave}
                  className="inline-flex h-10 items-center gap-2 border border-border px-5 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:border-red-400/50 hover:text-red-300 disabled:opacity-50"
                >
                  <UserCheck className="h-3.5 w-3.5 text-[#7C3AED] dark:text-[#9878FF]" />
                  <span>{busy ? "Leaving..." : "Joined · Leave"}</span>
                </button>
              )
            ) : isPending ? (
              <span className="inline-flex h-10 items-center border border-[#9878FF]/40 px-5 font-mono text-xs uppercase tracking-wider text-[#9878FF]">
                Membership Pending
              </span>
            ) : isBanned ? (
              <span className="inline-flex h-10 items-center border border-red-500/40 px-5 font-mono text-xs uppercase tracking-wider text-red-400">
                Access Restricted
              </span>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleJoin()}
                className="inline-flex h-10 items-center justify-center rounded-xl bg-[#7C3AED] px-6 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9] disabled:opacity-50"
              >
                {busy
                  ? "Submitting..."
                  : group.approval_mode === "MANUAL"
                    ? "Request to Join"
                    : "Join Group"}
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-6 border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {error}
          </div>
        )}

        {/* Membership Questions Drawer */}
        {showJoinQuestions && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleJoin(answers);
            }}
            className="mt-8 border border-border bg-surface p-6"
          >
            <h2 className="text-base font-semibold text-foreground">
              Membership Questions
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              The organizers ask new members to answer these before joining.
            </p>
            <div className="mt-5 space-y-4">
              {group.membership_questions.map((q, idx) => (
                <div key={idx}>
                  <label className="block text-xs font-medium text-foreground">
                    {q}
                  </label>
                  <input
                    type="text"
                    required
                    value={answers[idx] || ""}
                    onChange={(e) => {
                      const next = [...answers];
                      next[idx] = e.target.value;
                      setAnswers(next);
                    }}
                    className="mt-1.5 w-full border-b border-border bg-transparent py-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
                  />
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center gap-3">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex h-10 items-center rounded-xl bg-[#7C3AED] px-6 text-xs font-semibold text-white hover:bg-[#6D28D9]"
              >
                {busy ? "Sending..." : "Submit Request"}
              </button>
              <button
                type="button"
                onClick={() => setShowJoinQuestions(false)}
                className="px-4 py-2 text-xs text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Body */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-3">
          <div className="space-y-10 lg:col-span-2">
            <section>
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                About this community
              </h2>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                {group.description}
              </p>

              {group.tags.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {group.tags.map((tag) => (
                    <span
                      key={tag}
                      className="border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {group.guidelines && (
              <section className="border-t border-border pt-8">
                <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Group Guidelines
                </h2>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {group.guidelines}
                </p>
              </section>
            )}

            <section className="border-t border-border pt-8">
              <div className="flex items-center justify-between">
                <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Events
                </h2>
                {isOrganizer && (
                  <Link
                    href={`/dashboard/events/new?group_id=${group.id}`}
                    className="font-mono text-xs uppercase tracking-wider text-[#7C3AED] dark:text-[#9878FF] hover:underline"
                  >
                    + Host Group Event
                  </Link>
                )}
              </div>
              <div className="mt-4 flex items-center gap-3 border border-border bg-surface/60 px-4 py-6 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4 shrink-0" />
                <span>No upcoming events scheduled yet.</span>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-8 border-t border-border pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Organizers
              </h3>
              <ul className="mt-4 space-y-3">
                {group.organizers.map((org) => (
                  <li
                    key={org.user_id}
                    className="flex items-center justify-between text-sm"
                  >
                    <Link
                      href={org.username ? `/u/${org.username}` : "#"}
                      className="font-medium text-foreground hover:text-[#7C3AED] dark:text-[#9878FF]"
                    >
                      {org.full_name || org.username || "Organizer"}
                    </Link>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#9878FF]">
                      <ShieldCheck className="h-3 w-3" />
                      {org.role}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {(group.website || Object.keys(group.social_links).length > 0) && (
              <div className="border-t border-border pt-6">
                <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Links
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {group.website && (
                    <li>
                      <a
                        href={group.website}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-foreground hover:text-[#7C3AED] dark:text-[#9878FF]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Website</span>
                      </a>
                    </li>
                  )}
                  {Object.entries(group.social_links).map(([k, url]) => (
                    <li key={k}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 capitalize text-muted-foreground hover:text-[#7C3AED] dark:text-[#9878FF]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>{k}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function GroupDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100svh-5rem)] bg-background py-16" />
      }
    >
      <GroupDetailContent />
    </Suspense>
  );
}
