"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";

function CertificatesPageInner() {
  const params = useParams<{ id: string }>();
  return (
    <EventWorkspaceShell eventId={params.id}>
      {({ event }) => (
        <div className="rounded-xl border border-border bg-surface p-6 text-sm text-muted-foreground">
          Attendance certificates for <strong className="text-foreground">{event.title}</strong> are issued automatically to checked-in attendees.
        </div>
      )}
    </EventWorkspaceShell>
  );
}

export default function EventCertificatesPage() {
  return (
    <Suspense fallback={<div className="p-8" />}>
      <CertificatesPageInner />
    </Suspense>
  );
}
