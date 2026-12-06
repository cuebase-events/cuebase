const capabilities = [
  {
    number: "01",
    title: "Create",
    description:
      "Launch event pages, manage registrations, sell tickets and collect payments. Everything starts in one place.",
    detail: "EVENT CREATION & TICKETING",
  },
  {
    number: "02",
    title: "Operate",
    description:
      "Manage attendees, coordinate teams, verify entries and run every moving part of your event.",
    detail: "EVENT OPERATIONS",
  },
  {
    number: "03",
    title: "Scale",
    description:
      "Build repeatable workflows, understand your performance and grow without adding operational complexity.",
    detail: "INFRASTRUCTURE & ANALYTICS",
  },
];

export default function Home() {
  return (
    <main className="overflow-hidden bg-[#09090b] text-[#f5f5f0]">
      <header className="relative z-20 mx-auto flex h-[84px] max-w-[1600px] items-center justify-between px-7 md:px-14">
        <a href="/" className="text-[25px] font-bold tracking-[-1.8px]">
          cuebase<span className="text-[#c4f05a]">.</span>
        </a>

        <nav className="hidden items-center gap-10 text-[13px] text-zinc-400 md:flex">
          <a href="#platform" className="transition-colors hover:text-white">
            Platform
          </a>
          <a href="#pricing" className="transition-colors hover:text-white">
            Pricing
          </a>
        </nav>
      </header>

      <section className="relative flex min-h-[780px] flex-col justify-center px-7 pb-32 md:min-h-[850px] md:px-14">
        <div className="pointer-events-none absolute -right-48 top-12 h-[700px] w-[700px] rounded-full border border-[#c4f05a]/[0.07]" />
        <div className="pointer-events-none absolute -right-24 top-36 h-[500px] w-[500px] rounded-full border border-[#c4f05a]/[0.06]" />
        <div className="pointer-events-none absolute right-0 top-1/2 h-[450px] w-[450px] -translate-y-1/2 rounded-full bg-[#c4f05a]/[0.035] blur-[120px]" />

        <div className="relative mx-auto w-full max-w-[1450px]">
          <p className="mb-10 text-[11px] font-semibold tracking-[0.3em] text-[#c4f05a]">
            THE EVENT INFRASTRUCTURE PLATFORM
          </p>

          <h1 className="max-w-[1100px] text-[clamp(4rem,10vw,9.5rem)] font-semibold leading-[0.94] tracking-[-0.085em]">
            Make events
            <br />
            <span className="text-[#c4f05a]">happen.</span>
          </h1>

          <div className="mt-14 flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <p className="max-w-[470px] text-[16px] leading-8 text-zinc-400 md:text-lg">
              Everything behind a great event, finally working together.
              Create, manage and scale events with infrastructure designed
              around the people who make them happen.
            </p>

            <a
              href="#platform"
              className="group flex w-fit items-center gap-5 border-b border-[#c4f05a]/50 pb-3 text-sm font-medium transition-colors hover:border-[#c4f05a] hover:text-[#c4f05a]"
            >
              Discover Cuebase
              <span className="text-[#c4f05a] transition-transform group-hover:translate-x-2">
                →
              </span>
            </a>
          </div>
        </div>

        <div className="absolute bottom-0 left-7 right-7 border-t border-white/10 md:left-14 md:right-14">
          <div className="mx-auto flex max-w-[1450px] justify-between py-5 text-[10px] tracking-[0.2em] text-zinc-600">
            <span>BUILT FOR EVERY KIND OF EVENT</span>
            <span>01 / INTRODUCTION</span>
          </div>
        </div>
      </section>

      <section className="relative bg-[#c4f05a] px-7 py-32 text-[#101109] md:px-14 md:py-44">
        <div className="mx-auto max-w-[1450px]">
          <p className="mb-12 text-[11px] font-bold tracking-[0.3em]">
            THE PROBLEM WE'RE SOLVING
          </p>

          <h2 className="max-w-[1200px] text-[clamp(3.5rem,8vw,8rem)] font-semibold leading-[0.98] tracking-[-0.08em]">
            Too many tools.
            <br />
            Too many fees.
            <br />
            Too much complexity.
          </h2>

          <div className="mt-20 flex flex-col justify-between gap-8 border-t border-black/20 pt-8 md:flex-row">
            <p className="max-w-[500px] text-[15px] leading-8 text-black/65">
              Organizing an event is already complicated enough. Your
              infrastructure shouldn't make it harder. We believe the
              technology powering events should be simpler, more connected
              and significantly more affordable.
            </p>

            <span className="text-[11px] font-bold tracking-[0.2em]">
              THERE'S A BETTER WAY. ↗
            </span>
          </div>
        </div>
      </section>

      <section
        id="platform"
        className="relative px-7 py-32 md:px-14 md:py-44"
      >
        <div className="mx-auto max-w-[1450px]">
          <div className="mb-24">
            <p className="mb-8 text-[11px] font-semibold tracking-[0.3em] text-[#c4f05a]">
              THE CUEBASE PLATFORM
            </p>

            <h2 className="max-w-[1000px] text-[clamp(3.5rem,7vw,7rem)] font-semibold leading-[1] tracking-[-0.075em]">
              One platform.
              <br />
              <span className="text-zinc-500">Every moving part.</span>
            </h2>
          </div>

          <div className="border-t border-white/10">
            {capabilities.map((item) => (
              <article
                key={item.number}
                className="grid gap-8 border-b border-white/10 py-12 transition-colors hover:bg-white/[0.015] md:grid-cols-[100px_1fr_1fr] md:items-start md:gap-12 md:py-16"
              >
                <span className="font-mono text-sm text-[#c4f05a]">
                  {item.number}
                </span>

                <div>
                  <h3 className="text-4xl font-medium tracking-[-0.055em] md:text-6xl">
                    {item.title}
                  </h3>
                  <p className="mt-5 text-[10px] font-semibold tracking-[0.2em] text-zinc-600">
                    {item.detail}
                  </p>
                </div>

                <p className="max-w-[400px] text-[15px] leading-8 text-zinc-400 md:justify-self-end">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="pricing"
        className="relative overflow-hidden bg-[#15161a] px-7 py-32 md:px-14 md:py-44"
      >
        <div className="pointer-events-none absolute -right-40 top-[-200px] h-[650px] w-[650px] rounded-full border border-[#c4f05a]/10" />
        <div className="pointer-events-none absolute -right-10 top-[-100px] h-[450px] w-[450px] rounded-full border border-[#c4f05a]/10" />

        <div className="relative mx-auto max-w-[1450px]">
          <p className="mb-10 text-[11px] font-semibold tracking-[0.3em] text-[#c4f05a]">
            A BETTER ECONOMY FOR EVENTS
          </p>

          <h2 className="max-w-[1050px] text-[clamp(3.5rem,8vw,8rem)] font-semibold leading-[0.98] tracking-[-0.08em]">
            Your revenue.
            <br />
            Your hard work.
            <br />
            <span className="text-[#c4f05a]">Keep more of it.</span>
          </h2>

          <div className="mt-16 grid gap-12 border-t border-white/10 pt-10 md:grid-cols-2">
            <p className="max-w-[470px] text-[15px] leading-8 text-zinc-400">
              Traditional event platforms can make organizers pay more than
              they should. We're taking a different approach with transparent
              pricing and exceptionally low platform fees.
            </p>

            <div className="md:justify-self-end">
              <p className="text-2xl font-medium tracking-tight">
                Less overhead.
                <br />
                <span className="text-zinc-500">More possibilities.</span>
              </p>
              <p className="mt-5 text-[11px] tracking-[0.15em] text-[#c4f05a]">
                PRICING THAT PUTS ORGANIZERS FIRST.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative px-7 py-36 md:px-14 md:py-52">
        <div className="mx-auto max-w-[1450px]">
          <p className="mb-10 text-[11px] font-semibold tracking-[0.3em] text-[#c4f05a]">
            SOMETHING IS TAKING SHAPE
          </p>

          <h2 className="max-w-[1200px] text-[clamp(4rem,10vw,10rem)] font-semibold leading-[0.92] tracking-[-0.085em]">
            The next
            <br />
            era of events
            <br />
            <span className="text-[#c4f05a]">starts here.</span>
          </h2>

          <div className="mt-16 flex flex-col justify-between gap-10 border-t border-white/10 pt-8 md:flex-row md:items-end">
            <p className="max-w-[440px] text-[15px] leading-8 text-zinc-400">
              We're building something better for organizers, communities
              and businesses. Cuebase is coming soon.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 px-7 py-9 md:px-14">
        <div className="mx-auto flex max-w-[1450px] flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <a href="/" className="text-2xl font-bold tracking-[-1.5px]">
            cuebase<span className="text-[#c4f05a]">.</span>
          </a>

          <p className="text-xs text-zinc-600">
            © 2026 Cuebase. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}