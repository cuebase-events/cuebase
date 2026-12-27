"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileText } from "@phosphor-icons/react";
import { v1Fetch } from "@/lib/api";
import { BentoCard, StatusPill } from "@/components/ui/BentoPrimitives";

interface PolicySection {
  heading: string;
  body: string;
}

interface PolicyDoc {
  policy_type: string;
  title: string;
  effective_date: string;
  sections: PolicySection[];
}

export default function LegalPolicyView({
  policyType,
}: {
  policyType: "TERMS" | "PRIVACY" | "REFUND";
}) {
  const [policy, setPolicy] = useState<PolicyDoc | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    v1Fetch<PolicyDoc>(`/policies/${policyType}`, { requireAuth: false })
      .then(setPolicy)
      .catch(() => setPolicy(null))
      .finally(() => setLoading(false));
  }, [policyType]);

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-4xl space-y-6">
        <Link
          href="/"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#18181B]"
        >
          <ArrowLeft size={14} />
          <span>Back to Home</span>
        </Link>

        {loading ? (
          <div className="h-64 animate-pulse rounded-3xl bg-white" />
        ) : !policy ? (
          <BentoCard className="p-8 text-sm text-[#6B7280]">
            Policy document unavailable.
          </BentoCard>
        ) : (
          <BentoCard className="p-8 sm:p-10">
            <StatusPill tone="lavender">
              <FileText size={14} weight="duotone" />
              <span>Effective {policy.effective_date}</span>
            </StatusPill>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#18181B]">
              {policy.title}
            </h1>

            <div className="mt-8 space-y-6 border-t border-[#E5E7EB] pt-6">
              {policy.sections.map((sec, idx) => (
                <section key={idx}>
                  <h2 className="text-base font-bold text-[#18181B]">
                    {sec.heading}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#6B7280]">
                    {sec.body}
                  </p>
                </section>
              ))}
            </div>
          </BentoCard>
        )}
      </div>
    </div>
  );
}
