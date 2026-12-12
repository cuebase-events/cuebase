import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function AttendeeRecordSection() {
  return (
    <section className="border-t border-white/8 bg-[#09090B] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C4F05A] sm:text-xs">
            Your Attendee Record
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#F5F5F0] sm:text-5xl lg:text-6xl">
            Every event you attend,{" "}
            <span className="text-[#92918F]">recorded in one place.</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#92918F] sm:text-lg">
            Keep track of every pass you claim, check your recorded attendance
            after sessions, and download verified certificates whenever they are
            issued.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-12 border-t border-white/8 pt-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col justify-between">
            <div>
              <span className="font-mono text-xs tracking-widest text-[#C4F05A]">
                01 / ATTENDANCE
              </span>
              <h3 className="mt-4 text-2xl font-semibold tracking-tight text-[#F5F5F0] sm:text-3xl">
                View your attendance across every event
              </h3>
              <p className="mt-3.5 text-sm leading-relaxed text-[#92918F] sm:text-base">
                See which events you registered for, confirm when your check-in
                or checkpoint scan was recorded, and keep your active passes
                handy from your phone without digging through emails.
              </p>
            </div>

            <div className="mt-8">
              <Link
                href="/my-events"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#C4F05A] px-6 text-sm font-semibold text-black transition-colors hover:bg-[#A5D94B] hover:text-black sm:w-auto"
              >
                <span>View My Attendance</span>
                <ArrowRight className="h-4 w-4 text-black" />
              </Link>
            </div>
          </div>
          <div className="flex flex-col justify-between border-t border-white/8 pt-10 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-16">
            <div>
              <span className="font-mono text-xs tracking-widest text-[#9878FF]">
                02 / CERTIFICATES
              </span>
              <h3 className="mt-4 text-2xl font-semibold tracking-tight text-[#F5F5F0] sm:text-3xl">
                Download your event certificates
              </h3>
              <p className="mt-3.5 text-sm leading-relaxed text-[#92918F] sm:text-base">
                Once an organizer publishes certificates for an event you
                attended, access and download them directly from your account
                anytime—no follow-ups needed.
              </p>
            </div>

            <div className="mt-8">
              <Link
                href="/certificates"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-white/[0.14] px-6 text-sm font-medium text-[#F5F5F0] transition-colors hover:border-[#9878FF] hover:text-[#9878FF] sm:w-auto"
              >
                <span>Go to Certificates</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}