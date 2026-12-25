"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Settings,
  Sun,
  Ticket,
  User,
  X,
} from "lucide-react";
import { useAuth, useTheme } from "@/components/Providers";

const NAV_LINKS = [
  { label: "Explore", href: "/events" },
  { label: "Communities", href: "/groups" },
  { label: "Pricing", href: "/pricing" },
  { label: "Create Group", href: "/dashboard/groups" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const initials =
    (user?.displayName || user?.email || "C")
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "C";

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        scrolled
          ? "border-border bg-background/90 backdrop-blur-md"
          : "border-border/70 bg-background/80 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#7C3AED] font-display text-base font-bold text-white transition-transform duration-200 group-hover:-rotate-3">
            C
          </span>
          <span className="font-display text-xl font-bold tracking-tight text-foreground">
            cuebase
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors ${
                  active
                    ? "text-[#7C3AED] dark:text-[#9878FF]"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:text-foreground"
          >
            {mounted && theme === "dark" ? (
              <Sun className="h-4 w-4 text-[#FACC15]" />
            ) : (
              <Moon className="h-4 w-4 text-[#7C3AED]" />
            )}
          </button>

          <Link
            href="/dashboard/events/new"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#FF6B5B] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#f25a49]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Host Event</span>
          </Link>

          {!mounted || loading ? (
            <div className="h-9 w-24 animate-pulse rounded-lg bg-muted" />
          ) : user ? (
            <div className="flex items-center gap-2" ref={dropdownRef}>
              <Link
                href="/notifications"
                aria-label="Notifications"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:text-foreground"
              >
                <Bell className="h-4 w-4" />
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex h-9 items-center gap-2 rounded-lg border border-border bg-surface py-1 pr-3 pl-1.5 text-xs font-medium text-foreground transition-colors hover:border-[#7C3AED]/50"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#7C3AED] font-mono text-[11px] font-semibold text-white">
                    {initials}
                  </span>
                  <span className="max-w-[110px] truncate">
                    {user.displayName || user.email}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-border bg-surface p-1.5 shadow-xl">
                    <Link
                      href="/my-events"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground hover:bg-muted"
                    >
                      <Ticket className="h-4 w-4 text-[#7C3AED]" />
                      <span>My Events &amp; Tickets</span>
                    </Link>
                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground hover:bg-muted"
                    >
                      <LayoutDashboard className="h-4 w-4 text-[#FF6B5B]" />
                      <span>Organizer Console</span>
                    </Link>
                    {user.username && (
                      <Link
                        href={`/u/${user.username}`}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground hover:bg-muted"
                      >
                        <User className="h-4 w-4 text-[#34D399]" />
                        <span>Public Profile</span>
                      </Link>
                    )}
                    <Link
                      href="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground hover:bg-muted"
                    >
                      <Settings className="h-4 w-4 text-[#38BDF8]" />
                      <span>Settings &amp; Passkeys</span>
                    </Link>
                    <div className="my-1 border-t border-border" />
                    <button
                      type="button"
                      onClick={async () => {
                        setMenuOpen(false);
                        await signOut();
                        router.push("/");
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-500 hover:bg-red-500/10"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign out</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-10 items-center rounded-lg border border-border bg-surface px-5 text-xs font-semibold text-foreground transition-colors hover:border-[#7C3AED]"
            >
              Sign in
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-[#FACC15]" />
            ) : (
              <Moon className="h-4 w-4 text-[#7C3AED]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-foreground"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-border bg-background px-4 py-5 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-base font-medium text-foreground"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/dashboard/events/new"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#FF6B5B] px-5 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              <span>Host Event</span>
            </Link>
            {user ? (
              <>
                <Link
                  href="/my-events"
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-sm text-muted-foreground"
                >
                  My Events &amp; Tickets
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-sm text-muted-foreground"
                >
                  Organizer Console
                </Link>
                <Link
                  href="/settings"
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-sm text-muted-foreground"
                >
                  Settings &amp; Passkeys
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    setMobileOpen(false);
                    await signOut();
                    router.push("/");
                  }}
                  className="py-1.5 text-left text-sm text-red-500"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-surface text-sm font-semibold text-foreground"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
