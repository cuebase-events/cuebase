"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import {
  Menu,
  X,
  ArrowUpRight,
  LogOut,
  Ticket,
  Award,
  LayoutDashboard,
} from "lucide-react";
import { useAuth } from "@/components/Providers";

const NAV_LINKS = [
  { label: "Browse Events", href: "/events" },
  { label: "Groups", href: "/groups" },
  { label: "My Events", href: "/my-events" },
  { label: "Certificates", href: "/certificates" },
  { label: "About", href: "/about" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, signOut } = useAuth();

  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const initials =
    user?.displayName
      ?.split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    "U";

  const handleSignOut = async () => {
    await signOut();
    setProfileOpen(false);
    router.push("/");
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled || mobileOpen
          ? "border-b border-white/8 bg-[#09090B]/85 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-10">
          <Link
            href="/"
            className="group flex items-center gap-2.5 text-lg font-semibold tracking-tight text-[#F5F5F0]"
          >
            <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#C4F05A] transition-transform duration-300 group-hover:rotate-45" />
            <span>Cuebase</span>
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            {NAV_LINKS.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-1 text-sm transition-colors ${
                    isActive
                      ? "font-medium text-[#F5F5F0]"
                      : "text-[#92918F] hover:text-[#F5F5F0]"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-1 h-0.5 bg-[#C4F05A]" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden items-center gap-5 md:flex">
          {!mounted || loading ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-white/6" />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-label="Account menu"
                className="flex items-center gap-2.5 rounded-full border border-white/10 bg-[#121116] py-1 pr-3.5 pl-1.5 text-sm text-[#F5F5F0] transition-colors hover:border-[#C4F05A]/40"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || "User avatar"}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C4F05A] font-mono text-xs font-semibold text-black">
                    {initials}
                  </span>
                )}
                <span className="max-w-30 truncate text-xs font-medium">
                  {user.displayName?.split(" ")[0] || user.email?.split("@")[0] || "Account"}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2.5 w-56 border border-white/10 bg-[#121116] py-2">
                  <div className="border-b border-white/8 px-4 py-2.5">
                    <p className="truncate text-sm font-medium text-[#F5F5F0]">
                      {user.displayName || "Member"}
                    </p>
                    {user.email && (
                      <p className="truncate font-mono text-[11px] text-[#92918F]">
                        {user.email}
                      </p>
                    )}
                  </div>

                  <div className="py-1">
                    <Link
                      href="/my-events"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#F5F5F0] transition-colors hover:bg-white/4 hover:text-[#C4F05A]"
                    >
                      <Ticket className="h-4 w-4 text-[#92918F]" />
                      <span>My Events</span>
                    </Link>
                    <Link
                      href="/certificates"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#F5F5F0] transition-colors hover:bg-white/4 hover:text-[#C4F05A]"
                    >
                      <Award className="h-4 w-4 text-[#92918F]" />
                      <span>Certificates</span>
                    </Link>
                    <Link
                      href="/dashboard"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#F5F5F0] transition-colors hover:bg-white/4 hover:text-[#C4F05A]"
                    >
                      <LayoutDashboard className="h-4 w-4 text-[#92918F]" />
                      <span>Dashboard</span>
                    </Link>
                  </div>

                  <div className="border-t border-white/8 pt-1">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-[#92918F] transition-colors hover:bg-white/4 hover:text-[#F5F5F0]"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="text-sm font-medium text-[#92918F] transition-colors hover:text-[#F5F5F0]"
            >
              Sign in
            </Link>
          )}

          <Link
            href={user ? "/dashboard" : "/host"}
            className="group inline-flex items-center gap-1.5 rounded-full bg-[#C4F05A] px-5 py-2.5 text-sm font-semibold text-black transition-all hover:bg-[#A5D94B] hover:text-black"
          >
            <span>Host Event</span>
            <ArrowUpRight className="h-4 w-4 text-black transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <div className="flex items-center gap-3 md:hidden">
          {mounted && !loading && user && (
            <Link href="/my-events" aria-label="My Events">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || "User avatar"}
                  className="h-8 w-8 rounded-full border border-white/[0.14] object-cover"
                />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C4F05A] font-mono text-xs font-semibold text-black">
                  {initials}
                </span>
              )}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center text-[#F5F5F0] transition-colors hover:text-[#C4F05A]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/8 bg-[#09090B] px-4 pt-6 pb-8 md:hidden">
          {user && (
            <div className="mb-6 flex items-center gap-3 border-b border-white/8 pb-5">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || "User avatar"}
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C4F05A] font-mono text-sm font-semibold text-black">
                  {initials}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[#F5F5F0]">
                  {user.displayName || "Member"}
                </p>
                {user.email && (
                  <p className="truncate font-mono text-xs text-[#92918F]">
                    {user.email}
                  </p>
                )}
              </div>
            </div>
          )}

          <nav className="flex flex-col space-y-5">
            {NAV_LINKS.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-lg font-medium transition-colors ${
                    isActive
                      ? "text-[#C4F05A]"
                      : "text-[#F5F5F0] hover:text-[#C4F05A]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            {user && (
              <Link
                href="/dashboard"
                className={`text-lg font-medium transition-colors ${
                  pathname.startsWith("/dashboard")
                    ? "text-[#C4F05A]"
                    : "text-[#F5F5F0] hover:text-[#C4F05A]"
                }`}
              >
                Dashboard
              </Link>
            )}
          </nav>

          <div className="mt-8 flex flex-col gap-3 border-t border-white/8 pt-6">
            <Link
              href={user ? "/dashboard" : "/host"}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#C4F05A] text-sm font-semibold text-black transition-colors hover:bg-[#A5D94B] hover:text-black"
            >
              <span>Host Event</span>
              <ArrowUpRight className="h-4 w-4 text-black" />
            </Link>

            {!mounted || loading ? null : user ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="py-2.5 text-center text-sm font-medium text-[#92918F] transition-colors hover:text-[#F5F5F0]"
              >
                Sign out
              </button>
            ) : (
              <Link
                href="/login"
                className="py-2.5 text-center text-sm font-medium text-[#92918F] transition-colors hover:text-[#F5F5F0]"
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
