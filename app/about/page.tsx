import Link from "next/link";
import {
  ArrowRight,
  Broadcast,
  CalendarBlank,
  Certificate,
  CheckCircle,
  Clock,
  WifiSlash,
} from "@phosphor-icons/react/dist/ssr";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";

export default function AboutPage() {
  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl space-y-6">
        <BentoCard className="p-8 sm:p-10">
          <StatusPill tone="lavender">
            <CalendarBlank size={14} weight="duotone" />
            <span>About Cuebase</span>
          </StatusPill>
          <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight text-[#18181B] sm:text-5xl">
            Event discovery &amp; live operations built without SaaS bloat.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#6B7280]">
            Cuebase connects attendees, community groups, and event organizers in one high-contrast platform—covering ticketing, reusable venues &amp; speakers, multi-track sessions, and real-time QR check-ins.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/events"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#18181B] px-6 text-xs font-semibold text-white"
            >
              <span>Explore Events</span>
              <ArrowRight size={14} weight="bold" />
            </Link>
            <Link
              href="/host"
              className="inline-flex h-11 items-center rounded-full bg-[#D4F65B] px-6 text-xs font-semibold text-[#18181B]"
            >
              Host an Event
            </Link>
          </div>
        </BentoCard>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <BentoCard className="p-6">
            <StatusPill tone="lime">Free Events</StatusPill>
            <p className="mt-4 text-3xl font-bold text-[#18181B] tabular-nums">
              ₹0 / event
            </p>
            <p className="mt-2 text-sm text-[#6B7280]">
              Up to <strong className="text-[#18181B] tabular-nums">250</strong> attendee registrations, live QR check-in, and attendance-only volunteers.
            </p>
          </BentoCard>

          <DarkAnchorCard className="p-6">
            <StatusPill tone="lime">Extension Pack</StatusPill>
            <p className="mt-4 text-3xl font-bold text-white tabular-nums">
              ₹299 / event
            </p>
            <p className="mt-2 text-sm text-zinc-400">
              One-time add-on for free events unlocking real-time analytics and multiple live check-in checkpoints.
            </p>
          </DarkAnchorCard>

          <BentoCard className="p-6">
            <StatusPill tone="charcoal">Paid Events</StatusPill>
            <p className="mt-4 text-3xl font-bold text-[#18181B] tabular-nums">
              4% flat
            </p>
            <p className="mt-2 text-sm text-[#6B7280]">
              All-inclusive fee per paid ticket covering the <strong className="text-[#18181B] tabular-nums">2%</strong> Razorpay gateway fee.
            </p>
          </BentoCard>
        </div>

        <BentoCard className="p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock size={18} weight="duotone" />
              <h2 className="text-lg font-bold tracking-tight text-[#18181B]">
                Upcoming Roadmap
              </h2>
            </div>
            <StatusPill tone="lavender">Upcoming</StatusPill>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { icon: WifiSlash, title: "Offline QR Scanning", desc: "Zero-Wi-Fi gate check-in sync queue." },
              { icon: Certificate, title: "Certificate Templates", desc: "Automated custom certificate generation." },
              { icon: Broadcast, title: "WhatsApp & Email Broadcasts", desc: "Scheduled multi-channel attendee updates." },
            ].map((item) => {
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
                  <p className="mt-3 text-sm font-bold text-[#18181B]">{item.title}</p>
                  <p className="mt-1 text-xs text-[#6B7280]">{item.desc}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-6 flex items-center gap-2 text-xs text-[#6B7280]">
            <CheckCircle size={15} weight="fill" className="text-[#18181B]" />
            <span>All active check-ins and registrations run live against FastAPI.</span>
          </div>
        </BentoCard>
      </div>
    </div>
  );
}
