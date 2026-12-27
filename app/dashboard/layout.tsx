"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/Providers";
import { v1Fetch, type EventOut } from "@/lib/api";
import {
  SidebarShell,
  type SidebarNavItem,
} from "@/components/ui/SidebarShell";

function DashboardLayoutInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const params = useParams<{ id?: string }>();
  const router = useRouter();
  const { user, loading } = useAuth();

  const [pendingInvites, setPendingInvites] = useState(0);
  const [eventAccessRole, setEventAccessRole] = useState<string | null>(null);
  const [eventPerms, setEventPerms] = useState<string[]>([]);
  const [isFreeEventWithoutPack, setIsFreeEventWithoutPack] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
    }
  }, [user, loading, router, pathname]);

  useEffect(() => {
    if (!user) return;
    v1Fetch<{ status: string }[]>("/events/team/invitations/me")
      .then((list) =>
        setPendingInvites(list.filter((i) => i.status === "PENDING").length)
      )
      .catch(() => setPendingInvites(0));
  }, [user]);

  const activeEventId =
    pathname?.startsWith("/dashboard/events/") &&
    params?.id &&
    params.id !== "new"
      ? params.id
      : null;

  useEffect(() => {
    if (!user || !activeEventId) {
      setEventAccessRole(null);
      setEventPerms([]);
      setIsFreeEventWithoutPack(false);
      return;
    }

    Promise.all([
      v1Fetch<{ role: string; permissions: string[] }>(
        `/events/${activeEventId}/access/me`
      ).catch(() => null),
      v1Fetch<EventOut>(`/events/manage/${activeEventId}`).catch(() => null),
    ]).then(([acc, ev]) => {
      setEventAccessRole(acc?.role || null);
      setEventPerms(acc?.permissions || []);
      // Show ₹299 Extension Pack CTA only on free events without pack unlocked
      setIsFreeEventWithoutPack(Boolean(ev && ev.is_free));
    });
  }, [user, activeEventId]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#18181B] p-4">
        <div className="h-[calc(100vh-2rem)] animate-pulse rounded-3xl bg-[#F3F4F6]" />
      </div>
    );
  }

  const isVolunteerOnly = eventAccessRole === "VOLUNTEER";
  const permsSet = new Set(eventPerms);
  const canViewBilling =
    !isVolunteerOnly &&
    (!eventAccessRole ||
      eventAccessRole === "OWNER" ||
      permsSet.has("*") ||
      permsSet.has("view_finances"));

  const baseItems: SidebarNavItem[] = isVolunteerOnly && activeEventId
    ? [
        { label: "Overview", href: "/dashboard", iconKey: "overview" },
        { label: "Manage Events", href: "/dashboard/events", iconKey: "events" },
        {
          label: "Check-in & QR",
          href: `/dashboard/events/${activeEventId}/checkin`,
          iconKey: "checkin",
        },
        {
          label: "Volunteers",
          href: `/dashboard/events/${activeEventId}/volunteers`,
          iconKey: "groups",
        },
      ]
    : [
        {
          label: "Dashboard",
          href: "/dashboard",
          badgeCount: pendingInvites > 0 ? pendingInvites : undefined,
          iconKey: "overview",
        },
        { label: "Manage Events", href: "/dashboard/events", iconKey: "events" },
        { label: "Communities", href: "/dashboard/groups", iconKey: "groups" },
        { label: "Network", href: "/dashboard/network", iconKey: "network" },
        { label: "Venues", href: "/dashboard/venues", iconKey: "venues" },
        { label: "Speakers", href: "/dashboard/speakers", iconKey: "speakers" },
        ...(canViewBilling
          ? [
              {
                label: "Settlements",
                href: "/dashboard/settlements",
                iconKey: "settlements" as const,
              },
              {
                label: "Plan & Billing",
                href: "/dashboard/billing",
                iconKey: "billing" as const,
              },
            ]
          : []),
      ];

  const displayName =
    user.displayName || user.email?.split("@")[0] || "Organizer";
  const email = user.email || "";
  const initials =
    displayName
      .split(/\s+/)
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "CB";

  return (
    <SidebarShell
      items={baseItems}
      userDisplayName={displayName}
      userEmail={email}
      userInitials={initials}
      showExtensionPackCard={isFreeEventWithoutPack}
      extensionPackHref="/dashboard/billing"
    >
      {children}
    </SidebarShell>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#18181B]" />}>
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </Suspense>
  );
}
