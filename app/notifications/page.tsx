"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Checks } from "@phosphor-icons/react";
import { useAuth } from "@/components/Providers";
import { v1Fetch } from "@/lib/api";
import { BentoCard, StatusPill } from "@/components/ui/BentoPrimitives";

interface NotificationOut {
  id: string;
  kind: string;
  title: string;
  body: string;
  link?: string | null;
  read_at?: string | null;
  created_at: string;
}

interface NotificationPrefs {
  email_registrations: boolean;
  email_event_updates: boolean;
  email_group_updates: boolean;
  email_marketing: boolean;
}

export default function NotificationsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<NotificationOut[]>([]);
  const [prefs, setPrefs] = useState<NotificationPrefs | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [n, p] = await Promise.all([
        v1Fetch<NotificationOut[]>("/notifications"),
        v1Fetch<NotificationPrefs>("/notifications/preferences"),
      ]);
      setItems(n);
      setPrefs(p);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?callbackUrl=/notifications");
      return;
    }
    loadAll();
  }, [user, authLoading, router, loadAll]);

  const markAllRead = async () => {
    await v1Fetch("/notifications/read-all", { method: "POST" });
    await loadAll();
  };

  const togglePref = async (key: keyof NotificationPrefs) => {
    if (!prefs) return;
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    await v1Fetch("/notifications/preferences", {
      method: "PUT",
      body: JSON.stringify(next),
    });
  };

  if (authLoading || !user) {
    return <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6]" />;
  }

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-[#F3F4F6] px-3 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-4xl space-y-6">
        <BentoCard className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-end">
          <div>
            <StatusPill tone="lavender">Inbox</StatusPill>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#18181B]">
              Notifications
            </h1>
          </div>
          {items.some((i) => !i.read_at) && (
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#18181B] px-5 text-xs font-semibold text-white"
            >
              <Checks size={15} weight="bold" />
              <span>Mark all read</span>
            </button>
          )}
        </BentoCard>

        {loading ? (
          <div className="h-32 animate-pulse rounded-3xl bg-white" />
        ) : items.length === 0 ? (
          <BentoCard className="p-12 text-center text-sm text-[#6B7280]">
            <Bell size={24} weight="duotone" className="mx-auto mb-3 text-[#6B7280]" />
            You&apos;re all caught up.
          </BentoCard>
        ) : (
          <BentoCard className="divide-y divide-[#E5E7EB] px-6">
            {items.map((n) => (
              <div
                key={n.id}
                className={`py-5 ${n.read_at ? "opacity-60" : ""}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <StatusPill tone="lavender" className="px-2.5 py-0.5 text-[10px]">
                    {n.kind}
                  </StatusPill>
                  <span className="font-mono text-[11px] text-[#6B7280] tabular-nums">
                    {new Date(n.created_at).toLocaleDateString("en-IN")}
                  </span>
                </div>
                <h2 className="mt-2 text-base font-bold text-[#18181B]">
                  {n.title}
                </h2>
                <p className="mt-1 text-sm text-[#6B7280]">{n.body}</p>
                {n.link && (
                  <Link
                    href={n.link}
                    className="mt-2 inline-block text-xs font-semibold text-[#18181B] underline"
                  >
                    Open →
                  </Link>
                )}
              </div>
            ))}
          </BentoCard>
        )}

        {prefs && (
          <div className="mt-12">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Email Preferences
            </h2>
            <div className="mt-4 divide-y divide-border border-y border-border">
              {(
                [
                  ["email_registrations", "Registration & ticket confirmations"],
                  ["email_event_updates", "Event updates & reminders"],
                  ["email_group_updates", "Group membership & announcements"],
                  ["email_marketing", "Community digest & recommendations"],
                ] as const
              ).map(([k, label]) => (
                <label
                  key={k}
                  className="flex cursor-pointer items-center justify-between py-4 text-sm text-foreground"
                >
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={prefs[k]}
                    onChange={() => togglePref(k)}
                    className="accent-[#7C3AED]"
                  />
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
