"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Certificate, DownloadSimple } from "@phosphor-icons/react";
import { API_BASE_URL, apiFetch, type CertificateItem } from "@/lib/api";
import { useAuth } from "@/components/Providers";
import { BentoCard, StatusPill } from "@/components/ui/BentoPrimitives";

export default function CertificatesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [certs, setCerts] = useState<CertificateItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?callbackUrl=/certificates");
      return;
    }

    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const data = await apiFetch<CertificateItem[]>("/me/certificates");
        if (active) setCerts(data);
      } catch {
        if (active) setCerts([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-10 sm:px-6">
        <div className="mx-auto max-w-5xl space-y-4">
          <div className="h-24 animate-pulse rounded-3xl bg-white" />
          <div className="h-32 animate-pulse rounded-3xl bg-white" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-5xl space-y-6">
        <BentoCard className="p-6 sm:p-8">
          <StatusPill tone="lavender">Verified Credentials</StatusPill>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl">
            My Certificates
          </h1>
        </BentoCard>

        {certs.length === 0 ? (
          <BentoCard className="p-12 text-center">
            <Certificate size={28} weight="duotone" className="mx-auto text-[#6B7280]" />
            <p className="mt-3 text-base font-semibold text-[#18181B]">
              No certificates issued yet.
            </p>
            <p className="mt-1 text-sm text-[#6B7280]">
              Certificates issued by event organizers after you check in will appear here.
            </p>
            <Link
              href="/tickets"
              className="mt-5 inline-flex h-10 items-center rounded-full bg-[#18181B] px-5 text-xs font-semibold text-white"
            >
              View My Tickets
            </Link>
          </BentoCard>
        ) : (
          <div className="space-y-4">
            {certs.map((c) => (
              <BentoCard
                key={c.id}
                className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center"
              >
                <div>
                  <StatusPill tone="lime" className="font-mono text-[11px]">
                    <Certificate size={13} weight="duotone" />
                    <span>{c.certificate_code}</span>
                  </StatusPill>
                  <h2 className="mt-2 text-xl font-bold text-[#18181B]">
                    {c.event_title}
                  </h2>
                  <p className="mt-1 text-xs text-[#6B7280] tabular-nums">
                    Issued on {new Date(c.issued_at).toLocaleDateString("en-IN")} ·{" "}
                    {c.attendee_name}
                  </p>
                </div>

                <a
                  href={`${API_BASE_URL}${c.download_url}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#18181B] px-5 text-xs font-semibold text-white hover:opacity-90"
                >
                  <DownloadSimple size={15} weight="bold" />
                  <span>Download Certificate</span>
                </a>
              </BentoCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
