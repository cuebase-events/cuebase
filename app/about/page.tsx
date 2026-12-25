import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About Cuebase",
  description:
    "Learn about Cuebase, our transparent event pricing, and upcoming platform capabilities.",
};

const UPCOMING_ROADMAP = [
  {
    title: "Offline QR Scanning",
    description:
      "Zero-Wi-Fi local queue for entry gates and workshop rooms with automatic reconciliation once connectivity returns.",
  },
  {
    title: "Automated Certificate Templates",
    description:
      "Custom visual certificate designer with dynamic attendee variables, organizer signatures, and scheduled post-event dispatch.",
  },
  {
    title: "WhatsApp & Email Broadcasts",
    description:
      "Targeted event reminders, schedule updates, and gate announcements delivered directly to registered attendees.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-background">
      <section className="mx-auto max-w-7xl px-4 pt-14 pb-16 sm:px-6 sm:pt-24 sm:pb-24 lg:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF] sm:text-xs">
          About Cuebase
        </p>
        <h1 className="mt-3 max-w-4xl text-4xl font-semibold tracking-tight text-foreground sm:text-6xl">
          The infrastructure behind{" "}
          <span className="text-muted-foreground">high-signal live events.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Cuebase is built for organizers, campus communities, and conference
          teams who want fast registrations, transparent ticketing, structured
          schedules, and live online QR check-ins without bloated SaaS overhead.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            href="/events"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] hover:text-white"
          >
            <span>Browse Events</span>
            <ArrowUpRight className="h-4 w-4 text-white" />
          </Link>
          <Link
            href="/host"
            className="inline-flex h-12 items-center justify-center rounded-xl border border-border px-6 text-sm font-medium text-foreground transition-colors hover:border-[#7C3AED] hover:text-[#7C3AED] dark:text-[#9878FF]"
          >
            Host an Event
          </Link>
        </div>
      </section>

      <section className="border-t border-border py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF] sm:text-xs">
            Transparent Pricing
          </p>
          <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Simple, predictable economics.
          </h2>

          <div className="mt-12 grid grid-cols-1 divide-y divide-border border-y border-border md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="py-8 md:pr-8">
              <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                Free Events
              </p>
              <p className="mt-3 text-4xl font-semibold text-foreground">₹0</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Up to 250 attendee registrations, reusable venues &amp; speakers,
                session schedules, live QR check-in, and attendance-only
                volunteer access.
              </p>
            </div>

            <div className="py-8 md:px-8">
              <p className="font-mono text-xs uppercase tracking-widest text-[#9878FF]">
                Free Event Extension Pack
              </p>
              <p className="mt-3 text-4xl font-semibold text-foreground">₹299</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Optional one-time add-on per free event unlocking Real-Time
                Analytics and Multiple Live Checkpoints without paid ticketing.
              </p>
            </div>

            <div className="py-8 md:pl-8">
              <p className="font-mono text-xs uppercase tracking-widest text-[#7C3AED] dark:text-[#9878FF]">
                Paid Events
              </p>
              <p className="mt-3 text-4xl font-semibold text-[#7C3AED] dark:text-[#9878FF]">4%</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Flat all-inclusive fee per ticket covering the 2% Razorpay
                gateway charge, multi-tier tickets, coupons, analytics, and all
                4 volunteer permission levels.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9878FF] sm:text-xs">
            Roadmap
          </p>
          <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Upcoming Capabilities
          </h2>

          <div className="mt-10 divide-y divide-border border-y border-border">
            {UPCOMING_ROADMAP.map((item) => (
              <div
                key={item.title}
                className="flex flex-col justify-between gap-4 py-7 sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-xs uppercase tracking-widest text-[#9878FF]">
                  UPCOMING
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
