import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function HostHero() {
  return (
    <section className="relative flex min-h-[calc(100svh-5rem)] flex-col justify-between bg-background pt-10 pb-12 sm:pt-20 sm:pb-16 lg:pt-28 lg:pb-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-70 w-full max-w-195 -translate-x-1/2 rounded-xl bg-[#7C3AED]/[0.07] blur-[120px] sm:h-90"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF] sm:text-xs">
          Cuebase for Organizers
        </p>

        <h1 className="mt-4 max-w-5xl text-[40px] leading-[1.04] font-semibold tracking-tight text-foreground sm:mt-6 sm:text-6xl lg:text-[82px] lg:leading-[0.98]">
          Run your event{" "}
          <span className="block text-[#7C3AED] dark:text-[#9878FF]">without the chaos.</span>
        </h1>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:mt-14 lg:grid-cols-12 lg:items-end lg:gap-12">
          <p className="max-w-lg text-[15px] leading-relaxed text-muted-foreground sm:text-lg lg:col-span-6">
            Manage venues and capacity, sell multi-tier tickets with coupon
            codes, run offline QR check-ins across checkpoints, and control
            volunteer access - all from one dashboard.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:col-span-6 lg:justify-end">
            <Link
              href="/dashboard/events/new"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] hover:text-white sm:w-auto"
            >
              <span>Create Your Event</span>
              <ArrowRight className="h-4 w-4 text-white" />
            </Link>

            <Link
              href="#pricing"
              className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-border px-6 text-sm font-medium text-foreground transition-colors hover:border-[#7C3AED]/50 hover:text-[#7C3AED] dark:text-[#9878FF] sm:w-auto"
            >
              See Pricing
            </Link>
          </div>
        </div>
      </div>

      <div className="relative mx-auto mt-14 w-full max-w-7xl px-4 sm:mt-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 divide-y divide-border border-t border-border pt-2 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:pt-8">
          <div className="py-4 sm:py-0 sm:pr-8">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Free Events
            </p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              ₹0{" "}
              <span className="text-xs font-normal text-muted-foreground sm:text-sm">
                platform fee
              </span>
            </p>
          </div>

          <div className="py-4 sm:px-8 sm:py-0">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#7C3AED] dark:text-[#9878FF]">
              Paid Events
            </p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              4%{" "}
              <span className="text-xs font-normal text-muted-foreground sm:text-sm">
                flat (includes 2% gateway)
              </span>
            </p>
          </div>

          <div className="py-4 sm:py-0 sm:pl-8">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#9878FF]">
              Free Event Add-On
            </p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              ₹299{" "}
              <span className="text-xs font-normal text-muted-foreground sm:text-sm">
                offline scan + analytics
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}