"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { v1Fetch } from "@/lib/api";

interface PolicyOut {
  policy_type: "TERMS" | "PRIVACY" | "REFUND";
  title: string;
  version: string;
  effective_date: string;
  company_name: string;
  company_address: string;
  contact_email: string;
  legal_review_notice: string;
  sections: { heading: string; body: string }[];
}

export default function LegalPolicyView({
  policyType,
}: {
  policyType: "TERMS" | "PRIVACY" | "REFUND";
}) {
  const [policy, setPolicy] = useState<PolicyOut | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    v1Fetch<PolicyOut>(`/policies/${policyType}`, { requireAuth: false })
      .then(setPolicy)
      .catch(() => setPolicy(null))
      .finally(() => setLoading(false));
  }, [policyType]);

  return (
    <div className="crayon-paper min-h-[calc(100svh-5rem)] bg-background py-14 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Cuebase</span>
        </Link>

        {loading ? (
          <div className="mt-8 h-64 animate-pulse rounded-xl bg-muted" />
        ) : !policy ? (
          <div className="crayon-box mt-8 rounded-xl bg-surface p-8 text-sm text-muted-foreground">
            Policy could not be loaded.
          </div>
        ) : (
          <article className="crayon-box mt-6 rounded-xl bg-surface p-8 sm:p-12">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-6">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-widest text-[#7C3AED] dark:text-[#9878FF]">
                  <FileText className="h-3.5 w-3.5" />
                  <span>Legal &amp; Policy</span>
                </p>
                <h1 className="mt-2 font-display text-3xl font-bold text-foreground sm:text-4xl">
                  {policy.title}
                </h1>
              </div>

              <div className="text-right font-mono text-xs text-muted-foreground">
                <p>Version {policy.version}</p>
                <p>Effective {policy.effective_date}</p>
              </div>
            </div>

            <div className="mt-6 rounded-lg border border-[#FF8C42]/50 bg-[#FFD166]/20 p-4 text-xs text-foreground">
              <strong>Notice:</strong> {policy.legal_review_notice}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 border-b border-border pb-6 text-xs text-muted-foreground sm:grid-cols-3">
              <div>
                <span className="font-semibold text-foreground">Entity:</span>{" "}
                {policy.company_name}
              </div>
              <div>
                <span className="font-semibold text-foreground">Address:</span>{" "}
                {policy.company_address}
              </div>
              <div>
                <span className="font-semibold text-foreground">Contact:</span>{" "}
                {policy.contact_email}
              </div>
            </div>

            <div className="mt-8 space-y-8">
              {policy.sections.map((sec) => (
                <section key={sec.heading}>
                  <h2 className="font-display text-lg font-bold text-foreground">
                    {sec.heading}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {sec.body}
                  </p>
                </section>
              ))}
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
