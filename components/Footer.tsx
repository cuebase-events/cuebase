"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarBlank } from "@phosphor-icons/react";

function FooterInner() {
  const pathname = usePathname();
  if (pathname?.startsWith("/dashboard")) {
    return null;
  }

  return (
    <footer className="mt-16 px-3 pb-6 sm:px-6">
      <div className="mx-auto max-w-7xl rounded-3xl bg-[#18181B] px-6 py-10 text-white sm:px-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D4F65B] text-[#18181B]">
                <CalendarBlank size={16} weight="duotone" />
              </span>
              <span className="text-lg font-bold tracking-tight">Cuebase</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-400">
              Event discovery, ticketing, and live on-ground check-in infrastructure for communities and organizers.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 text-sm sm:grid-cols-3 md:col-span-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Platform
              </p>
              <ul className="mt-3 space-y-2 text-zinc-300">
                <li>
                  <Link href="/events" className="hover:text-white">
                    Explore Events
                  </Link>
                </li>
                <li>
                  <Link href="/groups" className="hover:text-white">
                    Communities
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-white">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/tickets" className="hover:text-white">
                    My Tickets
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Organizers
              </p>
              <ul className="mt-3 space-y-2 text-zinc-300">
                <li>
                  <Link href="/dashboard" className="hover:text-white">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/events/new" className="hover:text-white">
                    Host Event
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/groups" className="hover:text-white">
                    Manage Groups
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-white">
                    About
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Legal
              </p>
              <ul className="mt-3 space-y-2 text-zinc-300">
                <li>
                  <Link href="/terms" className="hover:text-white">
                    Terms
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-white">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/refund-policy" className="hover:text-white">
                    Refund Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <span className="tabular-nums">© 2026 Cuebase. All rights reserved.</span>
          <span>Built for live events &amp; communities.</span>
        </div>
      </div>
    </footer>
  );
}

export default function Footer() {
  return (
    <Suspense fallback={null}>
      <FooterInner />
    </Suspense>
  );
}
