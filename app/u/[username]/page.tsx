"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Globe, MapPin } from "lucide-react";
import { v1Fetch, type PublicUserProfile } from "@/lib/api";

function PublicProfileContent() {
  const params = useParams<{ username: string }>();
  const [profile, setProfile] = useState<PublicUserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    v1Fetch<PublicUserProfile>(`/users/${params.username}`, {
      requireAuth: false,
    })
      .then(setProfile)
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [params.username]);

  if (loading) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-background px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl h-32 animate-pulse bg-muted/60" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-background px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl border-y border-border py-12">
          <h1 className="text-2xl font-semibold text-foreground">
            User not found
          </h1>
          <Link
            href="/"
            className="mt-4 inline-flex items-center gap-2 text-sm text-[#7C3AED] dark:text-[#9878FF]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back Home</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-start gap-5 border-b border-border pb-8">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#7C3AED] font-mono text-xl font-semibold text-white">
            {profile.full_name[0]?.toUpperCase() || "U"}
          </span>
          <div>
            <p className="font-mono text-xs text-[#7C3AED] dark:text-[#9878FF]">
              @{profile.username}
            </p>
            <h1 className="mt-1 text-3xl font-semibold text-foreground">
              {profile.full_name}
            </h1>
            {profile.location && (
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                {profile.location}
              </p>
            )}
            {profile.email && (
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {profile.email}
              </p>
            )}
          </div>
        </div>

        {profile.bio && (
          <div className="border-b border-border py-6">
            <p className="text-sm leading-relaxed text-foreground/90 sm:text-base">
              {profile.bio}
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-6 py-6 font-mono text-xs">
          {profile.website && (
            <a
              href={profile.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#7C3AED] dark:text-[#9878FF] hover:underline"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Website</span>
            </a>
          )}
          {profile.linkedin_url && (
            <a
              href={profile.linkedin_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#7C3AED] dark:text-[#9878FF] hover:underline"
            >
              <span>LinkedIn</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {profile.github_url && (
            <a
              href={profile.github_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#7C3AED] dark:text-[#9878FF] hover:underline"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PublicProfilePage() {
  return (
    <Suspense
      fallback={<div className="min-h-[calc(100svh-5rem)] bg-background" />}
    >
      <PublicProfileContent />
    </Suspense>
  );
}
