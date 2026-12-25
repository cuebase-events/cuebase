"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Building2, Calendar, CreditCard, Plus, Settings, Users } from "lucide-react";
import { useAuth } from "@/components/Providers";

const SIDEBAR_LINKS = [
  { label: "Overview & Events", href: "/dashboard", icon: Calendar, exact: true },
  { label: "Communities", href: "/dashboard/groups", icon: Users, exact: false },
  { label: "Network", href: "/dashboard/network", icon: Building2, exact: false },
  { label: "Plan & Billing", href: "/dashboard/billing", icon: CreditCard, exact: false },
  { label: "Settings", href: "/settings", icon: Settings, exact: false },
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
      <div className="min-h-[calc(100svh-5rem)] bg-background px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="h-8 w-48 animate-pulse bg-muted" />
          <div className="h-40 w-full animate-pulse bg-muted/60" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-background">
      <div className="flex w-full flex-col lg:flex-row">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-border bg-surface/50 px-5 py-8 lg:block">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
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
                      ? "border-[#7C3AED] font-medium text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? "text-[#7C3AED] dark:text-[#9878FF]" : "text-muted-foreground"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 border-t border-border pt-6">
            <Link
              href="/dashboard/events/new"
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9] hover:text-white"
            >
              <Plus className="h-3.5 w-3.5 text-white" />
              <span>Create Event</span>
            </Link>
          </div>
        </aside>

        {/* Mobile Top Nav Strip */}
        <div className="flex items-center justify-between border-b border-border bg-background px-4 py-3 lg:hidden">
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
                      ? "border-[#7C3AED] text-[#7C3AED] dark:text-[#9878FF]"
                      : "border-transparent text-muted-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
          <Link
            href="/dashboard/events/new"
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-xl bg-[#7C3AED] px-3 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5 text-white" />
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
      fallback={<div className="min-h-[calc(100svh-5rem)] bg-background" />}
    >
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </Suspense>
  );
}
