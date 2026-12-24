"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Calendar, MapPin, Users } from "lucide-react";
import EventThumbnail from "@/components/EventThumbnail";
import { apiFetch, type GroupDetail } from "@/lib/api";
import { useAuth } from "@/components/Providers";

function GroupDetailContent() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [group, setGroup] = useState<GroupDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiFetch<GroupDetail>(`/groups/${params.slug}`, {
        requireAuth: false,
      });
      setGroup(data);
    } catch {
      setGroup(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.slug]);

  const handleToggleMembership = async () => {
    if (!group) return;
    if (!user) {
      router.push(`/login?callbackUrl=/groups/${group.slug}`);
      return;
    }
    setActing(true);
    try {
      if (group.is_member) {
        await apiFetch(`/groups/${group.slug}/leave`, { method: "DELETE" });
      } else {
        await apiFetch(`/groups/${group.slug}/join`, { method: "POST" });
      }
      await load();
    } finally {
      setActing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#09090B] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl h-32 animate-pulse bg-white/4" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#09090B] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl border-y border-white/8 py-12">
          <h1 className="text-2xl font-semibold text-[#F5F5F0]">
            Group not found
          </h1>
          <Link
            href="/groups"
            className="mt-4 inline-flex items-center gap-2 text-sm text-[#C4F05A]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Groups</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#09090B] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/groups"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#92918F] hover:text-[#F5F5F0]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Groups</span>
        </Link>

        <div className="mt-8 grid grid-cols-1 gap-8 border-b border-white/8 pb-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            {group.thumbnail_url ? (
              <img
                src={group.thumbnail_url}
                alt={group.name}
                className="aspect-video w-full border border-white/10 object-cover lg:aspect-square"
              />
            ) : (
              <div className="flex aspect-square w-full items-center justify-center border border-white/10 bg-[#121116] font-mono text-4xl font-semibold text-[#C4F05A]">
                {group.name[0]?.toUpperCase()}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between lg:col-span-8">
            <div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider">
                <span className="text-[#C4F05A]">{group.category}</span>
                {group.super_group_name && group.super_group_slug && (
                  <>
                    <span className="text-[#92918F]">•</span>
                    <Link
                      href={`/super-groups/${group.super_group_slug}`}
                      className="text-[#9878FF] hover:underline"
                    >
                      Part of {group.super_group_name}
                    </Link>
                  </>
                )}
              </div>

              <div className="mt-3 flex items-center gap-3">
                {group.logo_url && (
                  <img
                    src={group.logo_url}
                    alt={`${group.name} logo`}
                    className="h-10 w-10 rounded-full border border-white/15 object-cover"
                  />
                )}
                <h1 className="text-3xl font-semibold tracking-tight text-[#F5F5F0] sm:text-5xl">
                  {group.name}
                </h1>
              </div>

              <div className="mt-4 flex flex-wrap gap-5 text-sm text-[#92918F]">
                {group.city && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#C4F05A]" />
                    {group.city}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                  <Users className="h-4 w-4 text-[#9878FF]" />
                  {group.members_count} member(s)
                </span>
              </div>

              {group.description && (
                <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-[#F5F5F0]/85 sm:text-base">
                  {group.description}
                </p>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {group.my_role === "OWNER" ? (
                <span className="font-mono text-xs uppercase tracking-wider text-[#C4F05A]">
                  You own this group
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleToggleMembership}
                  disabled={acting}
                  className={
                    group.is_member
                      ? "inline-flex h-11 items-center justify-center rounded-full border border-white/[0.14] px-6 text-sm font-medium text-[#F5F5F0] hover:border-red-400 hover:text-red-300"
                      : "inline-flex h-11 items-center justify-center rounded-full bg-[#C4F05A] px-6 text-sm font-semibold text-black hover:bg-[#A5D94B] hover:text-black"
                  }
                >
                  {acting
                    ? "Please wait..."
                    : group.is_member
                    ? "Leave Group"
                    : "Join Group"}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Leaders */}
        {group.leaders.length > 0 && (
          <div className="border-b border-white/8 py-8">
            <p className="font-mono text-xs uppercase tracking-widest text-[#92918F]">
              Group Organizers &amp; Leaders
            </p>
            <div className="mt-4 flex flex-wrap gap-4">
              {group.leaders.map((l) => (
                <div
                  key={l.id}
                  className="border border-white/10 bg-[#121116] px-4 py-2.5"
                >
                  <p className="text-sm font-medium text-[#F5F5F0]">
                    {l.name || l.email}
                  </p>
                  <p className="font-mono text-[11px] text-[#C4F05A]">
                    {l.role}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Group Events */}
        <div className="pt-10">
          <p className="font-mono text-xs uppercase tracking-widest text-[#C4F05A]">
            Group Events
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-[#F5F5F0]">
            Upcoming &amp; Past Events
          </h2>

          {group.events.length === 0 ? (
            <p className="mt-4 text-sm text-[#92918F]">
              No events published for this group yet.
            </p>
          ) : (
            <div className="mt-6 divide-y divide-white/8 border-y border-white/8">
              {group.events.map((ev) => (
                <Link
                  key={ev.id}
                  href={`/events/${ev.slug}`}
                  className="group flex flex-col justify-between gap-4 py-5 hover:bg-white/[0.02] sm:flex-row sm:items-center sm:px-3"
                >
                  <div className="flex items-center gap-4">
                    <EventThumbnail
                      preset={ev.thumbnail_preset}
                      imageUrl={ev.thumbnail_url}
                      title={ev.title}
                      className="h-14 w-14 shrink-0"
                    />
                    <div>
                      <p className="font-mono text-xs text-[#C4F05A]">
                        {ev.start_date}
                      </p>
                      <h3 className="text-lg font-semibold text-[#F5F5F0] group-hover:text-[#C4F05A]">
                        {ev.title}
                      </h3>
                      <p className="mt-0.5 flex items-center gap-3 text-xs text-[#92918F]">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {ev.start_time}
                        </span>
                        <span>{ev.venue_name}</span>
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#92918F] group-hover:text-[#C4F05A]" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function GroupDetailPage() {
  return (
    <Suspense
      fallback={<div className="min-h-[calc(100svh-5rem)] bg-[#09090B]" />}
    >
      <GroupDetailContent />
    </Suspense>
  );
}
