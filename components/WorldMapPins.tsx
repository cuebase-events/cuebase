"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { MapPin, UsersThree } from "@phosphor-icons/react";

export interface MapPinItem {
  id: string;
  name: string;
  slug: string;
  location?: string;
  country?: string;
  members_count?: number;
  latitude: number;
  longitude: number;
  networkName?: string;
}

function project(lat: number, lng: number) {
  const x = ((lng + 180) / 360) * 1000;
  const y = ((90 - lat) / 180) * 500;
  return { x, y };
}

function unproject(xNorm: number, yNorm: number) {
  const lng = Number((xNorm * 360 - 180).toFixed(4));
  const lat = Number((90 - yNorm * 180).toFixed(4));
  return { lat, lng };
}

const QUICK_CITIES: { label: string; lat: number; lng: number }[] = [
  { label: "Bengaluru", lat: 12.9716, lng: 77.5946 },
  { label: "Mumbai", lat: 19.076, lng: 72.8777 },
  { label: "Delhi", lat: 28.6139, lng: 77.209 },
  { label: "Singapore", lat: 1.3521, lng: 103.8198 },
  { label: "London", lat: 51.5072, lng: -0.1276 },
  { label: "New York", lat: 40.7128, lng: -74.006 },
  { label: "San Francisco", lat: 37.7749, lng: -122.4194 },
];

export function WorldMapPins({
  mode = "display",
  pins = [],
  pickedLat,
  pickedLng,
  onPick,
  title = "Global Community Map",
}: {
  mode?: "display" | "picker";
  pins?: MapPinItem[];
  pickedLat?: number | null;
  pickedLng?: number | null;
  onPick?: (lat: number, lng: number) => void;
  title?: string;
}) {
  const [activePin, setActivePin] = useState<MapPinItem | null>(
    pins.length > 0 ? pins[0] : null
  );

  const handleSvgClick = (e: MouseEvent<SVGSVGElement>) => {
    if (mode !== "picker" || !onPick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xNorm = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const yNorm = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const { lat, lng } = unproject(xNorm, yNorm);
    onPick(lat, lng);
  };

  const pickedPt =
    pickedLat != null && pickedLng != null ? project(pickedLat, pickedLng) : null;

  return (
    <div className="overflow-hidden rounded-3xl bg-[#18181B] p-5 text-white sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
        <div className="flex items-center gap-2">
          <MapPin size={16} weight="duotone" className="text-[#D4F65A]" />
          <span className="text-sm font-bold tracking-tight">{title}</span>
        </div>
        {mode === "display" ? (
          <span className="text-xs text-zinc-400 tabular-nums">
            {pins.length} pinned {pins.length === 1 ? "group" : "groups"}
          </span>
        ) : (
          <span className="text-xs text-zinc-400 tabular-nums">
            {pickedLat != null && pickedLng != null
              ? `${pickedLat.toFixed(2)}, ${pickedLng.toFixed(2)}`
              : "Click map to drop pin"}
          </span>
        )}
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0F0F12]">
        <svg
          viewBox="0 0 1000 500"
          onClick={handleSvgClick}
          className={`h-auto w-full select-none ${mode === "picker" ? "cursor-crosshair" : ""}`}
        >
          {/* Lat/Lng subtle grid */}
          {[125, 250, 375].map((y) => (
            <line
              key={`h-${y}`}
              x1={0}
              y1={y}
              x2={1000}
              y2={y}
              stroke="#27272A"
              strokeWidth={0.75}
              strokeDasharray="4 4"
            />
          ))}
          {[250, 500, 750].map((x) => (
            <line
              key={`v-${x}`}
              x1={x}
              y1={0}
              x2={x}
              y2={500}
              stroke="#27272A"
              strokeWidth={0.75}
              strokeDasharray="4 4"
            />
          ))}

          {/* Simplified equirectangular continent silhouettes */}
          <g fill="#27272A" stroke="#3F3F46" strokeWidth={0.8}>
            {/* North America */}
            <path d="M 85 75 L 255 60 L 315 110 L 290 175 L 235 205 L 210 245 L 185 225 L 145 185 L 95 140 Z" />
            {/* South America */}
            <path d="M 245 255 L 325 270 L 365 325 L 330 420 L 285 455 L 265 390 L 245 315 Z" />
            {/* Europe */}
            <path d="M 465 75 L 575 65 L 595 120 L 555 155 L 485 155 L 460 120 Z" />
            {/* Africa */}
            <path d="M 470 170 L 565 170 L 605 235 L 580 345 L 535 395 L 495 340 L 455 245 Z" />
            {/* Asia */}
            <path d="M 580 65 L 860 70 L 900 135 L 845 205 L 775 245 L 710 250 L 660 215 L 605 170 L 575 125 Z" />
            {/* Australia */}
            <path d="M 785 320 L 890 325 L 905 395 L 835 415 L 775 380 Z" />
          </g>

          {/* Display Pins */}
          {mode === "display" &&
            pins.map((p) => {
              const { x, y } = project(p.latitude, p.longitude);
              const isActive = activePin?.id === p.id;
              return (
                <g
                  key={p.id}
                  className="cursor-pointer"
                  onClick={() => setActivePin(p)}
                  onMouseEnter={() => setActivePin(p)}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={isActive ? 14 : 9}
                    fill="#D4F65A"
                    fillOpacity={0.22}
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r={isActive ? 6 : 4.5}
                    fill="#D4F65A"
                    stroke="#18181B"
                    strokeWidth={1.5}
                  />
                </g>
              );
            })}

          {/* Picker Pin */}
          {mode === "picker" && pickedPt && (
            <g>
              <circle
                cx={pickedPt.x}
                cy={pickedPt.y}
                r={14}
                fill="#D4F65A"
                fillOpacity={0.25}
              />
              <circle
                cx={pickedPt.x}
                cy={pickedPt.y}
                r={6}
                fill="#D4F65A"
                stroke="#18181B"
                strokeWidth={1.5}
              />
            </g>
          )}
        </svg>
      </div>

      {mode === "display" && activePin && (
        <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">
              {activePin.name}
            </p>
            <p className="text-xs text-zinc-400">
              {[activePin.location, activePin.country].filter(Boolean).join(", ")}
              {activePin.networkName ? ` · ${activePin.networkName}` : ""}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            {typeof activePin.members_count === "number" && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-[#D4F65A]">
                <UsersThree size={13} weight="duotone" />
                {activePin.members_count}
              </span>
            )}
            <Link
              href={`/groups/${activePin.slug}`}
              className="inline-flex h-8 items-center rounded-full bg-[#D4F65A] px-3.5 text-[11px] font-bold text-[#18181B]"
            >
              View Group
            </Link>
          </div>
        </div>
      )}

      {mode === "picker" && onPick && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-zinc-400">Quick pin:</span>
          {QUICK_CITIES.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => onPick(c.lat, c.lng)}
              className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:border-[#D4F65A] hover:text-[#D4F65A]"
            >
              {c.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
