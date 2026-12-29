"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MapPin, UsersThree } from "@phosphor-icons/react";
import "leaflet/dist/leaflet.css";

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
  title = "Community Map",
}: {
  mode?: "display" | "picker";
  pins?: MapPinItem[];
  pickedLat?: number | null;
  pickedLng?: number | null;
  onPick?: (lat: number, lng: number) => void;
  title?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const layerGroupRef = useRef<any>(null);
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;

  const [activePin, setActivePin] = useState<MapPinItem | null>(
    pins.length > 0 ? pins[0] : null
  );

  // Initialize Leaflet map once on client
  useEffect(() => {
    let cancelled = false;
    if (!containerRef.current || mapRef.current) return;

    import("leaflet").then((L) => {
      if (cancelled || !containerRef.current) return;

      const initialCenter: [number, number] =
        mode === "picker" && pickedLat != null && pickedLng != null
          ? [pickedLat, pickedLng]
          : pins.length > 0
            ? [pins[0].latitude, pins[0].longitude]
            : [20.5937, 78.9629];

      const map = L.map(containerRef.current, {
        center: initialCenter,
        zoom: mode === "picker" && pickedLat != null ? 10 : 3,
        minZoom: 2,
        maxZoom: 18,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        {
          attribution: "&copy; OpenStreetMap &copy; CARTO",
          subdomains: "abcd",
          maxZoom: 19,
        }
      ).addTo(map);

      const layerGroup = L.layerGroup().addTo(map);
      mapRef.current = map;
      layerGroupRef.current = layerGroup;

      if (mode === "picker") {
        map.on("click", (ev: { latlng: { lat: number; lng: number } }) => {
          const lat = Number(ev.latlng.lat.toFixed(4));
          const lng = Number(ev.latlng.lng.toFixed(4));
          onPickRef.current?.(lat, lng);
        });
      }
    });

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerGroupRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // Sync markers whenever pins or pickedLat/pickedLng change
  useEffect(() => {
    let active = true;
    import("leaflet").then((L) => {
      if (!active || !mapRef.current || !layerGroupRef.current) return;
      const map = mapRef.current;
      const group = layerGroupRef.current;
      group.clearLayers();

      if (mode === "display") {
        const bounds: [number, number][] = [];
        for (const p of pins) {
          bounds.push([p.latitude, p.longitude]);
          const marker = L.circleMarker([p.latitude, p.longitude], {
            radius: 9,
            fillColor: "#D4F65A",
            color: "#18181B",
            weight: 2.5,
            opacity: 1,
            fillOpacity: 0.95,
          });
          marker.bindTooltip(
            `<strong>${p.name}</strong><br/>${[p.location, p.country].filter(Boolean).join(", ")}`,
            { direction: "top" }
          );
          marker.on("click", () => setActivePin(p));
          marker.addTo(group);
        }
        if (bounds.length === 1) {
          map.setView(bounds[0], 10);
        } else if (bounds.length > 1) {
          map.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 });
        }
      } else if (pickedLat != null && pickedLng != null) {
        L.circleMarker([pickedLat, pickedLng], {
          radius: 9,
          fillColor: "#D4F65A",
          color: "#18181B",
          weight: 2.5,
          opacity: 1,
          fillOpacity: 0.95,
        }).addTo(group);
      }
    });

    return () => {
      active = false;
    };
  }, [mode, pins, pickedLat, pickedLng]);

  const handleQuickCity = (lat: number, lng: number) => {
    onPick?.(lat, lng);
    if (mapRef.current) {
      mapRef.current.flyTo([lat, lng], 10, { duration: 0.6 });
    }
  };

  return (
    <div className="overflow-hidden rounded-3xl bg-[#18181B] p-4 text-white sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2">
          <MapPin size={16} weight="duotone" className="text-[#D4F65A]" />
          <span className="text-sm font-bold tracking-tight">{title}</span>
        </div>
        {mode === "display" ? (
          <span className="text-xs text-zinc-400 tabular-nums">
            {pins.length} pinned {pins.length === 1 ? "group" : "groups"} · scroll or +/− to zoom
          </span>
        ) : (
          <span className="text-xs text-zinc-400 tabular-nums">
            {pickedLat != null && pickedLng != null
              ? `${pickedLat.toFixed(4)}, ${pickedLng.toFixed(4)}`
              : "Click anywhere on the map to drop pin"}
          </span>
        )}
      </div>

      <div
        ref={containerRef}
        className={`relative z-0 w-full overflow-hidden rounded-2xl border border-white/10 ${
          mode === "picker" ? "h-[240px]" : "h-[280px] sm:h-[320px]"
        }`}
      />

      {mode === "display" && activePin && (
        <div className="mt-3.5 flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 sm:flex-row sm:items-center">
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
          <span className="text-[11px] text-zinc-400">Quick zoom:</span>
          {QUICK_CITIES.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => handleQuickCity(c.lat, c.lng)}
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
