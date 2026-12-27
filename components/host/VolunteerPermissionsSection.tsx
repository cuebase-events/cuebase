"use client";

import { ShieldCheck } from "@phosphor-icons/react";
import { BentoCard, StatusPill } from "@/components/ui/BentoPrimitives";

const PAID_ROLES = [
  {
    role: "Attendance",
    detail: "Scan attendee QR passes and verify check-ins at assigned gates.",
  },
  {
    role: "Analytics",
    detail: "Monitor live check-in counts, ticket breakdown, and checkpoint flow.",
  },
  {
    role: "Ticket Management",
    detail: "Manage ticket tiers, availability, and coupon code redemptions.",
  },
  {
    role: "Event Management",
    detail: "Co-manage event settings, venue capacity, certificates, and team roles.",
  },
];

export default function VolunteerPermissionsSection() {
  return (
    <section className="px-3 py-6 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <BentoCard className="p-6 sm:p-8 lg:col-span-5">
            <StatusPill tone="lime">Free Tier</StatusPill>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#18181B]">
              Attendance-only volunteer access
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
              Add up to 4 gate volunteers on free events (and 1 extra organizer + 4 volunteers in free groups) strictly for check-in duties while keeping event settings locked to you.
            </p>
            <div className="mt-6 rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-4">
              <p className="text-sm font-bold text-[#18181B]">Attendance</p>
              <p className="mt-1 text-xs text-[#6B7280]">
                Door-volunteers see only check-in &amp; QR scanner views—never revenue or payout widgets.
              </p>
            </div>
          </BentoCard>

          <BentoCard className="p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck size={20} weight="duotone" />
                <h2 className="text-xl font-bold tracking-tight text-[#18181B]">
                  4 Volunteer Permission Levels
                </h2>
              </div>
              <StatusPill tone="charcoal">Paid Events &amp; Plans</StatusPill>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PAID_ROLES.map((item) => (
                <div
                  key={item.role}
                  className="rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-4"
                >
                  <p className="text-sm font-bold text-[#18181B]">
                    {item.role}
                  </p>
                  <p className="mt-1 text-xs text-[#6B7280]">{item.detail}</p>
                </div>
              ))}
            </div>
          </BentoCard>
        </div>
      </div>
    </section>
  );
}
