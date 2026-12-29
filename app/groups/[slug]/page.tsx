"use client";

import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarBlank,
  ChatText,
  Gear,
  Globe,
  Lock,
  MapPin,
  Megaphone,
  ShieldCheck,
  UserCheck,
  UsersThree,
} from "@phosphor-icons/react";
import { useAuth } from "@/components/Providers";
import {
  ApiError,
  v1Fetch,
  type EventOut,
  type GroupOut,
  type PaginatedResponse,
} from "@/lib/api";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";

interface DiscussionReply {
  id: string;
  author_name: string;
  body: string;
  created_at: string;
}

interface GroupPost {
  id: string;
  title: string;
  body: string;
  author_name: string;
  replies?: DiscussionReply[];
  created_at: string;
}

const ROLE_LABEL: Record<string, string> = {
  OWNER: "Owner",
  LEADER: "Leader",
  MANAGER: "Manager",
  ORGANIZER: "Manager",
  VOLUNTEER: "Volunteer",
  MEMBER: "Member",
};

function GroupDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const router = useRouter();
  const { user } = useAuth();

  const [group, setGroup] = useState<GroupOut | null>(null);
  const [events, setEvents] = useState<EventOut[]>([]);
  const [announcements, setAnnouncements] = useState<GroupPost[]>([]);
  const [discussions, setDiscussions] = useState<GroupPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showJoinQuestions, setShowJoinQuestions] = useState(false);
  const [answers, setAnswers] = useState<string[]>([]);

  const [discTitle, setDiscTitle] = useState("");
  const [discBody, setDiscBody] = useState("");
  const [postingDisc, setPostingDisc] = useState(false);
  const [replyBodies, setReplyBodies] = useState<Record<string, string>>({});
  const [postingReplyId, setPostingReplyId] = useState<string | null>(null);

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

      const [evRes, annRes, discRes] = await Promise.all([
        v1Fetch<PaginatedResponse<EventOut>>(
          `/events?group_id=${data.id}&page_size=20`,
          { requireAuth: false }
        ).catch(() => ({ items: [] as EventOut[] })),
        v1Fetch<GroupPost[]>(`/groups/${data.id}/announcements`, {
          requireAuth: false,
        }).catch(() => []),
        v1Fetch<GroupPost[]>(`/groups/${data.id}/discussions`, {
          requireAuth: false,
        }).catch(() => []),
      ]);
      setEvents(evRes.items || []);
      setAnnouncements(annRes);
      setDiscussions(discRes);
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

  const handlePostDiscussion = async (e: FormEvent) => {
    e.preventDefault();
    if (!group || !discTitle.trim() || !discBody.trim()) return;
    setPostingDisc(true);
    try {
      await v1Fetch(`/groups/${group.id}/discussions`, {
        method: "POST",
        body: JSON.stringify({ title: discTitle.trim(), body: discBody.trim() }),
      });
      setDiscTitle("");
      setDiscBody("");
      await loadGroup();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Could not post discussion.");
    } finally {
      setPostingDisc(false);
    }
  };

  const handlePostReply = async (discussionId: string) => {
    if (!group) return;
    const text = (replyBodies[discussionId] || "").trim();
    if (!text) return;
    setPostingReplyId(discussionId);
    try {
      await v1Fetch(`/groups/${group.id}/discussions/${discussionId}/replies`, {
        method: "POST",
        body: JSON.stringify({ body: text }),
      });
      setReplyBodies((prev) => ({ ...prev, [discussionId]: "" }));
      await loadGroup();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Could not post reply.");
    } finally {
      setPostingReplyId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-10 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-56 animate-pulse rounded-3xl bg-white" />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="h-72 animate-pulse rounded-3xl bg-white lg:col-span-2" />
            <div className="h-72 animate-pulse rounded-3xl bg-[#18181B]" />
          </div>
        </div>
      </div>
    );
  }

  if (error && !group) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-4 py-20">
        <BentoCard className="mx-auto max-w-xl p-10 text-center">
          <StatusPill tone="lavender">Cuebase Groups</StatusPill>
          <h1 className="mt-4 text-2xl font-bold text-[#18181B]">{error}</h1>
          <Link
            href="/groups"
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-[#18181B] px-5 text-xs font-semibold text-white"
          >
            <ArrowLeft size={14} />
            <span>Back to Groups</span>
          </Link>
        </BentoCard>
      </div>
    );
  }

  if (!group) return null;

  const isGroupTeam =
    group.my_role === "OWNER" ||
    group.my_role === "LEADER" ||
    group.my_role === "MANAGER" ||
    group.my_role === "ORGANIZER" ||
    group.my_role === "VOLUNTEER";
  const isActiveMember = group.my_membership_status === "ACTIVE";
  const isPending = group.my_membership_status === "PENDING";
  const isBanned = group.my_membership_status === "BANNED";

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-6xl space-y-6">
        <Link
          href="/groups"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B] hover:text-[#18181B]"
        >
          <ArrowLeft size={14} />
          <span>All Groups</span>
        </Link>

        {/* Group Hero Bento */}
        <BentoCard className="overflow-hidden">
          {group.cover_url && (
            <div className="h-48 w-full overflow-hidden border-b border-[#E5E7EB] sm:h-64">
              <img
                src={group.cover_url}
                alt={group.name}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#18181B] text-xl font-bold text-[#D4F65A]">
                {group.logo_url ? (
                  <img
                    src={group.logo_url}
                    alt={group.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  group.name.slice(0, 2).toUpperCase()
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill tone="lavender">{group.category}</StatusPill>
                  {group.visibility === "PRIVATE" && (
                    <StatusPill tone="charcoal">
                      <Lock size={11} />
                      Private
                    </StatusPill>
                  )}
                  {group.my_role && isActiveMember && (
                    <StatusPill tone="lime">
                      {ROLE_LABEL[group.my_role] || group.my_role}
                    </StatusPill>
                  )}
                </div>
                <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#18181B] sm:text-4xl">
                  {group.name}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#52525B] tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={14} />
                    {group.location || "Global"}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#18181B]">
                    <UsersThree size={14} weight="duotone" />
                    {group.members_count} members
                  </span>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-2">
              {isGroupTeam && (
                <Link
                  href={`/dashboard/groups/${group.id}`}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#18181B] px-5 text-xs font-semibold text-white hover:opacity-90"
                >
                  <Gear size={15} weight="duotone" />
                  Manage Group
                </Link>
              )}

              {!isActiveMember && !isPending && !isBanned && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleJoin()}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#D4F65A] px-6 text-xs font-bold text-[#18181B] transition-transform hover:scale-[1.01] disabled:opacity-50"
                >
                  <UserCheck size={15} weight="bold" />
                  {busy ? "Joining..." : "Join as Attendee"}
                </button>
              )}

              {isPending && (
                <StatusPill tone="lavender" className="px-4 py-2 text-xs">
                  Membership Pending Approval
                </StatusPill>
              )}

              {isActiveMember && group.my_role !== "OWNER" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleLeave}
                  className="inline-flex h-11 items-center rounded-full border border-[#E5E7EB] bg-white px-5 text-xs font-semibold text-[#52525B] hover:text-[#18181B] disabled:opacity-50"
                >
                  Leave Group
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="border-t border-red-200 bg-red-50 px-6 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}
        </BentoCard>

        {/* Join Questions Modal */}
        {showJoinQuestions && (
          <BentoCard className="border-[#18181B] p-6">
            <h2 className="text-base font-bold text-[#18181B]">
              Membership Questions
            </h2>
            <p className="mt-1 text-xs text-[#6B7280]">
              Answer the organizer&apos;s questions to join {group.name}.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleJoin(answers);
              }}
              className="mt-4 space-y-3"
            >
              {group.membership_questions.map((q, idx) => (
                <div key={idx}>
                  <label className="block text-xs font-semibold text-[#18181B]">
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
                    className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] bg-[#F3F4F6] px-3.5 py-2.5 text-sm text-[#18181B] outline-none focus:border-[#18181B]"
                  />
                </div>
              ))}
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex h-10 items-center rounded-full bg-[#D4F65A] px-5 text-xs font-bold text-[#18181B]"
                >
                  Submit &amp; Join
                </button>
                <button
                  type="button"
                  onClick={() => setShowJoinQuestions(false)}
                  className="inline-flex h-10 items-center rounded-full border border-[#E5E7EB] px-4 text-xs font-semibold text-[#52525B]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </BentoCard>
        )}

        {/* Main 2-Column Bento */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column */}
          <div className="space-y-6 lg:col-span-8">
            <BentoCard className="p-6 sm:p-7">
              <h2 className="text-base font-bold tracking-tight text-[#18181B]">
                About this community
              </h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#52525B]">
                {group.description}
              </p>
              {group.guidelines && (
                <div className="mt-5 rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#18181B]">
                    Community Guidelines
                  </p>
                  <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-[#52525B]">
                    {group.guidelines}
                  </p>
                </div>
              )}
            </BentoCard>

            {/* Group Events */}
            <BentoCard className="p-6 sm:p-7">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-[#18181B]">
                  <CalendarBlank size={18} weight="duotone" />
                  <span>Upcoming Events ({events.length})</span>
                </h2>
                {isGroupTeam && group.my_role !== "VOLUNTEER" && (
                  <Link
                    href={`/dashboard/events/new?group_id=${group.id}`}
                    className="text-xs font-semibold text-[#18181B] underline"
                  >
                    + Host Event
                  </Link>
                )}
              </div>

              {events.length === 0 ? (
                <p className="mt-4 text-xs text-[#6B7280]">
                  No upcoming events published in this group yet. Join as an attendee to get notified when new events drop.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {events.map((ev) => (
                    <Link
                      key={ev.id}
                      href={`/events/${ev.slug}`}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-4 transition-colors hover:border-[#18181B]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#18181B]">
                          {ev.title}
                        </p>
                        <p className="mt-1 text-xs tabular-nums text-[#52525B]">
                          {new Date(ev.start_at).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}{" "}
                          · {ev.city || ev.format.replace("_", " ")}
                        </p>
                      </div>
                      <ArrowUpRight size={16} className="shrink-0 text-[#18181B]" />
                    </Link>
                  ))}
                </div>
              )}
            </BentoCard>

            {/* Announcements */}
            <BentoCard className="p-6 sm:p-7">
              <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-[#18181B]">
                <Megaphone size={18} weight="duotone" />
                <span>Announcements ({announcements.length})</span>
              </h2>
              {announcements.length === 0 ? (
                <p className="mt-3 text-xs text-[#6B7280]">
                  No announcements yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {announcements.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-[#18181B]">
                          {a.title}
                        </p>
                        <span className="text-[11px] text-[#71717A]">
                          {new Date(a.created_at).toLocaleDateString("en-IN")}
                        </span>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap text-xs text-[#52525B]">
                        {a.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </BentoCard>

            {/* Discussions */}
            <BentoCard className="p-6 sm:p-7">
              <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-[#18181B]">
                <ChatText size={18} weight="duotone" />
                <span>Discussions ({discussions.length})</span>
              </h2>

              {isActiveMember && (
                <form onSubmit={handlePostDiscussion} className="mt-4 space-y-2.5">
                  <input
                    type="text"
                    required
                    value={discTitle}
                    onChange={(e) => setDiscTitle(e.target.value)}
                    placeholder="Start a topic..."
                    className="w-full rounded-xl border border-[#E5E7EB] bg-[#F3F4F6] px-3.5 py-2 text-xs text-[#18181B] outline-none focus:border-[#18181B]"
                  />
                  <textarea
                    rows={2}
                    required
                    value={discBody}
                    onChange={(e) => setDiscBody(e.target.value)}
                    placeholder="Share a question or update with members..."
                    className="w-full rounded-xl border border-[#E5E7EB] bg-[#F3F4F6] px-3.5 py-2 text-xs text-[#18181B] outline-none focus:border-[#18181B]"
                  />
                  <button
                    type="submit"
                    disabled={postingDisc}
                    className="inline-flex h-9 items-center rounded-full bg-[#18181B] px-4 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {postingDisc ? "Posting..." : "Post Discussion"}
                  </button>
                </form>
              )}

              {discussions.length === 0 ? (
                <p className="mt-3 text-xs text-[#6B7280]">
                  No discussions yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {discussions.map((d) => (
                    <div
                      key={d.id}
                      className="rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-4"
                    >
                      <p className="text-sm font-bold text-[#18181B]">
                        {d.title}
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-xs text-[#52525B]">
                        {d.body}
                      </p>
                      <p className="mt-2 text-[11px] text-[#71717A]">
                        {d.author_name || "Member"} ·{" "}
                        {new Date(d.created_at).toLocaleDateString("en-IN")}
                      </p>

                      {d.replies && d.replies.length > 0 && (
                        <div className="mt-3 space-y-2 border-t border-[#E5E7EB] pt-3">
                          {d.replies.map((r) => (
                            <div
                              key={r.id}
                              className="rounded-xl bg-white px-3 py-2 text-xs"
                            >
                              <p className="text-[#18181B]">{r.body}</p>
                              <p className="mt-1 text-[10px] text-[#71717A]">
                                {r.author_name || "Member"} ·{" "}
                                {new Date(r.created_at).toLocaleDateString("en-IN")}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {isActiveMember && (
                        <div className="mt-3 flex gap-2">
                          <input
                            type="text"
                            value={replyBodies[d.id] || ""}
                            onChange={(e) =>
                              setReplyBodies((prev) => ({
                                ...prev,
                                [d.id]: e.target.value,
                              }))
                            }
                            placeholder="Write a reply..."
                            className="h-8 flex-1 rounded-full border border-[#E5E7EB] bg-white px-3.5 text-xs text-[#18181B] outline-none focus:border-[#18181B]"
                          />
                          <button
                            type="button"
                            disabled={postingReplyId === d.id}
                            onClick={() => handlePostReply(d.id)}
                            className="inline-flex h-8 items-center rounded-full bg-[#18181B] px-3.5 text-[11px] font-semibold text-white disabled:opacity-50"
                          >
                            {postingReplyId === d.id ? "..." : "Reply"}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </BentoCard>
          </div>

          {/* Right Dark Anchor Column */}
          <div className="space-y-4 lg:col-span-4">
            <DarkAnchorCard className="p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D4F65A]">
                <ShieldCheck size={16} weight="duotone" />
                <span>Leadership Team</span>
              </div>
              <div className="mt-4 space-y-3">
                {group.organizers.length === 0 ? (
                  <p className="text-xs text-zinc-400">Organizer info unavailable.</p>
                ) : (
                  group.organizers.map((org) => (
                    <div
                      key={org.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-white">
                          {org.full_name || org.username}
                        </p>
                        <p className="truncate text-[11px] text-zinc-400">
                          @{org.username}
                        </p>
                      </div>
                      <StatusPill
                        tone={
                          org.role === "OWNER" || org.role === "LEADER"
                            ? "lime"
                            : "lavender"
                        }
                        className="px-2.5 py-0.5 text-[10px]"
                      >
                        {ROLE_LABEL[org.role] || org.role}
                      </StatusPill>
                    </div>
                  ))
                )}
              </div>

              {group.website && (
                <a
                  href={group.website}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/15 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
                >
                  <Globe size={14} />
                  Visit Website
                </a>
              )}
            </DarkAnchorCard>

            {group.tags.length > 0 && (
              <BentoCard className="p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#71717A]">
                  Topics
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {group.tags.map((t) => (
                    <StatusPill key={t} tone="neutral">
                      #{t}
                    </StatusPill>
                  ))}
                </div>
              </BentoCard>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GroupDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3F4F6]" />}>
      <GroupDetailContent />
    </Suspense>
  );
}
