"use client";

import Link from "next/link";
import { Check } from "@phosphor-icons/react";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";

export default function HostPricingSection() {
  return (
    <section className="px-3 py-8 sm:px-6">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 md:grid-cols-3">
        <BentoCard className="p-6">
          <StatusPill tone="lime">Free Events</StatusPill>
          <p className="mt-4 text-3xl font-bold text-[#18181B] tabular-nums">
            ₹0
          </p>
          <ul className="mt-4 space-y-2 text-sm text-[#6B7280]">
            <li className="flex items-center gap-2">
              <Check size={15} weight="bold" className="text-[#18181B]" />
              <span>Up to 250 registrations</span>
            </li>
            <li className="flex items-center gap-2">
              <Check size={15} weight="bold" className="text-[#18181B]" />
              <span>Live QR check-in &amp; attendance volunteers</span>
            </li>
          </ul>
        </BentoCard>

        <DarkAnchorCard className="p-6">
          <StatusPill tone="lime">Extension Pack</StatusPill>
          <p className="mt-4 text-3xl font-bold text-white tabular-nums">
            ₹299 <span className="text-sm font-normal text-zinc-400">/ event</span>
          </p>
          <ul className="mt-4 space-y-2 text-sm text-zinc-300">
            <li className="flex items-center gap-2">
              <Check size={15} weight="bold" className="text-[#D4F65B]" />
              <span>Real-time analytics for a free event</span>
            </li>
            <li className="flex items-center gap-2">
              <Check size={15} weight="bold" className="text-[#D4F65B]" />
              <span>Multiple live check-in checkpoints</span>
            </li>
          </ul>
        </DarkAnchorCard>

        <BentoCard className="flex flex-col justify-between p-6">
          <div>
            <StatusPill tone="charcoal">Paid Events</StatusPill>
            <p className="mt-4 text-3xl font-bold text-[#18181B] tabular-nums">
              4% <span className="text-sm font-normal text-[#6B7280]">flat</span>
            </p>
            <p className="mt-2 text-sm text-[#6B7280]">
              Inclusive of 2% Razorpay fee, coupons, multi-tier tickets, and all 4 volunteer roles.
            </p>
          </div>
          <Link
            href="/pricing"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-[#18181B] text-xs font-semibold text-white"
          >
            Compare All Plans
          </Link>
        </BentoCard>
      </div>
    </section>
  );
}
