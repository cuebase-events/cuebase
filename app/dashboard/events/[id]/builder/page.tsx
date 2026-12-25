"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";

function BuilderPageInner() {
  const params = useParams<{ id: string }>();
  return (
    <EventWorkspaceShell eventId={params.id}>
      {({ event }) => (
        <div className="rounded-xl border border-border bg-surface p-6 text-sm text-muted-foreground">
          Customize cover imagery and event details for{" "}
          <strong className="text-foreground">{event.title}</strong> in{" "}
          <Link
            href={`/dashboard/events/${event.id}/settings`}
            className="font-semibold text-[#7C3AED] underline"
          >
            Settings
          </Link>
          .
        </div>
      )}
    </EventWorkspaceShell>
  );
}

export default function BuilderPage() {
  return (
    <Suspense fallback={<div className="p-8" />}>
      <BuilderPageInner />
    </Suspense>
  );
}
