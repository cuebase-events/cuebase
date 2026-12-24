"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, Download, Search } from "lucide-react";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import {
  MANAGEMENT_API_BASE_URL,
  apiFetch,
  getStoredToken,
  type EventAttendee,
  type EventManage,
} from "@/lib/api";
import { getFirebaseAuth } from "@/lib/firebase";

function AttendeesManager({ event }: { event: EventManage }) {
  const [attendees, setAttendees] = useState<EventAttendee[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [checkedFilter, setCheckedFilter] = useState<"all" | "yes" | "no">("all");
  const [err, setErr] = useState<string | null>(null);

  const loadAttendees = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (checkedFilter !== "all") params.set("checked_in", checkedFilter);
      const data = await apiFetch<EventAttendee[]>(
        `/events/${event.id}/attendees?${params.toString()}`
      );
      setAttendees(data);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load attendees");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAttendees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event.id, checkedFilter]);

  const handleManualCheckin = async (reg: EventAttendee) => {
    const defaultCp = event.checkpoints[0];
    if (!defaultCp) return;
    try {
      await apiFetch(`/events/${event.id}/checkin`, {
        method: "POST",
        body: JSON.stringify({
          checkpoint_id: defaultCp.id,
          qr_token: reg.qr_token,
        }),
      });
      await loadAttendees();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Check-in failed");
    }
  };

  const handleExportCsv = async () => {
    let token = getStoredToken();
    if (!token) {
      try {
        token = (await getFirebaseAuth().currentUser?.getIdToken()) || null;
      } catch {
        token = null;
      }
    }
    const res = await fetch(
      `${MANAGEMENT_API_BASE_URL}/events/${event.id}/attendees?export=csv`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendees-${event.slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const canCheckIn =
    event.role === "OWNER" ||
    event.role === "EVENT_MANAGEMENT" ||
    event.role === "ATTENDANCE";

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 border-b border-white/8 pb-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-[#F5F5F0]">
            Attendees ({attendees.length})
          </h2>
          <p className="mt-1 text-xs text-[#92918F]">
            Search registered participants, check attendance, or export CSV.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-white/[0.14] px-5 text-xs font-medium text-[#F5F5F0] hover:border-[#C4F05A] hover:text-[#C4F05A]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      {err && (
        <div className="mt-4 border-l-2 border-red-400 pl-3 text-sm text-red-300">
          {err}
        </div>
      )}

      <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadAttendees();
          }}
          className="flex w-full max-w-sm items-center gap-2 border-b border-white/16 pb-1.5"
        >
          <Search className="h-4 w-4 text-[#92918F]" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Name, email, or QR token..."
            className="w-full bg-transparent text-sm text-[#F5F5F0] focus:outline-none"
          />
          <button
            type="submit"
            className="font-mono text-xs text-[#C4F05A] hover:underline"
          >
            Find
          </button>
        </form>

        <div className="flex items-center gap-2 font-mono text-xs">
          {(["all", "yes", "no"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setCheckedFilter(f)}
              className={`rounded-full px-3 py-1 uppercase ${
                checkedFilter === f
                  ? "bg-[#C4F05A] font-semibold text-black"
                  : "border border-white/10 text-[#92918F]"
              }`}
            >
              {f === "all" ? "All" : f === "yes" ? "Checked In" : "Pending"}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-10 font-mono text-xs text-[#92918F]">
          Loading attendees...
        </div>
      ) : attendees.length === 0 ? (
        <div className="border-b border-white/8 py-12">
          <p className="text-sm text-[#92918F]">No matching attendees found.</p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto border-y border-white/8">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/8 font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              <tr>
                <th className="py-3 pr-4">Attendee</th>
                <th className="px-4 py-3">Tier / Status</th>
                <th className="px-4 py-3">Check-In</th>
                {canCheckIn && <th className="py-3 pl-4 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {attendees.map((a) => {
                const isChecked = a.checkins.length > 0;
                return (
                  <tr key={a.id}>
                    <td className="py-4 pr-4">
                      <p className="font-medium text-[#F5F5F0]">
                        {a.attendee_name}
                      </p>
                      <p className="font-mono text-xs text-[#92918F]">
                        {a.attendee_email}
                      </p>
                    </td>
                    <td className="px-4 py-4 font-mono text-xs">
                      <p className="text-[#F5F5F0]">{a.tier_name || "Free"}</p>
                      <p className="text-[#92918F]">{a.payment_status}</p>
                    </td>
                    <td className="px-4 py-4 font-mono text-xs">
                      {isChecked ? (
                        <div className="space-y-1">
                          {a.checkins.map((c) => (
                            <span
                              key={c.id}
                              className="inline-flex items-center gap-1 text-[#C4F05A] mr-2"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              D{c.day_number} {c.checkpoint_name}
                              {c.checked_out_at ? " (In/Out)" : " (In)"}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[#92918F]">Not checked in</span>
                      )}
                    </td>
                    {canCheckIn && (
                      <td className="py-4 pl-4 text-right">
                        {!isChecked && (
                          <button
                            type="button"
                            onClick={() => handleManualCheckin(a)}
                            className="font-mono text-xs text-[#C4F05A] hover:underline"
                          >
                            Check In
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function EventAttendeesInner() {
  const params = useParams<{ id: string }>();
  return (
    <EventWorkspaceShell eventId={params.id}>
      {({ event }) => <AttendeesManager event={event} />}
    </EventWorkspaceShell>
  );
}

export default function EventAttendeesPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse bg-white/4" />}>
      <EventAttendeesInner />
    </Suspense>
  );
}
