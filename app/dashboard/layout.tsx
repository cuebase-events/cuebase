"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Calendar, Layers, MapPin, Mic2, Plus, Users } from "lucide-react";
import { useAuth } from "@/components/Providers";

const SIDEBAR_LINKS = [
  { label: "Events", href: "/dashboard", icon: Calendar, exact: true },
  { label: "Groups", href: "/dashboard/groups", icon: Users, exact: false },
  { label: "Super Groups", href: "/dashboard/super-groups", icon: Layers, exact: false },
  { label: "Venues", href: "/dashboard/venues", icon: MapPin, exact: false },
  { label: "Speakers", href: "/dashboard/speakers", icon: Mic2, exact: false },
];

function DashboardLayoutInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
    }
  }, [user, loading, router, pathname]);

  if (loading || !user) {
    return (
      <div className="min-h-[calc(100svh-5rem)] bg-[#09090B] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="h-8 w-48 animate-pulse bg-white/6" />
          <div className="h-40 w-full animate-pulse bg-white/4" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#09090B]">
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        {/* Desktop Sidebar */}
        <aside className="hidden w-60 shrink-0 border-r border-white/8 py-10 pr-6 pl-4 sm:pl-6 lg:block lg:pl-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#92918F]">
            Organizer Console
          </p>

          <nav className="mt-6 space-y-1">
            {SIDEBAR_LINKS.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href || pathname.startsWith("/dashboard/events")
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 border-l-2 px-3 py-2.5 text-sm transition-colors ${
                    isActive
                      ? "border-[#C4F05A] font-medium text-[#F5F5F0]"
                      : "border-transparent text-[#92918F] hover:text-[#F5F5F0]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? "text-[#C4F05A]" : "text-[#92918F]"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 border-t border-white/8 pt-6">
            <Link
              href="/dashboard/events/new"
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#C4F05A] px-4 text-xs font-semibold text-black transition-colors hover:bg-[#A5D94B] hover:text-black"
            >
              <Plus className="h-3.5 w-3.5 text-black" />
              <span>Create Event</span>
            </Link>
          </div>
        </aside>

        {/* Mobile Top Nav Strip */}
        <div className="flex items-center justify-between border-b border-white/8 bg-[#121116] px-4 py-3 lg:hidden">
          <div className="flex items-center gap-4 overflow-x-auto">
            {SIDEBAR_LINKS.map((item) => {
              const isActive = item.exact
                ? pathname === item.href || pathname.startsWith("/dashboard/events")
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 border-b-2 pb-1 font-mono text-xs uppercase tracking-wider ${
                    isActive
                      ? "border-[#C4F05A] text-[#C4F05A]"
                      : "border-transparent text-[#92918F]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
          <Link
            href="/dashboard/events/new"
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-[#C4F05A] px-3 text-xs font-semibold text-black"
          >
            <Plus className="h-3.5 w-3.5 text-black" />
            <span>New</span>
          </Link>
        </div>

        {/* Main Workspace */}
        <div className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={<div className="min-h-[calc(100svh-5rem)] bg-[#09090B]" />}
    >
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </Suspense>
  );
}
