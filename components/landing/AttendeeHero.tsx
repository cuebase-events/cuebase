"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CalendarBlank,
  CheckCircle,
  MapPin,
  QrCode,
  Ticket,
  UsersThree,
} from "@phosphor-icons/react";
import {
  BentoCard,
  DarkAnchorCard,
  StatusPill,
} from "@/components/ui/BentoPrimitives";

export default function AttendeeHero() {
  return (
    <section className="px-3 pt-6 pb-8 sm:px-6 sm:pt-10">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Wide White Card (Attendee Discovery Focus) */}
        <BentoCard className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6">
          <div>
            <StatusPill tone="lavender">
              <CalendarBlank size={14} weight="duotone" />
              <span>Discover Events &amp; Communities</span>
            </StatusPill>

            <h1 className="mt-5 text-4xl font-bold tracking-tight text-[#18181B] sm:text-5xl">
              Discover events.
              <br />
              Find your people.
            </h1>

            <p className="mt-4 max-w-lg text-base leading-relaxed text-[#6B7280]">
              Explore local meetups, workshops, and conferences happening around you. Join active communities and keep every QR ticket in one place.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/events"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#18181B] px-6 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              <span>Explore Events</span>
              <ArrowUpRight size={16} weight="bold" />
            </Link>

            <Link
              href="/groups"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#D4F65B] px-6 text-sm font-semibold text-[#18181B] transition-opacity hover:opacity-90"
            >
              <UsersThree size={16} weight="duotone" />
              <span>Explore Communities</span>
            </Link>
          </div>
        </BentoCard>

        {/* Center: Stacked Mini-Cards (Attendee Experience) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-1">
          <BentoCard className="flex flex-col justify-between p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Instant Entry
              </span>
              <StatusPill tone="lime">Free &amp; Paid</StatusPill>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold tracking-tight text-[#18181B]">
                1-Tap RSVP
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                Reserve free spots instantly or buy verified tickets via Razorpay with zero hidden attendee fees.
              </p>
            </div>
          </BentoCard>

          <BentoCard className="flex flex-col justify-between p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Your Wallet
              </span>
              <StatusPill tone="lavender">QR + Certs</StatusPill>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold tracking-tight text-[#18181B]">
                Gate Passes
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                High-contrast QR passes built for outdoor gates, plus verified event certificates after check-in.
              </p>
            </div>
          </BentoCard>
        </div>

        {/* Right: Dark Charcoal Anchor Card (Attendee Gate Pass Preview) */}
        <DarkAnchorCard className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-3">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400">
                <Ticket size={15} weight="duotone" className="text-[#D4F65B]" />
                <span>Attendee Pass</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4F65B] px-2.5 py-0.5 text-[11px] font-bold text-[#18181B]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#18181B]" />
                CONFIRMED
              </span>
            </div>

            <div className="mt-6 rounded-2xl bg-white/5 p-4">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#B7B1F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#18181B]">
                  Main Hall · Track A
                </span>
                <QrCode size={22} weight="duotone" className="text-[#D4F65B]" />
              </div>
              <p className="mt-3 text-base font-bold tracking-tight text-white">
                General Admission
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-zinc-400">
                <MapPin size={13} />
                <span>Ready for gate scan</span>
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5 text-zinc-300">
              <CheckCircle size={15} weight="fill" className="text-[#D4F65B]" />
              <span>Instant QR delivery</span>
            </span>
            <Link
              href="/tickets"
              className="font-semibold text-[#D4F65B] hover:underline"
            >
              My Tickets →
            </Link>
          </div>
        </DarkAnchorCard>
      </div>
    </section>
  );
}
