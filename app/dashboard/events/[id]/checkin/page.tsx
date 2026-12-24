"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { Camera, CameraOff, CheckCircle2, Plus, ScanLine } from "lucide-react";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import { apiFetch, type EventManage } from "@/lib/api";

interface ScanResult {
  status:
    | "CHECKED_IN"
    | "ALREADY_CHECKED_IN"
    | "CHECKED_OUT"
    | "ALREADY_CHECKED_OUT"
    | "ERROR";
  message: string;
  attendee_name?: string;
  attendee_email?: string;
  tier_name?: string | null;
  checkpoint_name?: string;
  time: string;
}

function getEventDays(startDate: string, endDate?: string | null) {
  const start = new Date(`${startDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime())) {
    return [{ dayNumber: 1, label: "Day 1" }];
  }
  const end = endDate ? new Date(`${endDate}T00:00:00Z`) : start;
  const diffDays = Number.isNaN(end.getTime())
    ? 1
    : Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000) + 1);

  const days: { dayNumber: number; label: string }[] = [];
  for (let i = 0; i < Math.min(diffDays, 30); i++) {
    const d = new Date(start.getTime() + i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    days.push({ dayNumber: i + 1, label: `Day ${i + 1} (${iso})` });
  }
  return days;
}

function CheckinWorkspace({
  event,
  reload,
}: {
  event: EventManage;
  reload: () => Promise<void>;
}) {
  const days = useMemo(
    () => getEventDays(event.start_date, event.end_date),
    [event.start_date, event.end_date]
  );

  const [dayNumber, setDayNumber] = useState(1);
  const [action, setAction] = useState<"CHECK_IN" | "CHECK_OUT">("CHECK_IN");
  const [checkpointId, setCheckpointId] = useState(
    event.checkpoints[0]?.id || ""
  );
  const [newCpName, setNewCpName] = useState("");
  const [newCpMandatory, setNewCpMandatory] = useState(true);
  const [manualInput, setManualInput] = useState("");
  const [scannerActive, setScannerActive] = useState(false);
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);
  const [recentScans, setRecentScans] = useState<ScanResult[]>([]);
  const scannerRef = useRef<{ stop: () => Promise<void> } | null>(null);
  const processingRef = useRef(false);

  const canMultiCheckpoint = !event.is_free || event.has_extension_pack;
  const canManageCheckpoints =
    event.role === "OWNER" || event.role === "EVENT_MANAGEMENT";
  const canCreateCheckpoint = canMultiCheckpoint && canManageCheckpoints;

  useEffect(() => {
    if (!checkpointId && event.checkpoints[0]?.id) {
      setCheckpointId(event.checkpoints[0].id);
    }
  }, [event.checkpoints, checkpointId]);

  const submitCheckin = async (payload: {
    qr_token?: string;
    lookup?: string;
  }) => {
    if (!checkpointId) return;
    try {
      const res = await apiFetch<{
        status:
          | "CHECKED_IN"
          | "ALREADY_CHECKED_IN"
          | "CHECKED_OUT"
          | "ALREADY_CHECKED_OUT";
        action: "CHECK_IN" | "CHECK_OUT";
        day_number: number;
        message: string;
        attendee_name: string;
        attendee_email: string;
        tier_name?: string | null;
        checkpoint_name: string;
      }>(`/events/${event.id}/checkin`, {
        method: "POST",
        body: JSON.stringify({
          checkpoint_id: checkpointId,
          day_number: dayNumber,
          action,
          ...payload,
        }),
      });
      const entry: ScanResult = {
        status: res.status,
        message: res.message,
        attendee_name: res.attendee_name,
        attendee_email: res.attendee_email,
        tier_name: res.tier_name,
        checkpoint_name: res.checkpoint_name,
        time: new Date().toLocaleTimeString(),
      };
      setLastResult(entry);
      setRecentScans((prev) => [entry, ...prev].slice(0, 15));
    } catch (e: unknown) {
      const entry: ScanResult = {
        status: "ERROR",
        message: e instanceof Error ? e.message : "Invalid QR or lookup",
        time: new Date().toLocaleTimeString(),
      };
      setLastResult(entry);
    }
  };

  const handleManualSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    const val = manualInput.trim();
    setManualInput("");
    if (val.startsWith("CB-")) {
      await submitCheckin({ qr_token: val });
    } else {
      await submitCheckin({ lookup: val });
    }
  };

  const startScanner = async () => {
    const { Html5Qrcode } = await import("html5-qrcode");
    const qr = new Html5Qrcode("cuebase-qr-reader");
    scannerRef.current = qr;
    setScannerActive(true);
    try {
      await qr.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        async (decodedText: string) => {
          if (processingRef.current) return;
          processingRef.current = true;
          await submitCheckin({ qr_token: decodedText.trim() });
          setTimeout(() => {
            processingRef.current = false;
          }, 1500);
        },
        () => {}
      );
    } catch {
      setScannerActive(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
      } catch {
        // ignore
      }
      scannerRef.current = null;
    }
    setScannerActive(false);
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const handleCreateCheckpoint = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCpName.trim()) return;
    try {
      const cp = await apiFetch<{ id: string }>(
        `/events/${event.id}/checkpoints`,
        {
          method: "POST",
          body: JSON.stringify({
            name: newCpName.trim(),
            is_mandatory: newCpMandatory,
          }),
        }
      );
      setNewCpName("");
      await reload();
      setCheckpointId(cp.id);
    } catch (err: unknown) {
      setLastResult({
        status: "ERROR",
        message: err instanceof Error ? err.message : "Could not add checkpoint",
        time: new Date().toLocaleTimeString(),
      });
    }
  };

  const handleToggleMandatory = async (cpId: string, current: boolean) => {
    try {
      await apiFetch(`/events/${event.id}/checkpoints/${cpId}`, {
        method: "PATCH",
        body: JSON.stringify({ is_mandatory: !current }),
      });
      await reload();
    } catch (err: unknown) {
      setLastResult({
        status: "ERROR",
        message: err instanceof Error ? err.message : "Failed to update checkpoint",
        time: new Date().toLocaleTimeString(),
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Controls Bar: Day, Action (In/Out), Checkpoint */}
      <div className="grid grid-cols-1 gap-6 border-b border-white/8 pb-6 md:grid-cols-3 md:items-end">
        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Event Day
          </label>
          <select
            value={dayNumber}
            onChange={(e) => setDayNumber(Number(e.target.value))}
            className="mt-2 w-full border-b border-white/16 bg-[#09090B] pb-2 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
          >
            {days.map((d) => (
              <option key={d.dayNumber} value={d.dayNumber}>
                {d.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Active Checkpoint
          </label>
          <select
            value={checkpointId}
            onChange={(e) => setCheckpointId(e.target.value)}
            className="mt-2 w-full border-b border-white/16 bg-[#09090B] pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
          >
            {event.checkpoints.map((cp) => (
              <option key={cp.id} value={cp.id}>
                {cp.name} ({cp.is_mandatory ? "Mandatory" : "Optional"})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Scan Mode
          </label>
          <div className="mt-2 flex items-center gap-2">
            {(["CHECK_IN", "CHECK_OUT"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setAction(mode)}
                className={`flex-1 rounded-full py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                  action === mode
                    ? "bg-[#C4F05A] font-semibold text-black"
                    : "border border-white/12 text-[#92918F] hover:text-[#F5F5F0]"
                }`}
              >
                {mode === "CHECK_IN" ? "Check-In" : "Check-Out"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Checkpoint Management (Mandatory / Optional + Add on Paid/Pack) */}
      {canManageCheckpoints && (
        <div className="flex flex-col justify-between gap-4 border-b border-white/8 pb-6 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-3">
            {event.checkpoints.map((cp) => (
              <button
                key={cp.id}
                type="button"
                onClick={() => handleToggleMandatory(cp.id, cp.is_mandatory)}
                title="Click to toggle mandatory status"
                className="inline-flex items-center gap-2 border border-white/10 px-3 py-1.5 font-mono text-xs text-[#F5F5F0] hover:border-[#C4F05A]"
              >
                <span>{cp.name}</span>
                <span
                  className={
                    cp.is_mandatory ? "text-[#C4F05A]" : "text-[#92918F]"
                  }
                >
                  {cp.is_mandatory ? "MANDATORY" : "OPTIONAL"}
                </span>
              </button>
            ))}
          </div>

          {canCreateCheckpoint && (
            <form
              onSubmit={handleCreateCheckpoint}
              className="flex flex-wrap items-center gap-3"
            >
              <input
                type="text"
                value={newCpName}
                onChange={(e) => setNewCpName(e.target.value)}
                placeholder="New checkpoint name"
                className="border-b border-white/16 bg-transparent pb-1.5 text-xs text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
              <label className="inline-flex items-center gap-1.5 font-mono text-xs text-[#92918F]">
                <input
                  type="checkbox"
                  checked={newCpMandatory}
                  onChange={(e) => setNewCpMandatory(e.target.checked)}
                />
                <span>Mandatory</span>
              </label>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1 rounded-full border border-white/[0.14] px-3 font-mono text-xs text-[#C4F05A] hover:border-[#C4F05A]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* Feedback Banner */}
      {lastResult && (
        <div
          className={`border-l-4 p-4 ${
            lastResult.status === "CHECKED_IN" ||
            lastResult.status === "CHECKED_OUT"
              ? "border-[#C4F05A] bg-[#C4F05A]/10"
              : lastResult.status === "ALREADY_CHECKED_IN" ||
                lastResult.status === "ALREADY_CHECKED_OUT"
              ? "border-[#9878FF] bg-[#9878FF]/10"
              : "border-red-400 bg-red-500/10"
          }`}
        >
          <p className="font-mono text-xs uppercase tracking-wider text-[#F5F5F0]">
            {lastResult.status.replaceAll("_", " ")} · {lastResult.time}
          </p>
          <p className="mt-1 text-base font-semibold text-[#F5F5F0]">
            {lastResult.attendee_name
              ? `${lastResult.attendee_name} (${lastResult.attendee_email})`
              : lastResult.message}
          </p>
          {lastResult.attendee_name && (
            <p className="mt-0.5 text-xs text-[#92918F]">
              {lastResult.message}
              {lastResult.tier_name ? ` · ${lastResult.tier_name}` : ""}
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Live Camera QR Scanner */}
        <div className="border border-white/10 bg-[#121116] p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#C4F05A]">
              <ScanLine className="h-4 w-4" />
              <span>
                Live QR Scanner ({action === "CHECK_IN" ? "In" : "Out"} · Day{" "}
                {dayNumber})
              </span>
            </div>
            {scannerActive ? (
              <button
                type="button"
                onClick={stopScanner}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-red-400 hover:underline"
              >
                <CameraOff className="h-3.5 w-3.5" />
                <span>Stop Camera</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={startScanner}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#C4F05A] px-4 text-xs font-semibold text-black hover:bg-[#A5D94B] hover:text-black"
              >
                <Camera className="h-3.5 w-3.5 text-black" />
                <span>Start Camera</span>
              </button>
            )}
          </div>

          <div
            id="cuebase-qr-reader"
            className="mt-4 min-h-60 w-full overflow-hidden border border-white/8 bg-[#09090B]"
          />
        </div>

        {/* Manual QR / Email Lookup & Recent Scans */}
        <div className="space-y-6">
          <form
            onSubmit={handleManualSubmit}
            className="border border-white/10 bg-[#121116] p-6"
          >
            <label className="block font-mono text-xs uppercase tracking-wider text-[#92918F]">
              Manual QR Token or Attendee Email
            </label>
            <div className="mt-3 flex items-center gap-3">
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="CB-XXXX... or attendee@domain.com"
                className="w-full border-b border-white/16 bg-transparent pb-2 font-mono text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-[#C4F05A] px-5 text-xs font-semibold text-black hover:bg-[#A5D94B] hover:text-black"
              >
                {action === "CHECK_IN" ? "Check In" : "Check Out"}
              </button>
            </div>
          </form>

          <div className="border-t border-white/8 pt-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
              Recent Scans ({recentScans.length})
            </p>
            {recentScans.length === 0 ? (
              <p className="mt-3 text-xs text-[#92918F]">
                Live check-in and check-out scans from this session will appear
                here.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-white/8 border-y border-white/8">
                {recentScans.map((s, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2
                        className={`h-3.5 w-3.5 ${
                          s.status === "CHECKED_IN" || s.status === "CHECKED_OUT"
                            ? "text-[#C4F05A]"
                            : s.status === "ALREADY_CHECKED_IN" ||
                              s.status === "ALREADY_CHECKED_OUT"
                            ? "text-[#9878FF]"
                            : "text-red-400"
                        }`}
                      />
                      <span className="text-[#F5F5F0]">
                        {s.attendee_name || s.message}
                      </span>
                    </div>
                    <span className="font-mono text-[#92918F]">{s.time}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function EventCheckinInner() {
  const params = useParams<{ id: string }>();
  return (
    <EventWorkspaceShell eventId={params.id}>
      {({ event, reload }) => <CheckinWorkspace event={event} reload={reload} />}
    </EventWorkspaceShell>
  );
}

export default function EventCheckinPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse bg-white/4" />}>
      <EventCheckinInner />
    </Suspense>
  );
}
