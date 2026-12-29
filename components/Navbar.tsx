"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  CalendarBlank,
  CaretDown,
  CreditCard,
  Gear,
  List,
  Plus,
  SignOut,
  SquaresFour,
  Ticket,
  User,
  X,
} from "@phosphor-icons/react";
import { useAuth } from "@/components/Providers";

const NAV_LINKS = [
  { label: "Explore", href: "/events" },
  { label: "Groups", href: "/groups" },
  { label: "Communities", href: "/communities" },
  { label: "For Organizers", href: "/host" },
  { label: "Pricing", href: "/pricing" },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, signOut } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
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

  // Dashboard uses its own full-height Dark Frame + Light Bento SidebarShell
  if (pathname?.startsWith("/dashboard")) {
    return null;
  }

  const initials =
    (user?.displayName || user?.email || "C")
      .split(/\s+/)
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "C";

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between rounded-full bg-[#18181B] px-4 text-white sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D4F65B] text-[#18181B]">
            <CalendarBlank size={16} weight="duotone" />
          </span>
          <span className="text-base font-bold tracking-tight text-white">
            Cuebase
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/events"
                ? pathname?.startsWith("/events")
                : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-white text-[#18181B]"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/dashboard/events/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#D4F65B] px-4 text-xs font-semibold text-[#18181B] transition-opacity hover:opacity-90"
          >
            <Plus size={14} weight="bold" />
            <span>Host Event</span>
          </Link>

          {!mounted || loading ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-white/10" />
          ) : user ? (
            <div className="flex items-center gap-2" ref={dropdownRef}>
              <Link
                href="/notifications"
                aria-label="Notifications"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-zinc-200 transition-colors hover:bg-white/20 hover:text-white"
              >
                <Bell size={16} weight="regular" />
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex h-9 items-center gap-2 rounded-full bg-white/10 py-1 pr-3 pl-1.5 text-xs font-medium text-white transition-colors hover:bg-white/15"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#B7B1F2] text-[11px] font-bold text-[#18181B]">
                    {initials}
                  </span>
                  <span className="max-w-[100px] truncate">
                    {user.displayName || user.email?.split("@")[0] || "Account"}
                  </span>
                  <CaretDown size={12} weight="bold" className="text-zinc-400" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2.5 w-56 rounded-2xl border border-[#E5E7EB] bg-white p-1.5 text-[#18181B] shadow-lg">
                    <Link
                      href="/tickets"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#F3F4F6]"
                    >
                      <Ticket size={16} weight="duotone" />
                      <span>Profile &amp; Tickets</span>
                    </Link>
                    <Link
                      href="/payments"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#F3F4F6]"
                    >
                      <CreditCard size={16} weight="duotone" />
                      <span>Payments &amp; Refunds</span>
                    </Link>
                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#F3F4F6]"
                    >
                      <SquaresFour size={16} weight="duotone" />
                      <span>Organizer Dashboard</span>
                    </Link>
                    {user.username && (
                      <Link
                        href={`/u/${user.username}`}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#F3F4F6]"
                      >
                        <User size={16} weight="duotone" />
                        <span>Public Profile</span>
                      </Link>
                    )}
                    <Link
                      href="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#F3F4F6]"
                    >
                      <Gear size={16} weight="duotone" />
                      <span>Settings</span>
                    </Link>
                    <div className="my-1 border-t border-[#E5E7EB]" />
                    <button
                      type="button"
                      onClick={async () => {
                        setMenuOpen(false);
                        await signOut();
                        router.push("/");
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      <SignOut size={16} weight="regular" />
                      <span>Sign out</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-9 items-center rounded-full bg-white/10 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              Sign in
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/dashboard/events/new"
            className="inline-flex h-8 items-center gap-1 rounded-full bg-[#D4F65B] px-3 text-xs font-semibold text-[#18181B]"
          >
            <Plus size={12} weight="bold" />
            <span>Host</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white"
          >
            {mobileOpen ? <X size={18} /> : <List size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-7xl rounded-3xl bg-[#18181B] p-4 text-white md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-3 border-t border-white/10 pt-3">
            {user ? (
              <div className="flex flex-col gap-1">
                <Link
                  href="/tickets"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/10"
                >
                  Profile &amp; Tickets
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/10"
                >
                  Organizer Dashboard
                </Link>
                <Link
                  href="/settings"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/10"
                >
                  Settings
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    setMobileOpen(false);
                    await signOut();
                    router.push("/");
                  }}
                  className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-400 hover:bg-white/10"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 w-full items-center justify-center rounded-full bg-white text-xs font-semibold text-[#18181B]"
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

export default PublicNavbar;
