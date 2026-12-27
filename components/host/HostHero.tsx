"use client";

import Link from "next/link";
import { ArrowRight, RocketLaunch } from "@phosphor-icons/react";
import { BentoCard, StatusPill } from "@/components/ui/BentoPrimitives";

export default function HostHero() {
  return (
    <section className="px-3 pt-6 pb-8 sm:px-6 sm:pt-10">
      <div className="mx-auto max-w-7xl">
        <BentoCard className="p-8 sm:p-12">
          <StatusPill tone="lime">
            <RocketLaunch size={14} weight="duotone" />
            <span>For Organizers</span>
          </StatusPill>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-[#18181B] sm:text-5xl">
            Host free meetups or full-scale ticketed conferences.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#6B7280]">
            Reusable venues and speaker profiles, multi-track session schedules, 4 volunteer permission levels, and instant Razorpay payouts.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/dashboard/events/new"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#D4F65B] px-6 text-sm font-bold text-[#18181B]"
            >
              <span>Create Event</span>
              <ArrowRight size={15} weight="bold" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex h-12 items-center rounded-full bg-[#18181B] px-6 text-sm font-semibold text-white"
            >
              View Pricing
            </Link>
          </div>
        </BentoCard>
      </div>
    </section>
  );
}
