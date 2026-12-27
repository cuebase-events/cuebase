"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bank,
  Bell,
  Buildings,
  CalendarBlank,
  CreditCard,
  List,
  MapPin,
  Microphone,
  Plus,
  QrCode,
  RocketLaunch,
  SquaresFour,
  UsersThree,
  X,
} from "@phosphor-icons/react";

export interface SidebarNavItem {
  label: string;
  href: string;
  badgeCount?: number;
  iconKey:
    | "overview"
    | "events"
    | "groups"
    | "network"
    | "venues"
    | "speakers"
    | "checkin"
    | "billing"
    | "settlements";
}

function renderIcon(key: SidebarNavItem["iconKey"], active: boolean) {
  const weight = active ? "duotone" : "regular";
  const size = 18;
  switch (key) {
    case "overview":
      return <SquaresFour size={size} weight={weight} />;
    case "events":
      return <CalendarBlank size={size} weight={weight} />;
    case "groups":
      return <UsersThree size={size} weight={weight} />;
    case "network":
      return <Buildings size={size} weight={weight} />;
    case "venues":
      return <MapPin size={size} weight={weight} />;
    case "speakers":
      return <Microphone size={size} weight={weight} />;
    case "checkin":
      return <QrCode size={size} weight={weight} />;
    case "billing":
      return <CreditCard size={size} weight={weight} />;
    case "settlements":
      return <Bank size={size} weight={weight} />;
  }
}

export function SidebarShell({
  items,
  userDisplayName,
  userEmail,
  userInitials,
  showExtensionPackCard = false,
  extensionPackHref = "/dashboard/billing",
  children,
}: {
  items: SidebarNavItem[];
  userDisplayName: string;
  userEmail: string;
  userInitials: string;
  showExtensionPackCard?: boolean;
  extensionPackHref?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname === href || pathname?.startsWith(`${href}/`);

  const mobileQuickItems = items.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#18181B] text-white lg:flex lg:p-3">
      {/* Desktop Dark Charcoal Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between px-3 py-4 lg:flex">
        <div>
          <Link href="/" className="flex items-center gap-2.5 px-3 py-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D4F65B] text-[#18181B]">
              <CalendarBlank size={16} weight="duotone" />
            </span>
            <span className="text-lg font-bold tracking-tight text-white">
              Cuebase
            </span>
          </Link>

          <nav className="mt-8 space-y-1.5">
            {items.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-white text-[#18181B] font-semibold"
                      : "text-zinc-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    {renderIcon(item.iconKey, active)}
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badgeCount === "number" && item.badgeCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D4F65B] px-1.5 text-[11px] font-bold text-[#18181B] tabular-nums">
                      {item.badgeCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Extension Pack CTA (only on free events without pack) */}
        {showExtensionPackCard && (
          <div className="mt-6 rounded-3xl bg-[#D4F65B] p-4 text-[#18181B]">
            <div className="flex items-center gap-2">
              <RocketLaunch size={18} weight="duotone" />
              <span className="text-sm font-bold tracking-tight">
                Extension Pack
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#18181B]/80">
              Unlock live analytics &amp; multiple check-in checkpoints for{" "}
              <span className="font-bold tabular-nums">₹299</span>.
            </p>
            <Link
              href={extensionPackHref}
              className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-full bg-[#18181B] text-xs font-semibold text-white transition-opacity hover:opacity-90"
            >
              Unlock Pack
            </Link>
          </div>
        )}
      </aside>

      {/* Mobile Top Bar */}
      <div className="flex items-center justify-between px-4 py-3 lg:hidden">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D4F65B] text-[#18181B]">
            <CalendarBlank size={16} weight="duotone" />
          </span>
          <span className="text-base font-bold tracking-tight text-white">
            Cuebase
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/events/new"
            className="inline-flex h-8 items-center gap-1 rounded-full bg-[#D4F65B] px-3 text-xs font-semibold text-[#18181B]"
          >
            <Plus size={13} weight="bold" />
            <span>New</span>
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white"
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 flex w-72 flex-col justify-between bg-[#18181B] p-5 text-white">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-base font-bold">Workspace</span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10"
                >
                  <X size={16} />
                </button>
              </div>
              <nav className="mt-6 space-y-1.5">
                {items.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center justify-between rounded-full px-4 py-2.5 text-sm font-medium ${
                        active
                          ? "bg-white text-[#18181B] font-semibold"
                          : "text-zinc-300 hover:bg-white/10"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        {renderIcon(item.iconKey, active)}
                        <span>{item.label}</span>
                      </span>
                      {typeof item.badgeCount === "number" && item.badgeCount > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D4F65B] px-1.5 text-[11px] font-bold text-[#18181B] tabular-nums">
                          {item.badgeCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
            {showExtensionPackCard && (
              <div className="rounded-3xl bg-[#D4F65B] p-4 text-[#18181B]">
                <p className="text-sm font-bold">Extension Pack · ₹299</p>
                <p className="mt-1 text-xs text-[#18181B]/80">
                  Unlock analytics &amp; multi-checkpoints.
                </p>
                <Link
                  href={extensionPackHref}
                  onClick={() => setDrawerOpen(false)}
                  className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-full bg-[#18181B] text-xs font-semibold text-white"
                >
                  Unlock Pack
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Rounded Light-Grey Bento Canvas */}
      <div className="flex min-h-[calc(100vh-1.5rem)] flex-1 flex-col rounded-t-3xl bg-[#F3F4F6] text-[#18181B] pb-20 lg:rounded-3xl lg:pb-6">
        {/* Top Canvas Header Bar */}
        <header className="flex items-center justify-between gap-4 px-5 pt-5 pb-3 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#18181B] text-xs font-bold text-white">
              {userInitials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#18181B]">
                {userDisplayName}
              </p>
              <p className="truncate text-xs text-[#6B7280]">{userEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#18181B] hover:border-[#18181B]/30"
            >
              <Bell size={18} weight="regular" />
            </Link>
            <Link
              href="/dashboard/events/new"
              className="hidden h-10 items-center gap-1.5 rounded-full bg-[#D4F65B] px-5 text-xs font-semibold text-[#18181B] transition-opacity hover:opacity-90 sm:inline-flex"
            >
              <Plus size={14} weight="bold" />
              <span>Create Event</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 pt-2 sm:px-8">{children}</main>
      </div>

      {/* Mobile Floating Bottom Pill Bar (one-handed volunteer use) */}
      <nav className="fixed right-3 bottom-3 left-3 z-40 flex items-center justify-around rounded-full bg-[#18181B] px-2 py-2 text-white shadow-xl lg:hidden">
        {mobileQuickItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold ${
                active ? "bg-white text-[#18181B]" : "text-zinc-400"
              }`}
            >
              {renderIcon(item.iconKey, active)}
              {active && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
