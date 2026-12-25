"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useParams } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  Download,
  QrCode,
  Wifi,
  WifiOff,
} from "lucide-react";
import {
  EventWorkspaceShell,
  type EventMyAccess,
} from "@/components/dashboard/EventWorkspaceShell";
import {
  API_V1_URL,
  getStoredToken,
  v1Fetch,
  type EventOut,
} from "@/lib/api";

interface CheckpointOut {
  id: string;
  name: string;
  checkpoint_type: string;
  is_active: boolean;
}

interface AttendanceRecordOut {
  id: string;
  attendee_name: string;
  attendee_email: string;
  checkpoint_name: string;
  method: string;
  status: string;
  checked_in_at: string;
}

interface AttendanceSummary {
  total_confirmed: number;
  unique_attendees_checked_in: number;
  total_scan_records: number;
  attendance_rate_pct: number;
  no_shows: number;
}

function CheckinWorkspaceContent({
  event,
  access,
}: {
  event: EventOut;
  access: EventMyAccess | null;
}) {
  const isVolunteer = access?.role === "VOLUNTEER";
  const [checkpoints, setCheckpoints] = useState<CheckpointOut[]>([]);
  const [selectedCpId, setSelectedCpId] = useState("");
  const [records, setRecords] = useState<AttendanceRecordOut[]>([]);
  const [summary, setSummary] = useState<AttendanceSummary | null>(null);
  const [qrInput, setQrInput] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [online, setOnline] = useState(true);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const scannerRef = useRef<{ stop: () => Promise<void> } | null>(null);

  useEffect(() => {
    setOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const [cps, recs] = await Promise.all([
        v1Fetch<CheckpointOut[]>(`/events/${event.id}/checkpoints`),
        v1Fetch<AttendanceRecordOut[]>(`/events/${event.id}/attendance`).catch(() => []),
      ]);
      setCheckpoints(cps);
      if (cps.length > 0 && !selectedCpId) {
        setSelectedCpId(cps[0].id);
      }
      setRecords(recs);
      if (!isVolunteer) {
        const sum = await v1Fetch<AttendanceSummary>(
          `/events/${event.id}/attendance/summary`
        ).catch(() => null);
        setSummary(sum);
      }
    } catch (e: unknown) {
      setFeedback({
        ok: false,
        message: e instanceof Error ? e.message : "Failed to load attendance",
      });
    }
  }, [event.id, isVolunteer, selectedCpId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const submitQrToken = useCallback(
    async (token: string) => {
      if (!selectedCpId || !token.trim()) return;
      if (!navigator.onLine) {
        setFeedback({
          ok: false,
          message: "Offline — cannot verify QR credential against server right now.",
        });
        return;
      }
      const idemp = `${selectedCpId}_${token.trim()}_${Math.floor(Date.now() / 5000)}`;
      try {
        const res = await v1Fetch<AttendanceRecordOut>(
          `/events/${event.id}/attendance/scan`,
          {
            method: "POST",
            body: JSON.stringify({
              qr_code_token: token.trim(),
              checkpoint_id: selectedCpId,
              idempotency_key: idemp,
            }),
          }
        );
        setQrInput("");
        setFeedback({
          ok: true,
          message: `Checked in ${res.attendee_name || "Attendee"} at ${res.checkpoint_name}`,
        });
        await loadAll();
      } catch (e: unknown) {
        setFeedback({
          ok: false,
          message: e instanceof Error ? e.message : "Scan rejected",
        });
      }
    },
    [event.id, selectedCpId, loadAll]
  );

  const toggleCamera = async () => {
    if (cameraActive && scannerRef.current) {
      await scannerRef.current.stop().catch(() => {});
      scannerRef.current = null;
      setCameraActive(false);
      return;
    }
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const qr = new Html5Qrcode("cuebase-qr-reader");
      scannerRef.current = qr;
      setCameraActive(true);
      await qr.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: 220 },
        (decodedText) => {
          submitQrToken(decodedText);
        },
        () => {}
      );
    } catch (e: unknown) {
      setCameraActive(false);
      setFeedback({
        ok: false,
        message:
          e instanceof Error ? e.message : "Camera unavailable — use manual token entry",
      });
    }
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const handleExport = async () => {
    const token = getStoredToken();
    const res = await fetch(`${API_V1_URL}/events/${event.id}/attendance/export`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance-${event.slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-mono text-xs">
          {online ? (
            <span className="inline-flex items-center gap-1.5 text-[#2EC4B6]">
              <Wifi className="h-3.5 w-3.5" />
              ONLINE
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[#FF6B6B]">
              <WifiOff className="h-3.5 w-3.5" />
              OFFLINE (SERVER VERIFICATION PAUSED)
            </span>
          )}
        </div>

        {!isVolunteer && (
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 font-mono text-xs font-semibold text-foreground hover:border-[#7C3AED]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Attendance CSV</span>
          </button>
        )}
      </div>

      {summary && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            ["Confirmed", summary.total_confirmed],
            ["Unique Checked In", summary.unique_attendees_checked_in],
            ["Total Scans", summary.total_scan_records],
            ["Attendance Rate", `${summary.attendance_rate_pct}%`],
          ].map(([label, val]) => (
            <div key={String(label)} className="rounded-xl border border-border bg-surface p-4">
              <p className="font-mono text-[10px] uppercase text-muted-foreground">
                {label}
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-foreground">
                {val}
              </p>
            </div>
          ))}
        </div>
      )}

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.ok
              ? "border-[#2EC4B6]/50 bg-[#2EC4B6]/10 text-[#2EC4B6]"
              : "border-[#FF6B6B]/50 bg-[#FF6B6B]/10 text-[#FF6B6B]"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Scanner Desk */}
      <div className="rounded-xl border border-border bg-surface p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[11px] uppercase text-muted-foreground">
              Active Checkpoint
            </label>
            <select
              value={selectedCpId}
              onChange={(e) => setSelectedCpId(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground"
            >
              {checkpoints.length === 0 && (
                <option value="">No checkpoints available</option>
              )}
              {checkpoints.map((cp) => (
                <option key={cp.id} value={cp.id}>
                  {cp.name} ({cp.checkpoint_type})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={toggleCamera}
              disabled={!selectedCpId}
              className="crayon-btn inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#7C3AED] px-5 text-xs font-semibold text-white"
            >
              <Camera className="h-4 w-4" />
              <span>{cameraActive ? "Stop Camera Scanner" : "Start Camera QR Scanner"}</span>
            </button>
          </div>
        </div>

        <div id="cuebase-qr-reader" className={cameraActive ? "mt-4 max-w-sm" : "hidden"} />

        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            submitQrToken(qrInput);
          }}
          className="mt-5 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label className="flex items-center gap-1.5 font-mono text-[11px] uppercase text-muted-foreground">
              <QrCode className="h-3.5 w-3.5 text-[#7C3AED]" />
              <span>Manual QR Credential Entry</span>
            </label>
            <input
              type="text"
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
              placeholder="Paste or scan QR token..."
              className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground"
            />
          </div>
          <button
            type="submit"
            disabled={!selectedCpId || !qrInput.trim()}
            className="h-11 shrink-0 rounded-lg bg-foreground px-6 text-xs font-semibold text-background hover:opacity-90"
          >
            Verify &amp; Check In
          </button>
        </form>
      </div>

      {/* Recent Scans */}
      <div className="rounded-xl border border-border bg-surface p-5">
        <h2 className="font-display text-base font-bold text-foreground">
          Recent Check-Ins ({records.length})
        </h2>
        <div className="mt-3 divide-y divide-border">
          {records.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              No attendance scans recorded yet.
            </p>
          ) : (
            records.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between py-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-foreground">
                    {r.attendee_name || "Attendee"}
                  </p>
                  <p className="font-mono text-muted-foreground">
                    {r.checkpoint_name} · {r.method}
                    {r.attendee_email ? ` · ${r.attendee_email}` : ""}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-[#2EC4B6]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {r.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function CheckinPage() {
  const params = useParams<{ id: string }>();
  return (
    <Suspense fallback={<div className="p-8" />}>
      <EventWorkspaceShell eventId={params.id}>
        {({ event, access }) => (
          <CheckinWorkspaceContent event={event} access={access} />
        )}
      </EventWorkspaceShell>
    </Suspense>
  );
}
