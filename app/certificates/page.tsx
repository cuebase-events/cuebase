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
      <div className="min-h-[calc(100svh-5rem)] bg-background px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="h-8 w-48 animate-pulse bg-muted" />
          <div className="h-24 w-full animate-pulse bg-muted/60" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-border pb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF]">
            Verified Credentials
          </p>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            My Certificates
          </h1>
        </div>

        {certs.length === 0 ? (
          <div className="mt-10 border-b border-border py-14">
            <p className="text-lg font-medium text-foreground">
              No certificates issued yet.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Certificates issued by event organizers after you check in will
              appear here for instant download.
            </p>
            <Link
              href="/my-events"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-xl border border-border px-6 text-sm font-medium text-foreground hover:border-[#7C3AED] hover:text-[#7C3AED] dark:text-[#9878FF]"
            >
              View My Events
            </Link>
          </div>
        ) : (
          <div className="mt-8 divide-y divide-border border-b border-border">
            {certs.map((c) => (
              <div
                key={c.id}
                className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-[#7C3AED] dark:text-[#9878FF]">
                    <Award className="h-4 w-4" />
                    <span>{c.certificate_code}</span>
                  </div>
                  <h2 className="mt-1.5 text-xl font-semibold text-foreground">
                    {c.event_title}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    Issued on {new Date(c.issued_at).toLocaleDateString()} ·{" "}
                    {c.attendee_name}
                  </p>
                </div>

                <a
                  href={`${API_BASE_URL}${c.download_url}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] hover:text-white"
                >
                  <Download className="h-4 w-4 text-white" />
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
