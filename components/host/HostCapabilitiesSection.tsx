"use client";

import {
  Broadcast,
  Buildings,
  Certificate,
  ChartBar,
  Clock,
  MapPin,
  Microphone,
  QrCode,
  Ticket,
  WifiSlash,
} from "@phosphor-icons/react";
import { BentoCard, StatusPill } from "@/components/ui/BentoPrimitives";

const CAPABILITIES = [
  {
    icon: MapPin,
    title: "Reusable Venues & Rooms",
    tag: "All Plans",
    description:
      "Save venues, rooms, and capacities once and reuse them across standalone or group events.",
  },
  {
    icon: Microphone,
    title: "Speakers & Multi-Track Sessions",
    tag: "All Plans",
    description:
      "Build chronological agendas with speaker lineups, room assignments, and session checkpoints.",
  },
  {
    icon: Ticket,
    title: "Multi-Tier Tickets, Coupons & Refunds",
    tag: "Paid Events",
    description:
      "Early-bird, VIP, and student tiers, promo codes, Razorpay checkout, and automated 30-min refund scheduling.",
  },
  {
    icon: QrCode,
    title: "Live QR Check-In & Checkpoints",
    tag: "Live Sync",
    description:
      "Verify attendees at entry gates, workshops, or meal counters with instant duplicate-scan protection.",
  },
  {
    icon: ChartBar,
    title: "Real-Time Event & Group Analytics",
    tag: "Paid or ₹299 Pack",
    description:
      "Track registration breakdown, net revenue after 4% inclusive fee, check-in velocity, and checkpoint footfall.",
  },
  {
    icon: Buildings,
    title: "Communities & Paid Networks",
    tag: "Groups + Network",
    description:
      "Run independent community groups with inherited event permissions, or manage multiple groups under a paid Network.",
  },
];

const UPCOMING_FEATURES = [
  {
    icon: WifiSlash,
    title: "Offline QR Scanning",
    detail: "Zero-Wi-Fi local sync queue for low-connectivity venues.",
  },
  {
    icon: Certificate,
    title: "Certificate Templates",
    detail: "Automated custom certificate templates after check-in.",
  },
  {
    icon: Broadcast,
    title: "WhatsApp & Email Broadcasts",
    detail: "Scheduled multi-channel announcements to attendees.",
  },
];

export default function HostCapabilitiesSection() {
  return (
    <section className="px-3 py-6 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
            Operations Infrastructure
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
            Everything Cuebase offers organizers
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <BentoCard key={cap.title} className="p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F3F4F6] text-[#18181B]">
                    <Icon size={20} weight="duotone" />
                  </span>
                  <StatusPill tone="lavender">{cap.tag}</StatusPill>
                </div>
                <h3 className="mt-4 text-lg font-bold tracking-tight text-[#18181B]">
                  {cap.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#6B7280]">
                  {cap.description}
                </p>
              </BentoCard>
            );
          })}
        </div>

        {/* Upcoming Roadmap */}
        <BentoCard className="p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock size={18} weight="duotone" />
              <h3 className="text-lg font-bold tracking-tight text-[#18181B]">
                Planned Capabilities
              </h3>
            </div>
            <StatusPill tone="lavender">Upcoming</StatusPill>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {UPCOMING_FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] p-4"
                >
                  <div className="flex items-center justify-between">
                    <Icon size={18} weight="duotone" className="text-[#18181B]" />
                    <StatusPill tone="lavender" className="px-2 py-0.5 text-[10px]">
                      Upcoming
                    </StatusPill>
                  </div>
                  <p className="mt-3 text-sm font-bold text-[#18181B]">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs text-[#6B7280]">{item.detail}</p>
                </div>
              );
            })}
          </div>
        </BentoCard>
      </div>
    </section>
  );
}
