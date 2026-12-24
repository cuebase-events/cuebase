"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, MapPin, Users } from "lucide-react";
import { apiFetch, type SuperGroupItem } from "@/lib/api";

function SuperGroupDetailContent() {
  const params = useParams<{ slug: string }>();
  const [sg, setSg] = useState<SuperGroupItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<SuperGroupItem>(`/super-groups/${params.slug}`, {
      requireAuth: false,
    })
      .then(setSg)
      .catch(() => setSg(null))
      .finally(() => setLoading(false));
  }, [params.slug]);

  if (loading) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#09090B] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl h-32 animate-pulse bg-white/4" />
      </div>
    );
  }

  if (!sg) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#09090B] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl border-y border-white/8 py-12">
          <h1 className="text-2xl font-semibold text-[#F5F5F0]">
            Super Group not found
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

        {sg.banner_url && (
          <div className="mt-6 overflow-hidden border border-white/10">
            <img
              src={sg.banner_url}
              alt={sg.name}
              className="h-48 w-full object-cover sm:h-64"
            />
          </div>
        )}

        <div className="mt-8 flex items-start gap-4 border-b border-white/8 pb-10">
          {sg.logo_url ? (
            <img
              src={sg.logo_url}
              alt={sg.name}
              className="h-16 w-16 shrink-0 rounded-full border border-white/15 object-cover"
            />
          ) : (
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#9878FF]/20 font-mono text-xl font-semibold text-[#9878FF]">
              {sg.name[0]?.toUpperCase()}
            </span>
          )}
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#9878FF]">
              Super Group Network
            </p>
            <h1 className="mt-1.5 text-3xl font-semibold text-[#F5F5F0] sm:text-5xl">
              {sg.name}
            </h1>
            {sg.description && (
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#92918F] sm:text-base">
                {sg.description}
              </p>
            )}
          </div>
        </div>

        <div className="pt-10">
          <p className="font-mono text-xs uppercase tracking-widest text-[#C4F05A]">
            Chapters &amp; User Groups ({sg.groups.length})
          </p>
          {sg.groups.length === 0 ? (
            <p className="mt-4 text-sm text-[#92918F]">
              No chapters created under this Super Group yet.
            </p>
          ) : (
            <div className="mt-6 divide-y divide-white/8 border-y border-white/8">
              {sg.groups.map((g) => (
                <Link
                  key={g.id}
                  href={`/groups/${g.slug}`}
                  className="group flex items-center justify-between gap-4 py-5 hover:bg-white/[0.02] sm:px-3"
                >
                  <div className="flex items-center gap-4">
                    {g.thumbnail_url || g.logo_url ? (
                      <img
                        src={g.thumbnail_url || g.logo_url || ""}
                        alt={g.name}
                        className="h-14 w-14 shrink-0 border border-white/10 object-cover"
                      />
                    ) : (
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center border border-white/10 bg-[#121116] font-mono text-base font-semibold text-[#C4F05A]">
                        {g.name[0]?.toUpperCase()}
                      </span>
                    )}
                    <div>
                      <h2 className="text-lg font-semibold text-[#F5F5F0] group-hover:text-[#C4F05A]">
                        {g.name}
                      </h2>
                      <div className="mt-1 flex items-center gap-4 text-xs text-[#92918F]">
                        {g.city && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {g.city}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Users className="h-3.5 w-3.5" />
                          {g.members_count} member(s)
                        </span>
                      </div>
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

export default function SuperGroupDetailPage() {
  return (
    <Suspense
      fallback={<div className="min-h-[calc(100svh-5rem)] bg-[#09090B]" />}
    >
      <SuperGroupDetailContent />
    </Suspense>
  );
}
