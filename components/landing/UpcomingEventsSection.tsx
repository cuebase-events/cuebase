import Link from "next/link";
import { ArrowRight, ArrowUpRight, Calendar, MapPin } from "lucide-react";
import { CrayonEmptyState } from "@/components/crayon/CrayonPrimitives";

export interface PublicEvent {
  id: string;
  slug: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  city: string;
  category: string;
  isFree: boolean;
  startingPriceInr?: number;
  spotsRemaining?: number;
  thumbnailPreset?: string;
  thumbnailUrl?: string | null;
}

const CRAYON_ACCENTS = [
  { band: "bg-[#7C3AED] text-white", tag: "text-[#7C3AED] dark:text-[#9878FF]" },
  { band: "bg-[#FF6B6B] text-white", tag: "text-[#FF6B6B]" },
  { band: "bg-[#2EC4B6] text-[#1E1E24]", tag: "text-[#0F766E] dark:text-[#2EC4B6]" },
  { band: "bg-[#FFD166] text-[#1E1E24]", tag: "text-[#B45309] dark:text-[#FFD166]" },
];

export default function UpcomingEventsSection({
  events,
}: {
  events: PublicEvent[];
}) {
  return (
    <section className="border-b border-border bg-background py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-hand text-lg font-bold text-[#7C3AED] dark:text-[#9878FF]">
              Discover what&apos;s happening
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Upcoming Events
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <Link href="/events?format=ONLINE" className="text-muted-foreground hover:text-foreground">
              Online Events
            </Link>
            <Link href="/events?format=IN_PERSON" className="text-muted-foreground hover:text-foreground">
              Local Events
            </Link>
            <Link
              href="/events"
              className="inline-flex items-center gap-1 text-[#7C3AED] hover:underline dark:text-[#9878FF]"
            >
              <span>Browse all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {events.length === 0 ? (
          <div className="mt-10">
            <CrayonEmptyState
              title="No upcoming events published yet"
              description="Host the first meetup, workshop, or watch party — standalone or inside a community."
              action={
                <Link
                  href="/dashboard/events/new"
                  className="crayon-btn inline-flex h-11 items-center rounded-lg bg-[#FF6B6B] px-6 text-xs font-semibold text-white"
                >
                  Create an Event
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((ev, idx) => {
              const accent = CRAYON_ACCENTS[idx % CRAYON_ACCENTS.length];
              return (
                <Link
                  key={ev.id}
                  href={`/events/${ev.slug}`}
                  className="crayon-box-sm group flex flex-col overflow-hidden rounded-xl bg-surface transition-transform duration-150 hover:-translate-y-1"
                >
                  {ev.thumbnailUrl ? (
                    <div className="h-44 w-full overflow-hidden border-b border-foreground/20 bg-muted">
                      <img
                        src={ev.thumbnailUrl}
                        alt={ev.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      className={`flex h-24 w-full items-center justify-between border-b border-foreground/20 px-5 ${accent.band}`}
                    >
                      <span className="font-mono text-xs font-bold uppercase tracking-wider">
                        {ev.dateLabel}
                      </span>
                      <span className="font-mono text-xs font-bold uppercase">
                        {ev.isFree ? "FREE" : "PAID"}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between font-mono text-[11px] font-semibold uppercase tracking-wider">
                        <span className={accent.tag}>{ev.category}</span>
                        <span className="text-muted-foreground">{ev.timeLabel}</span>
                      </div>

                      <h3 className="mt-2 font-display text-xl font-bold leading-snug text-foreground group-hover:text-[#7C3AED] dark:group-hover:text-[#9878FF]">
                        {ev.title}
                      </h3>

                      <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                        <p className="flex items-center gap-1.5 font-mono">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-[#7C3AED]" />
                          <span>{ev.dateLabel}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FF6B6B]" />
                          <span className="truncate">
                            {ev.venue} · {ev.city}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs font-semibold text-foreground">
                      <span>
                        {ev.spotsRemaining != null
                          ? `${ev.spotsRemaining} spots left`
                          : "Open registration"}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-[#7C3AED]" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
