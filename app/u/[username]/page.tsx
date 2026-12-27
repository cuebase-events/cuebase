"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarBlank,
  Check,
  Copy,
  Globe,
  MapPin,
  User,
} from "@phosphor-icons/react";
import { v1Fetch, type PublicUserProfile } from "@/lib/api";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";

function PublicProfileContent() {
  const params = useParams<{ username: string }>();
  const [profile, setProfile] = useState<PublicUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    v1Fetch<PublicUserProfile>(`/users/${params.username}`, {
      requireAuth: false,
    })
      .then(setProfile)
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [params.username]);

  const handleCopy = () => {
    if (typeof window === "undefined") return;
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-12 sm:px-6">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="h-64 animate-pulse rounded-3xl bg-white lg:col-span-8" />
          <div className="h-64 animate-pulse rounded-3xl bg-white lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-16 sm:px-6">
        <BentoCard className="mx-auto max-w-xl p-10 text-center">
          <User size={28} weight="duotone" className="mx-auto text-[#6B7280]" />
          <h1 className="mt-3 text-2xl font-bold text-[#18181B]">
            User not found
          </h1>
          <Link
            href="/"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-[#18181B] px-5 text-xs font-semibold text-white"
          >
            <ArrowLeft size={14} />
            <span>Back Home</span>
          </Link>
        </BentoCard>
      </div>
    );
  }

  const initials =
    profile.full_name
      .split(/\s+/)
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/events"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#18181B]"
          >
            <ArrowLeft size={14} />
            <span>Explore Events</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left: Profile Card */}
          <BentoCard className="p-7 sm:p-9 lg:col-span-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name}
                  className="h-20 w-20 shrink-0 rounded-2xl object-cover"
                />
              ) : (
                <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#18181B] text-2xl font-bold text-[#D4F65B]">
                  {initials}
                </span>
              )}

              <div>
                <StatusPill tone="lavender">@{profile.username}</StatusPill>
                <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-[#18181B]">
                  {profile.full_name}
                </h1>
                {profile.location && (
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-[#6B7280]">
                    <MapPin size={14} weight="duotone" />
                    <span>{profile.location}</span>
                  </p>
                )}
                {profile.email && (
                  <p className="mt-1 font-mono text-xs text-[#6B7280]">
                    {profile.email}
                  </p>
                )}
              </div>
            </div>

            {profile.bio && (
              <div className="mt-6 border-t border-[#E5E7EB] pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                  About
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#18181B]">
                  {profile.bio}
                </p>
              </div>
            )}

            {(profile.website || profile.linkedin_url || profile.github_url) && (
              <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#E5E7EB] pt-5 text-xs font-semibold">
                {profile.website && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-4 py-2 text-[#18181B] hover:border-[#18181B]"
                  >
                    <Globe size={14} />
                    <span>Website</span>
                  </a>
                )}
                {profile.linkedin_url && (
                  <a
                    href={profile.linkedin_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-4 py-2 text-[#18181B] hover:border-[#18181B]"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight size={13} />
                  </a>
                )}
                {profile.github_url && (
                  <a
                    href={profile.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-4 py-2 text-[#18181B] hover:border-[#18181B]"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight size={13} />
                  </a>
                )}
              </div>
            )}
          </BentoCard>

          {/* Right: Dark Anchor Share Card */}
          <DarkAnchorCard className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-4">
            <div>
              <StatusPill tone="lime">Cuebase Member</StatusPill>
              <h2 className="mt-4 text-xl font-bold tracking-tight text-white">
                @{profile.username}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                Share this public profile link with event organizers and community members.
              </p>
            </div>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#D4F65B] text-xs font-bold text-[#18181B] hover:opacity-90"
              >
                {copied ? <Check size={14} weight="bold" /> : <Copy size={14} />}
                <span>{copied ? "Copied Link" : "Copy Profile Link"}</span>
              </button>
              <Link
                href="/tickets"
                className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-white/15 text-xs font-semibold text-white hover:bg-white/10"
              >
                <CalendarBlank size={14} />
                <span>My Tickets &amp; History</span>
              </Link>
            </div>
          </DarkAnchorCard>
        </div>
      </div>
    </div>
  );
}

export default function PublicProfilePage() {
  return (
    <Suspense
      fallback={<div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6]" />}
    >
      <PublicProfileContent />
    </Suspense>
  );
}
