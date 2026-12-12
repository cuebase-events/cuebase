import Link from "next/link";
import { ArrowUpRight, MapPin, Calendar } from "lucide-react";

export interface PublicEvent {
  id: string;
  slug: string;
  title: string;
  dateLabel: string; // e.g., "24 JAN 2027"
  timeLabel?: string; // e.g., "10:00 AM IST"
  venue: string;
  city: string;
  category: string;
  isFree: boolean;
  startingPriceInr?: number;
  spotsRemaining?: number;
}

interface UpcomingEventsSectionProps {
  events?: PublicEvent[];
}

export default function UpcomingEventsSection({
  events = [],
}: UpcomingEventsSectionProps) {
  return (
    <section className="border-t border-white/8 bg-[#09090B] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C4F05A] sm:text-xs">
              Happening Soon
            </p>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#F5F5F0] sm:text-4xl lg:text-5xl">
              Upcoming Events
            </h2>
          </div>

          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-[#F5F5F0] transition-colors hover:text-[#C4F05A] sm:self-auto"
          >
            <span>View all events</span>
            <ArrowUpRight className="h-4 w-4 text-[#C4F05A]" />
          </Link>
        </div>

        {events.length > 0 ? (
          <div className="mt-10 divide-y divide-white/7 border-y border-white/8 sm:mt-14">
            {events.map((event) => (
              <Link
                key={event.id}
                href={`/events/${event.slug}`}
                className="group flex flex-col justify-between gap-5 py-6 transition-colors hover:bg-white/2 sm:py-7 lg:flex-row lg:items-center lg:gap-8 lg:px-4"
              >
                <div className="flex items-center gap-4 lg:w-56 lg:shrink-0 lg:flex-col lg:items-start lg:gap-1.5">
                  <span className="font-mono text-xs font-medium tracking-wider text-[#C4F05A] sm:text-sm">
                    {event.dateLabel}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
                    {event.category}
                  </span>
                </div>

                {/* Title & Venue */}
                <div className="min-w-0 flex-1">
                  <h3 className="text-xl font-semibold tracking-tight text-[#F5F5F0] transition-colors group-hover:text-[#C4F05A] sm:text-2xl">
                    {event.title}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#92918F] sm:text-sm">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#92918F]" />
                      {event.venue}, {event.city}
                    </span>
                    {event.timeLabel && (
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-[#92918F]" />
                        {event.timeLabel}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-6 border-t border-white/6 pt-4 lg:w-56 lg:shrink-0 lg:justify-end lg:border-t-0 lg:pt-0">
                  <div className="text-left lg:text-right">
                    <p className="font-mono text-sm font-semibold text-[#F5F5F0]">
                      {event.isFree
                        ? "Free"
                        : event.startingPriceInr
                        ? `₹${event.startingPriceInr}`
                        : "Paid"}
                    </p>
                    {typeof event.spotsRemaining === "number" && (
                      <p className="mt-0.5 font-mono text-[11px] text-[#92918F]">
                        {event.spotsRemaining > 0
                          ? `${event.spotsRemaining} spots left`
                          : "Sold out"}
                      </p>
                    )}
                  </div>

                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/12 text-[#F5F5F0] transition-all group-hover:border-[#C4F05A] group-hover:bg-[#C4F05A] group-hover:text-black">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-start justify-between gap-6 border-y border-white/8 py-12 sm:mt-14 sm:flex-row sm:items-center">
            <div>
              <p className="text-lg font-medium text-[#F5F5F0]">
                No upcoming events published yet.
              </p>
              <p className="mt-1 text-sm text-[#92918F]">
                New hackathons, workshops, and community meetups appear here as
                soon as organizers go live.
              </p>
            </div>
            <Link
              href="/events"
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-[#C4F05A] px-6 text-sm font-semibold text-black transition-colors hover:bg-[#A5D94B] hover:text-black"
            >
              Explore Archive
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}