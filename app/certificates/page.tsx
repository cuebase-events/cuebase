"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, Download } from "lucide-react";
import { API_BASE_URL, apiFetch, type CertificateItem } from "@/lib/api";
import { useAuth } from "@/components/Providers";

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
      <div className="min-h-[calc(100svh-5rem)] bg-[#09090B] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="h-8 w-48 animate-pulse bg-white/6" />
          <div className="h-24 w-full animate-pulse bg-white/4" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#09090B] py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-white/8 pb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C4F05A]">
            Verified Credentials
          </p>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#F5F5F0] sm:text-5xl">
            My Certificates
          </h1>
        </div>

        {certs.length === 0 ? (
          <div className="mt-10 border-b border-white/8 py-14">
            <p className="text-lg font-medium text-[#F5F5F0]">
              No certificates issued yet.
            </p>
            <p className="mt-1 text-sm text-[#92918F]">
              Certificates issued by event organizers after you check in will
              appear here for instant download.
            </p>
            <Link
              href="/my-events"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-full border border-white/[0.14] px-6 text-sm font-medium text-[#F5F5F0] hover:border-[#C4F05A] hover:text-[#C4F05A]"
            >
              View My Events
            </Link>
          </div>
        ) : (
          <div className="mt-8 divide-y divide-white/8 border-b border-white/8">
            {certs.map((c) => (
              <div
                key={c.id}
                className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-[#C4F05A]">
                    <Award className="h-4 w-4" />
                    <span>{c.certificate_code}</span>
                  </div>
                  <h2 className="mt-1.5 text-xl font-semibold text-[#F5F5F0]">
                    {c.event_title}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-[#92918F]">
                    Issued on {new Date(c.issued_at).toLocaleDateString()} ·{" "}
                    {c.attendee_name}
                  </p>
                </div>

                <a
                  href={`${API_BASE_URL}${c.download_url}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#C4F05A] px-5 text-sm font-semibold text-black transition-colors hover:bg-[#A5D94B] hover:text-black"
                >
                  <Download className="h-4 w-4 text-black" />
                  <span>Download Certificate</span>
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
