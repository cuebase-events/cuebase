const CAPABILITIES = [
  {
    number: "01",
    title: "Reusable Venues, Rooms, Speakers & Sessions",
    tag: "Included in all events",
    accent: "text-[#7C3AED] dark:text-[#9878FF]",
    description:
      "Maintain your organizer venue and speaker libraries, build chronological multi-track session schedules, and enforce hard capacity limits automatically.",
  },
  {
    number: "02",
    title: "Multi-Tier Tickets & Coupon Codes",
    tag: "Paid events",
    accent: "text-[#7C3AED] dark:text-[#9878FF]",
    description:
      "Create early-bird, student, or VIP ticket tiers with independent pricing and quantities, plus custom promo codes for partner communities and sponsors.",
  },
  {
    number: "03",
    title: "Multiple Live Checkpoints & QR Check-In",
    tag: "Paid events or ₹299 pack",
    accent: "text-[#9878FF]",
    description:
      "Scan attendee QR passes live across entry gates, workshop rooms, or meal counters with instant duplicate-scan protection.",
  },
  {
    number: "04",
    title: "Real-Time Registration & Check-In Analytics",
    tag: "Paid events or ₹299 pack",
    accent: "text-[#9878FF]",
    description:
      "Track ticket sales, coupon redemptions, checkpoint footfall, and live check-in rates in real time while your event is underway.",
  },
];

const UPCOMING_FEATURES = [
  {
    title: "Offline QR Scanning",
    detail: "Zero-Wi-Fi local sync queue for low-connectivity venues.",
  },
  {
    title: "Automated Certificate Templates",
    detail: "Visual template builder with scheduled post-event issuance.",
  },
  {
    title: "WhatsApp & Email Broadcasts",
    detail: "Direct schedule alerts and reminders to registered attendees.",
  },
];

export default function HostCapabilitiesSection() {
  return (
    <section className="border-t border-border bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF] sm:text-xs">
            Operations Infrastructure
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Built for event day,{" "}
            <span className="text-muted-foreground">not just registration forms.</span>
          </h2>
        </div>

        <div className="mt-12 divide-y divide-border border-y border-border sm:mt-16">
          {CAPABILITIES.map((item) => (
            <div
              key={item.number}
              className="grid grid-cols-1 gap-4 py-8 sm:py-10 lg:grid-cols-12 lg:items-start lg:gap-8"
            >
              <div className="flex items-center justify-between lg:col-span-3 lg:flex-col lg:items-start lg:gap-2">
                <span className="font-mono text-xs text-muted-foreground">
                  {item.number}
                </span>
                <span
                  className={`font-mono text-[11px] uppercase tracking-wider ${item.accent}`}
                >
                  {item.tag}
                </span>
              </div>

              <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl lg:col-span-4">
                {item.title}
              </h3>

              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base lg:col-span-5">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-14 border-t border-border pt-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9878FF]">
            On the Roadmap
          </p>
          <div className="mt-6 grid grid-cols-1 divide-y divide-border border-y border-border md:grid-cols-3 md:divide-x md:divide-y-0">
            {UPCOMING_FEATURES.map((feat) => (
              <div key={feat.title} className="py-6 md:px-6 md:first:pl-0 md:last:pr-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-medium text-foreground">
                    {feat.title}
                  </h3>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-[#9878FF]">
                    UPCOMING
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{feat.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
