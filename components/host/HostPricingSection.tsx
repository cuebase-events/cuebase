import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

const FREE_FEATURES = [
  "Up to 250 attendee registrations per event",
  "Reusable Venues, Sessions & Speakers management",
  "Live online QR attendance tracking & certificates",
  "Attendance-only volunteer access",
];

const ADDON_FEATURES = [
  "Real-time event & check-in analytics",
  "Multiple live check-in checkpoints",
  "Works with up to 250-cap free events",
  "One-time fee for a single free event",
];

const PAID_FEATURES = [
  "Everything in Free Events and Extension Pack",
  "Includes the 2% Razorpay payment gateway charge—zero hidden cuts",
  "Multi-tier tickets & custom coupon codes",
  "Multiple live attendance checkpoints",
  "Full real-time sales & check-in analytics",
  "All 4 volunteer permission levels (Attendance, Analytics, Tickets, Event Mgmt)",
];

export default function HostPricingSection() {
  return (
    <section
      id="pricing"
      className="border-t border-white/8 bg-[#09090B] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C4F05A] sm:text-xs">
            Transparent Pricing
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#F5F5F0] sm:text-5xl">
            Pay nothing for free events.{" "}
            <span className="text-[#92918F]">4% flat when you sell tickets.</span>
          </h2>
        </div>

        <div className="mt-14 grid grid-cols-1 divide-y divide-white/8 border-y border-white/8 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          <div className="flex flex-col justify-between py-10 lg:pr-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#92918F]">
                Free Events
              </p>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-semibold tracking-tight text-[#F5F5F0] sm:text-5xl">
                  ₹0
                </span>
                <span className="font-mono text-xs text-[#92918F]">
                  / forever
                </span>
              </div>
              <p className="mt-3 text-sm text-[#92918F]">
                Everything required to host campus meetups, workshops, and
                community sessions at zero cost.
              </p>

              <ul className="mt-8 space-y-3.5 border-t border-white/8 pt-6 text-sm text-[#F5F5F0]">
                {FREE_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C4F05A]" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-10">
              <Link
                href="/dashboard/events/new"
                className="inline-flex h-12 w-full items-center justify-center rounded-full border border-white/[0.14] px-6 text-sm font-medium text-[#F5F5F0] transition-colors hover:border-[#C4F05A] hover:text-[#C4F05A]"
              >
                Host a Free Event
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between py-10 lg:px-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#9878FF]">
                Free Event Extension Pack
              </p>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-semibold tracking-tight text-[#F5F5F0] sm:text-5xl">
                  ₹299
                </span>
                <span className="font-mono text-xs text-[#92918F]">
                  / event
                </span>
              </div>
              <p className="mt-3 text-sm text-[#92918F]">
                Unlock Real-Time Analytics and Multiple Live Checkpoints for a
                free event without enabling paid ticketing.
              </p>

              <ul className="mt-8 space-y-3.5 border-t border-white/8 pt-6 text-sm text-[#F5F5F0]">
                {ADDON_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#9878FF]" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-10">
              <Link
                href="/dashboard/events/new"
                className="inline-flex h-12 w-full items-center justify-center rounded-full border border-white/[0.14] px-6 text-sm font-medium text-[#F5F5F0] transition-colors hover:border-[#9878FF] hover:text-[#9878FF]"
              >
                Start Free + Unlock Pack
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between py-10 lg:pl-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#C4F05A]">
                Paid Events
              </p>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-semibold tracking-tight text-[#C4F05A] sm:text-5xl">
                  4%
                </span>
                <span className="font-mono text-xs text-[#92918F]">
                  flat per ticket
                </span>
              </div>
              <p className="mt-3 text-sm text-[#92918F]">
                All-inclusive pricing covering the 2% Razorpay gateway fee and
                every organizer tool on Cuebase.
              </p>

              <ul className="mt-8 space-y-3.5 border-t border-white/8 pt-6 text-sm text-[#F5F5F0]">
                {PAID_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C4F05A]" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-10">
              <Link
                href="/dashboard/events/new"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#C4F05A] px-6 text-sm font-semibold text-black transition-colors hover:bg-[#A5D94B] hover:text-black"
              >
                <span>Create Paid Event</span>
                <ArrowRight className="h-4 w-4 text-black" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
