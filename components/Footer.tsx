import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const FOOTER_LINKS = [
  { label: "Browse Events", href: "/events" },
  { label: "My Events", href: "/my-events" },
  { label: "Certificates", href: "/certificates" },
  { label: "About", href: "/about" },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/8 bg-[#09090B] pt-14 pb-12 sm:pt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          <div className="max-w-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight text-[#F5F5F0]"
            >
              <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#C4F05A]" />
              <span>Cuebase</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#92918F]">
              Find live events, register for free or paid passes, track your
              attendance, and access your certificates in one place.
            </p>
          </div>

          <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-12">
            <nav className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:gap-8">
              {FOOTER_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm text-[#92918F] transition-colors hover:text-[#F5F5F0]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <Link
              href="/host"
              className="group inline-flex h-11 items-center justify-center gap-1.5 self-start rounded-full bg-[#C4F05A] px-5 text-sm font-semibold text-black transition-colors hover:bg-[#A5D94B] hover:text-black sm:self-auto"
            >
              <span>Host Event</span>
              <ArrowUpRight className="h-4 w-4 text-black transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/8 pt-6 text-xs text-[#92918F] sm:flex-row sm:items-center">
          <p className="font-mono">© 2026 Cuebase. All rights reserved.</p>
          <p className="font-mono text-[#92918F]/80">
            Built for attendees &amp; live event check-ins
          </p>
        </div>
      </div>
    </footer>
  );
}
