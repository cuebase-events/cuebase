import Link from "next/link";
import { ArrowRight } from "lucide-react";

const PILLARS = [
  {
    index: "01 / TICKETS",
    accent: "text-[#C4F05A]",
    title: "Your passes, always on hand",
    body: "Open My Events on your phone for instant QR entry—no searching through emails at the door.",
    cta: "Open My Events",
    href: "/my-events",
    primary: true,
  },
  {
    index: "02 / SCHEDULES",
    accent: "text-[#C4F05A]",
    title: "Full agendas & speaker lineups",
    body: "Browse session tracks, room locations, and speaker bios before you arrive so you never miss a talk.",
    cta: "Browse Events",
    href: "/events",
    primary: false,
  },
  {
    index: "03 / CERTIFICATES",
    accent: "text-[#9878FF]",
    title: "Downloadable certificates",
    body: "Keep a verified record of every workshop, hackathon, and conference you attend in one place.",
    cta: "View Certificates",
    href: "/certificates",
    primary: false,
  },
];

export default function AttendeeRecordSection() {
  return (
    <section className="border-t border-white/8 bg-[#09090B] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C4F05A] sm:text-xs">
            Your Event Passbook
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#F5F5F0] sm:text-5xl">
            From registration to certificate,{" "}
            <span className="text-[#92918F]">all in one account.</span>
          </h2>
        </div>

        <div className="mt-14 grid grid-cols-1 divide-y divide-white/8 border-y border-white/8 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {PILLARS.map((item) => (
            <div
              key={item.index}
              className="flex flex-col justify-between py-10 lg:px-8 lg:first:pl-0 lg:last:pr-0"
            >
              <div>
                <span className={`font-mono text-xs tracking-widest ${item.accent}`}>
                  {item.index}
                </span>
                <h3 className="mt-4 text-2xl font-semibold tracking-tight text-[#F5F5F0]">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#92918F]">
                  {item.body}
                </p>
              </div>

              <div className="mt-8">
                <Link
                  href={item.href}
                  className={
                    item.primary
                      ? "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#C4F05A] px-6 text-sm font-semibold text-black transition-colors hover:bg-[#A5D94B] hover:text-black sm:w-auto"
                      : "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white/[0.14] px-6 text-sm font-medium text-[#F5F5F0] transition-colors hover:border-[#C4F05A] hover:text-[#C4F05A] sm:w-auto"
                  }
                >
                  <span>{item.cta}</span>
                  <ArrowRight
                    className={`h-4 w-4 ${item.primary ? "text-black" : ""}`}
                  />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
