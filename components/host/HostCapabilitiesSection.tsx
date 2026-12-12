const CAPABILITIES = [
  {
    number: "01",
    title: "Venue & Capacity Management",
    tag: "Included in all events",
    accent: "text-[#C4F05A]",
    description:
      "Configure venue details, set hard registration caps, and automatically close entries when seats fill up-preventing overbooking before event day.",
  },
  {
    number: "02",
    title: "Multi-Tier Tickets & Coupon Codes",
    tag: "Paid events",
    accent: "text-[#C4F05A]",
    description:
      "Create early-bird, student, or VIP ticket tiers with independent pricing and quantities, plus custom promo codes for partner communities and sponsors.",
  },
  {
    number: "03",
    title: "Multiple Checkpoints & Offline QR Scanning",
    tag: "Paid events or ₹299 add-on",
    accent: "text-[#9878FF]",
    description:
      "Scan attendee QR passes across entry gates, workshop rooms, or meal counters - even when venue Wi-Fi drops, syncing automatically once back online.",
  },
  {
    number: "04",
    title: "Real-Time Registration & Check-In Analytics",
    tag: "Paid events or ₹299 add-on",
    accent: "text-[#9878FF]",
    description:
      "Track ticket sales, coupon redemptions, checkpoint footfall, and live check-in rates in real time while your event is underway.",
  },
];

export default function HostCapabilitiesSection() {
  return (
    <section className="border-t border-white/8 bg-[#09090B] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C4F05A] sm:text-xs">
            Operations Infrastructure
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#F5F5F0] sm:text-5xl">
            Built for event day,{" "}
            <span className="text-[#92918F]">not just registration forms.</span>
          </h2>
        </div>

        <div className="mt-12 divide-y divide-white/8 border-y border-white/8 sm:mt-16">
          {CAPABILITIES.map((item) => (
            <div
              key={item.number}
              className="grid grid-cols-1 gap-4 py-8 sm:py-10 lg:grid-cols-12 lg:items-start lg:gap-8"
            >
              <div className="flex items-center justify-between lg:col-span-3 lg:flex-col lg:items-start lg:gap-2">
                <span className="font-mono text-xs text-[#92918F]">
                  {item.number}
                </span>
                <span
                  className={`font-mono text-[11px] uppercase tracking-wider ${item.accent}`}
                >
                  {item.tag}
                </span>
              </div>

              <h3 className="text-xl font-semibold tracking-tight text-[#F5F5F0] sm:text-2xl lg:col-span-4">
                {item.title}
              </h3>

              <p className="text-sm leading-relaxed text-[#92918F] sm:text-base lg:col-span-5">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}