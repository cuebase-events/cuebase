"use client";

import { useMemo, useState, type MouseEvent } from "react";
import Link from "next/link";
import { geoGraticule10, geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import countriesAtlas from "world-atlas/countries-110m.json";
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

const WIDTH = 960;
const HEIGHT = 480;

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

  const { projection, countryPaths, graticulePath, spherePath } = useMemo(() => {
    const topo = countriesAtlas as unknown as Topology;
    const countriesGeo = feature(
      topo,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (topo.objects as any).countries
    );
    const proj = geoNaturalEarth1().fitExtent(
      [
        [16, 16],
        [WIDTH - 16, HEIGHT - 16],
      ],
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      countriesGeo as any
    );
    const pathGen = geoPath(proj);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const features = ((countriesGeo as any).features || []) as any[];
    return {
      projection: proj,
      countryPaths: features.map((f, idx) => ({
        key: String(f.id ?? idx),
        d: pathGen(f) || "",
      })),
      graticulePath: pathGen(geoGraticule10()) || "",
      spherePath: pathGen({ type: "Sphere" }) || "",
    };
  }, []);

  const handleSvgClick = (e: MouseEvent<SVGSVGElement>) => {
    if (mode !== "picker" || !onPick || !projection.invert) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * WIDTH;
    const y = ((e.clientY - rect.top) / rect.height) * HEIGHT;
    const coords = projection.invert([x, y]);
    if (!coords) return;
    const [lng, lat] = coords;
    if (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    ) {
      onPick(Number(lat.toFixed(4)), Number(lng.toFixed(4)));
    }
  };

  const pickedPt =
    pickedLat != null && pickedLng != null
      ? projection([pickedLng, pickedLat])
      : null;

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

      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B0B0E]">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          onClick={handleSvgClick}
          className={`h-auto w-full select-none ${mode === "picker" ? "cursor-crosshair" : ""}`}
        >
          {spherePath && (
            <path d={spherePath} fill="#111115" stroke="#27272A" strokeWidth={1} />
          )}
          {graticulePath && (
            <path
              d={graticulePath}
              fill="none"
              stroke="#1F1F26"
              strokeWidth={0.6}
            />
          )}

          <g>
            {countryPaths.map((c) => (
              <path
                key={c.key}
                d={c.d}
                fill="#27272A"
                stroke="#3F3F46"
                strokeWidth={0.5}
              />
            ))}
          </g>

          {mode === "display" &&
            pins.map((p) => {
              const pt = projection([p.longitude, p.latitude]);
              if (!pt) return null;
              const [x, y] = pt;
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
                    fillOpacity={0.25}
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

          {mode === "picker" && pickedPt && (
            <g>
              <circle
                cx={pickedPt[0]}
                cy={pickedPt[1]}
                r={14}
                fill="#D4F65A"
                fillOpacity={0.28}
              />
              <circle
                cx={pickedPt[0]}
                cy={pickedPt[1]}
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
