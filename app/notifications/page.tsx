"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import { useAuth } from "@/components/Providers";
import { v1Fetch } from "@/lib/api";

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
    return <div className="min-h-[calc(100svh-5rem)] bg-background" />;
  }

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF]">
              Inbox
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-foreground">
              Notifications
            </h1>
          </div>
          {items.some((i) => !i.read_at) && (
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#7C3AED] dark:text-[#9878FF] hover:underline"
            >
              <CheckCheck className="h-4 w-4" />
              <span>Mark all read</span>
            </button>
          )}
        </div>

        {loading ? (
          <div className="mt-8 h-32 animate-pulse bg-muted/50" />
        ) : items.length === 0 ? (
          <div className="border-b border-border py-14 text-center text-sm text-muted-foreground">
            <Bell className="mx-auto mb-3 h-5 w-5 text-muted-foreground" />
            You&apos;re all caught up.
          </div>
        ) : (
          <div className="divide-y divide-border border-b border-border">
            {items.map((n) => (
              <div
                key={n.id}
                className={`py-5 ${n.read_at ? "opacity-65" : ""}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#9878FF]">
                    {n.kind}
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {new Date(n.created_at).toLocaleDateString("en-IN")}
                  </span>
                </div>
                <h2 className="mt-1 text-base font-medium text-foreground">
                  {n.title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>
                {n.link && (
                  <Link
                    href={n.link}
                    className="mt-2 inline-block font-mono text-xs text-[#7C3AED] dark:text-[#9878FF] hover:underline"
                  >
                    Open →
                  </Link>
                )}
              </div>
            ))}
          </div>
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
