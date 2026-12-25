import Link from "next/link";

export default function Footer() {
  return (
    <footer className="crayon-paper border-t-2 border-foreground/15 bg-background py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="crayon-box-sm flex h-8 w-8 items-center justify-center rounded-lg bg-[#7C3AED] font-display text-sm font-bold text-white">
                C
              </span>
              <span className="font-display text-xl font-bold tracking-tight text-foreground">
                cuebase
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Discover events, find your people, and build communities around the things you love.
            </p>
            <p className="mt-4 font-hand text-base font-bold text-[#FF6B6B]">
              Made for real gatherings.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
                Discover
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li><Link href="/events" className="hover:text-foreground">Explore Events</Link></li>
                <li><Link href="/groups" className="hover:text-foreground">Discover Groups</Link></li>
                <li><Link href="/pricing" className="hover:text-foreground">Pricing</Link></li>
                <li><Link href="/about" className="hover:text-foreground">About Cuebase</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
                Organize
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li><Link href="/dashboard/events/new" className="hover:text-foreground">Create an Event</Link></li>
                <li><Link href="/dashboard/groups" className="hover:text-foreground">Create a Group</Link></li>
                <li><Link href="/dashboard/network" className="hover:text-foreground">Network Console</Link></li>
                <li><Link href="/dashboard" className="hover:text-foreground">Organizer Workspace</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
                Legal &amp; Support
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li><Link href="/terms" className="hover:text-foreground">Terms and Conditions</Link></li>
                <li><Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link></li>
                <li><Link href="/refund-policy" className="hover:text-foreground">Return and Refund Policy</Link></li>
                <li><Link href="/about#contact" className="hover:text-foreground">Contact</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-border pt-6 font-mono text-xs text-muted-foreground sm:flex-row sm:items-center">
          <span>© 2026 Cuebase.</span>
          <div className="flex items-center gap-4">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-foreground">GitHub</a>
            <a href="https://x.com" target="_blank" rel="noreferrer" className="hover:text-foreground">X</a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-foreground">LinkedIn</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
