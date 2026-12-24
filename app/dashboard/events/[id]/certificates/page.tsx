"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Award, Download } from "lucide-react";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import {
  MANAGEMENT_API_BASE_URL,
  apiFetch,
  type CertificateItem,
  type EventAttendee,
  type EventManage,
} from "@/lib/api";

function CertificatesManager({ event }: { event: EventManage }) {
  const [certs, setCerts] = useState<CertificateItem[]>([]);
  const [attendees, setAttendees] = useState<EventAttendee[]>([]);
  const [loading, setLoading] = useState(true);
  const [issuing, setIssuing] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [cData, aData] = await Promise.all([
        apiFetch<CertificateItem[]>(`/events/${event.id}/certificates`),
        apiFetch<EventAttendee[]>(`/events/${event.id}/attendees?checked_in=yes`),
      ]);
      setCerts(cData);
      setAttendees(aData);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load certificates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event.id]);

  const eligiblePending = attendees.filter((a) => !a.certificate_issued);

  const handleIssueAll = async () => {
    setIssuing(true);
    setErr(null);
    setMsg(null);
    try {
      const created = await apiFetch<CertificateItem[]>(
        `/events/${event.id}/certificates/issue`,
        {
          method: "POST",
          body: JSON.stringify({}),
        }
      );
      setMsg(`Issued ${created.length} certificate(s) to checked-in attendees.`);
      await loadData();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to issue certificates");
    } finally {
      setIssuing(false);
    }
  };

  const handleIssueSingle = async (regId: string) => {
    setErr(null);
    try {
      await apiFetch(`/events/${event.id}/certificates/issue`, {
        method: "POST",
        body: JSON.stringify({ registration_ids: [regId] }),
      });
      await loadData();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to issue certificate");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-white/8 pb-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-[#F5F5F0]">
            Event Certificates
          </h2>
          <p className="mt-1 text-xs text-[#92918F]">
            {eligiblePending.length} checked-in attendee(s) awaiting
            certificates · {certs.length} issued (bulk issuance requires all
            mandatory checkpoints)
          </p>
        </div>

        <button
          type="button"
          onClick={handleIssueAll}
          disabled={issuing || eligiblePending.length === 0}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#C4F05A] px-5 text-xs font-semibold text-black hover:bg-[#A5D94B] hover:text-black disabled:opacity-50"
        >
          <Award className="h-3.5 w-3.5 text-black" />
          <span>
            {issuing
              ? "Issuing..."
              : `Issue to All Eligible (${eligiblePending.length})`}
          </span>
        </button>
      </div>

      {msg && (
        <div className="border-l-2 border-[#C4F05A] pl-3 text-sm text-[#F5F5F0]">
          {msg}
        </div>
      )}
      {err && (
        <div className="border-l-2 border-red-400 pl-3 text-sm text-red-300">
          {err}
        </div>
      )}

      {loading ? (
        <div className="py-8 font-mono text-xs text-[#92918F]">Loading...</div>
      ) : (
        <>
          {eligiblePending.length > 0 && (
            <div>
              <h3 className="font-mono text-xs uppercase tracking-widest text-[#92918F]">
                Eligible Checked-In Attendees
              </h3>
              <div className="mt-3 divide-y divide-white/8 border-y border-white/8">
                {eligiblePending.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between py-3.5"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#F5F5F0]">
                        {a.attendee_name}
                      </p>
                      <p className="font-mono text-xs text-[#92918F]">
                        {a.attendee_email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleIssueSingle(a.id)}
                      className="font-mono text-xs text-[#C4F05A] hover:underline"
                    >
                      Issue Now
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="font-mono text-xs uppercase tracking-widest text-[#92918F]">
              Issued Certificates ({certs.length})
            </h3>
            {certs.length === 0 ? (
              <p className="mt-3 text-sm text-[#92918F]">
                No certificates issued for this event yet.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-white/8 border-y border-white/8">
                {certs.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-4 py-4"
                  >
                    <div>
                      <p className="font-medium text-[#F5F5F0]">
                        {c.attendee_name}
                      </p>
                      <p className="font-mono text-xs text-[#92918F]">
                        {c.certificate_code} · {c.attendee_email}
                      </p>
                    </div>
                    <a
                      href={`${MANAGEMENT_API_BASE_URL}${c.download_url}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-[#C4F05A] hover:underline"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>SVG</span>
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function EventCertificatesInner() {
  const params = useParams<{ id: string }>();
  return (
    <EventWorkspaceShell eventId={params.id}>
      {({ event }) => <CertificatesManager event={event} />}
    </EventWorkspaceShell>
  );
}

export default function EventCertificatesPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse bg-white/4" />}>
      <EventCertificatesInner />
    </Suspense>
  );
}
