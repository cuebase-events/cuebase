"use client";

import { Suspense, useState } from "react";
import { useParams } from "next/navigation";
import { Check, Copy } from "@phosphor-icons/react";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import { v1Fetch, type EventOut } from "@/lib/api";

function OverviewContent({
  event,
  reload,
}: {
  event: EventOut;
  reload: () => Promise<void>;
}) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const publicUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/events/${event.slug}`
      : `/events/${event.slug}`;

  const copyLink = async () => {
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleStatus = async (action: "publish" | "unpublish" | "cancel") => {
    setBusy(true);
    setErr(null);
    try {
      await v1Fetch(`/events/${event.id}/${action}`, { method: "POST" });
      await reload();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to update status");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      {err && (
        <div className="rounded-xl border border-[#FF6B6B]/40 bg-[#FF6B6B]/10 px-4 py-3 text-xs text-[#FF6B6B]">
          {err}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="font-mono text-[11px] uppercase text-muted-foreground">
            Registered
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-foreground">
            {event.registered_count}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="font-mono text-[11px] uppercase text-muted-foreground">
            Capacity
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-foreground">
            {event.capacity != null ? event.capacity : "Unlimited"}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="font-mono text-[11px] uppercase text-muted-foreground">
            Format
          </p>
          <p className="mt-1 font-mono text-sm font-semibold text-foreground">
            {event.format.replace("_", " ")}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="font-mono text-[11px] uppercase text-muted-foreground">
            Visibility
          </p>
          <p className="mt-1 font-mono text-sm font-semibold text-[#7C3AED] dark:text-[#9878FF]">
            {event.visibility}
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 sm:flex-row sm:items-center">
        <div className="truncate font-mono text-xs text-muted-foreground">
          {publicUrl}
        </div>
        <button
          type="button"
          onClick={copyLink}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-border px-3.5 font-mono text-xs font-semibold text-foreground hover:border-[#7C3AED]"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[#2EC4B6]" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? "Copied" : "Copy Link"}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {event.status === "DRAFT" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => handleStatus("publish")}
            className="crayon-btn h-10 rounded-lg bg-[#7C3AED] px-5 text-xs font-semibold text-white"
          >
            Publish Event
          </button>
        )}
        {event.status === "PUBLISHED" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => handleStatus("unpublish")}
            className="h-10 rounded-lg border border-border px-5 text-xs font-semibold text-foreground hover:border-[#7C3AED]"
          >
            Revert to Draft
          </button>
        )}
        {event.status !== "CANCELLED" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => handleStatus("cancel")}
            className="h-10 rounded-lg border border-[#FF6B6B]/40 px-5 text-xs font-semibold text-[#FF6B6B] hover:bg-[#FF6B6B]/10"
          >
            Cancel Event
          </button>
        )}
      </div>
    </div>
  );
}

function EventOverviewPageInner() {
  const params = useParams<{ id: string }>();
  return (
    <EventWorkspaceShell eventId={params.id}>
      {({ event, reload }) => <OverviewContent event={event} reload={reload} />}
    </EventWorkspaceShell>
  );
}

export default function EventOverviewPage() {
  return (
    <Suspense fallback={<div className="p-8" />}>
      <EventOverviewPageInner />
    </Suspense>
  );
}
