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
      className="border-t border-border bg-background py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF] sm:text-xs">
            Transparent Pricing
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Pay nothing for free events.{" "}
            <span className="text-muted-foreground">4% flat when you sell tickets.</span>
          </h2>
        </div>

        <div className="mt-14 grid grid-cols-1 divide-y divide-border border-y border-border lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          <div className="flex flex-col justify-between py-10 lg:pr-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                Free Events
              </p>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                  ₹0
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  / forever
                </span>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                Everything required to host campus meetups, workshops, and
                community sessions at zero cost.
              </p>

              <ul className="mt-8 space-y-3.5 border-t border-border pt-6 text-sm text-foreground">
                {FREE_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED] dark:text-[#9878FF]" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-10">
              <Link
                href="/dashboard/events/new"
                className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-border px-6 text-sm font-medium text-foreground transition-colors hover:border-[#7C3AED] hover:text-[#7C3AED] dark:text-[#9878FF]"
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
                <span className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                  ₹299
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  / event
                </span>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                Unlock Real-Time Analytics and Multiple Live Checkpoints for a
                free event without enabling paid ticketing.
              </p>

              <ul className="mt-8 space-y-3.5 border-t border-border pt-6 text-sm text-foreground">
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
                className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-border px-6 text-sm font-medium text-foreground transition-colors hover:border-[#9878FF] hover:text-[#9878FF]"
              >
                Start Free + Unlock Pack
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between py-10 lg:pl-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#7C3AED] dark:text-[#9878FF]">
                Paid Events
              </p>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-semibold tracking-tight text-[#7C3AED] dark:text-[#9878FF] sm:text-5xl">
                  4%
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  flat per ticket
                </span>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                All-inclusive pricing covering the 2% Razorpay gateway fee and
                every organizer tool on Cuebase.
              </p>

              <ul className="mt-8 space-y-3.5 border-t border-border pt-6 text-sm text-foreground">
                {PAID_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED] dark:text-[#9878FF]" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-10">
              <Link
                href="/dashboard/events/new"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] hover:text-white"
              >
                <span>Create Paid Event</span>
                <ArrowRight className="h-4 w-4 text-white" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
