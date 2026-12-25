import Link from "next/link";
import { ArrowRight, MapPin, Users } from "lucide-react";
import {
  CrayonDivider,
  CrayonEmptyState,
  CrayonStepSketch,
} from "@/components/crayon/CrayonPrimitives";
import type { GroupOut } from "@/lib/api";

const ORGANIZER_ITEMS = [
  "Create standalone or group events",
  "Manage independent communities",
  "Register attendees with custom questions",
  "Collect payments via Razorpay",
  "Assign granular organizer permissions",
  "Understand community growth & attendance",
];

export default function AttendeeRecordSection({
  groups = [],
}: {
  groups?: GroupOut[];
}) {
  return (
    <>
      {/* C. Find your people */}
      <section className="bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-hand text-lg font-bold text-[#2EC4B6]">
                Find your people
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Communities on Cuebase
              </h2>
            </div>

            <Link
              href="/groups"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7C3AED] hover:underline dark:text-[#9878FF]"
            >
              <span>Explore communities</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {groups.length === 0 ? (
            <div className="mt-10">
              <CrayonEmptyState
                title="No public communities yet"
                description="Start a local meetup, developer club, or hobby circle and invite your first members."
                action={
                  <Link
                    href="/dashboard/groups"
                    className="crayon-btn inline-flex h-11 items-center rounded-lg bg-[#2EC4B6] px-6 text-xs font-semibold text-[#1E1E24]"
                  >
                    Start a Community
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {groups.map((grp) => (
                <Link
                  key={grp.id}
                  href={`/groups/${grp.slug}`}
                  className="crayon-box-sm flex flex-col justify-between rounded-xl bg-background p-5 transition-transform hover:-translate-y-1"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      {grp.logo_url ? (
                        <img
                          src={grp.logo_url}
                          alt={grp.name}
                          className="h-12 w-12 rounded-lg border border-foreground/20 object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-foreground/20 bg-[#EDE9FE] font-display text-base font-bold text-[#7C3AED]">
                          {grp.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#7C3AED] dark:text-[#9878FF]">
                          {grp.category}
                        </p>
                        <h3 className="font-display text-base font-bold text-foreground">
                          {grp.name}
                        </h3>
                      </div>
                    </div>

                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {grp.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3 font-mono text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#FF6B6B]" />
                      {grp.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3 w-3 text-[#2EC4B6]" />
                      {grp.members_count}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <CrayonDivider />

      {/* D. How Cuebase works */}
      <section className="crayon-paper bg-background py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="font-hand text-lg font-bold text-[#FF8C42]">
              Simple by design
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              How Cuebase works
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                step: 1 as const,
                title: "1. Discover something interesting",
                text: "Browse local workshops, tech talks, and hobby groups by city, topic, or format.",
              },
              {
                step: 2 as const,
                title: "2. Join or register in seconds",
                text: "RSVP to free events in one tap or grab a ticket with instant QR pass delivery.",
              },
              {
                step: 3 as const,
                title: "3. Meet people & make things happen",
                text: "Check in at the venue, join group discussions, and stay connected with your community.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-border bg-surface p-6"
              >
                <CrayonStepSketch step={item.step} />
                <h3 className="mt-4 font-display text-lg font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* E. For organizers + G. Final CTA */}
      <section className="border-t border-border bg-surface py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="crayon-box grid grid-cols-1 items-center gap-10 rounded-xl bg-[#FFD166]/25 p-8 lg:grid-cols-12 lg:p-12">
            <div className="lg:col-span-7">
              <p className="font-hand text-lg font-bold text-[#7C3AED] dark:text-[#9878FF]">
                For organizers &amp; community builders
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Everything you need to run great events.
              </h2>
              <ul className="mt-6 grid grid-cols-1 gap-2.5 text-sm font-medium text-foreground sm:grid-cols-2">
                {ORGANIZER_ITEMS.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="h-2 w-2 shrink-0 bg-[#FF6B6B]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-5 lg:items-end">
              <Link
                href="/dashboard"
                className="crayon-btn inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#7C3AED] px-7 text-sm font-semibold text-white"
              >
                <span>Start Organizing</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/pricing"
                className="font-mono text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                Compare Free, Organizer Plus &amp; Network plans →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
