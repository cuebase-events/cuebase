const PAID_ROLES = [
  {
    role: "Attendance",
    detail: "Scan attendee QR passes and verify check-ins at assigned gates.",
  },
  {
    role: "Analytics",
    detail: "Monitor live check-in counts, ticket breakdown, and checkpoint flow.",
  },
  {
    role: "Ticket Management",
    detail: "Manage ticket tiers, availability, and coupon code redemptions.",
  },
  {
    role: "Event Management (Full Access)",
    detail: "Co-manage event settings, venue capacity, certificates, and team roles.",
  },
];

export default function VolunteerPermissionsSection() {
  return (
    <section className="border-t border-border bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF] sm:text-xs">
            Volunteer Access Control
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Give every volunteer{" "}
            <span className="text-muted-foreground">exact permissions.</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Assign scoped access to your on-ground crew instead of sharing a
            single organizer login.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-12 border-t border-border pt-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              Free Events
            </p>
            <h3 className="mt-3 text-2xl font-semibold text-foreground sm:text-3xl">
              Attendance-only volunteer access
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Add gate volunteers strictly for check-in duties while keeping
              event settings and attendee data locked to you.
            </p>

            <div className="mt-8 border-t border-border pt-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-foreground">Attendance</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Check in registered attendees at the venue without exposing
                    editing controls.
                  </p>
                </div>
                <span className="shrink-0 font-mono text-xs text-[#7C3AED] dark:text-[#9878FF]">
                  INCLUDED
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-10 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-16">
            <p className="font-mono text-xs uppercase tracking-widest text-[#7C3AED] dark:text-[#9878FF]">
              Paid Events
            </p>
            <h3 className="mt-3 text-2xl font-semibold text-foreground sm:text-3xl">
              Four granular permission levels
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Delegate operations cleanly across core leads, registration desks,
              and gate volunteers.
            </p>

            <div className="mt-8 divide-y divide-border border-t border-border">
              {PAID_ROLES.map((item) => (
                <div key={item.role} className="py-4">
                  <p className="font-medium text-foreground">{item.role}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}