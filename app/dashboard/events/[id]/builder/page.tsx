"use client";

import { Suspense, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  RotateCcw,
  Save,
} from "lucide-react";
import EventThumbnail from "@/components/EventThumbnail";
import { EventWorkspaceShell } from "@/components/dashboard/EventWorkspaceShell";
import { apiFetch, type EventManage, type PageBlockConfig } from "@/lib/api";
import {
  DEFAULT_PAGE_BLOCKS,
  EVENT_FONT_PRESETS,
  EVENT_LAYOUT_FORMATS,
  PAGE_BLOCK_LABELS,
  getBgPattern,
  getEventFont,
  getEventTheme,
} from "@/lib/eventThemes";

const COL_SPAN_CLASS: Record<number, string> = {
  4: "lg:col-span-4",
  6: "lg:col-span-6",
  8: "lg:col-span-8",
  12: "lg:col-span-12",
};

const HEIGHT_CLASS: Record<PageBlockConfig["height"], string> = {
  compact: "min-h-24 py-3",
  normal: "min-h-36 py-5",
  tall: "min-h-56 py-7",
};

function snapColSpan(ratio: number): 4 | 6 | 8 | 12 {
  if (ratio <= 0.4) return 4;
  if (ratio <= 0.58) return 6;
  if (ratio <= 0.82) return 8;
  return 12;
}

function PageBuilderWorkspace({
  event,
  reload,
}: {
  event: EventManage;
  reload: () => Promise<void>;
}) {
  const [customEnabled, setCustomEnabled] = useState(
    Boolean(event.custom_layout_enabled)
  );
  const [layoutFormat, setLayoutFormat] = useState(
    event.layout_format || "classic"
  );
  const [fontPreset, setFontPreset] = useState(event.font_preset || "geist");
  const [blocks, setBlocks] = useState<PageBlockConfig[]>(
    event.page_blocks && event.page_blocks.length > 0
      ? event.page_blocks
      : DEFAULT_PAGE_BLOCKS
  );

  const [dragId, setDragId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const gridRef = useRef<HTMLDivElement>(null);

  const theme = getEventTheme(event.theme_preset);
  const bgPattern = getBgPattern(event.bg_pattern);
  const font = getEventFont(fontPreset);

  const handleDropOn = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    setBlocks((prev) => {
      const fromIdx = prev.findIndex((b) => b.id === dragId);
      const toIdx = prev.findIndex((b) => b.id === targetId);
      if (fromIdx < 0 || toIdx < 0) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
    setDragId(null);
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    setBlocks((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const updateBlock = (
    id: string,
    patch: Partial<Pick<PageBlockConfig, "col_span" | "height" | "visible">>
  ) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...patch } : b))
    );
  };

  const startEdgeResize = (blockId: string, startX: number) => {
    const gridEl = gridRef.current;
    if (!gridEl) return;
    const gridRect = gridEl.getBoundingClientRect();
    const blockEl = gridEl.querySelector(
      `[data-block-id="${blockId}"]`
    ) as HTMLElement | null;
    if (!blockEl) return;
    const startWidth = blockEl.getBoundingClientRect().width;

    const onMove = (ev: MouseEvent) => {
      const dx = ev.clientX - startX;
      const nextRatio = Math.max(
        0.25,
        Math.min(1, (startWidth + dx) / gridRect.width)
      );
      updateBlock(blockId, { col_span: snapColSpan(nextRatio) });
    };

    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      await apiFetch(`/events/${event.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          custom_layout_enabled: customEnabled,
          layout_format: layoutFormat,
          font_preset: fontPreset,
          page_blocks: blocks,
        }),
      });
      setMsg("Page layout saved!");
      await reload();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to save layout");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setBlocks(DEFAULT_PAGE_BLOCKS);
    setCustomEnabled(true);
  };

  return (
    <div className="space-y-8">
      {/* Header & Save */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/8 pb-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-[#F5F5F0]">
            Event Page Builder
          </h2>
          <p className="mt-1 text-xs text-[#92918F]">
            Switch UI formats &amp; fonts, or drag, drop, and resize blocks for
            a custom layout.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/[0.14] px-4 text-xs font-medium text-[#92918F] hover:text-[#F5F5F0]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#C4F05A] px-5 text-xs font-semibold text-black hover:bg-[#A5D94B] hover:text-black disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5 text-black" />
            <span>{saving ? "Saving..." : "Save Layout"}</span>
          </button>
        </div>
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

      {/* Format, Font & Custom Mode Controls */}
      <div className="grid grid-cols-1 gap-6 border-b border-white/8 pb-6 md:grid-cols-3">
        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Preset Format
          </label>
          <select
            value={layoutFormat}
            onChange={(e) => setLayoutFormat(e.target.value)}
            className="mt-2 w-full border-b border-white/16 bg-[#09090B] pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
          >
            {EVENT_LAYOUT_FORMATS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[#92918F]">
            Typography / Font
          </label>
          <select
            value={fontPreset}
            onChange={(e) => setFontPreset(e.target.value)}
            className="mt-2 w-full border-b border-white/16 bg-[#09090B] pb-2 text-sm text-[#F5F5F0] focus:border-[#C4F05A] focus:outline-none"
          >
            {EVENT_FONT_PRESETS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between border border-white/10 bg-[#121116] px-4 py-3">
          <div>
            <p className="text-xs font-medium text-[#F5F5F0]">
              Use Drag &amp; Drop Grid
            </p>
            <p className="text-[11px] text-[#92918F]">
              Override preset format below
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={customEnabled}
            onClick={() => setCustomEnabled((v) => !v)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              customEnabled ? "bg-[#C4F05A]" : "bg-white/15"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-black transition-transform ${
                customEnabled ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Live Drag-and-Drop + Resizable Canvas */}
      <div
        className={`relative border border-white/12 p-5 sm:p-8 ${theme.bgClass}`}
        style={{ fontFamily: font.fontFamily }}
      >
        {bgPattern.backgroundImage && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: bgPattern.backgroundImage,
              backgroundSize: bgPattern.backgroundSize,
            }}
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: theme.glowStyle }}
        />

        <div className="relative mb-4 flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#C4F05A]">
            Interactive Canvas — Drag blocks to reorder, drag right edge or click
            width to resize
          </span>
        </div>

        <div
          ref={gridRef}
          className="relative grid grid-cols-1 gap-4 lg:grid-cols-12"
        >
          {blocks.map((blk, idx) => (
            <div
              key={blk.id}
              data-block-id={blk.id}
              draggable
              onDragStart={() => setDragId(blk.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDropOn(blk.id)}
              className={`relative border bg-[#121116]/90 px-4 backdrop-blur-sm transition-all ${
                COL_SPAN_CLASS[blk.col_span]
              } ${HEIGHT_CLASS[blk.height]} ${
                dragId === blk.id
                  ? "border-[#C4F05A] opacity-60"
                  : blk.visible
                  ? "border-white/15 hover:border-[#C4F05A]/60"
                  : "border-white/8 opacity-45"
              }`}
            >
              {/* Block Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-2.5">
                <div className="flex items-center gap-2">
                  <GripVertical className="h-4 w-4 cursor-grab text-[#92918F]" />
                  <span className="font-mono text-xs font-semibold text-[#F5F5F0]">
                    {PAGE_BLOCK_LABELS[blk.type]}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                  {([4, 6, 8, 12] as const).map((span) => (
                    <button
                      key={span}
                      type="button"
                      onClick={() => updateBlock(blk.id, { col_span: span })}
                      className={`px-1.5 py-0.5 border ${
                        blk.col_span === span
                          ? "border-[#C4F05A] bg-[#C4F05A] font-semibold text-black"
                          : "border-white/10 text-[#92918F] hover:text-[#F5F5F0]"
                      }`}
                    >
                      {span === 12
                        ? "Full"
                        : span === 8
                        ? "2/3"
                        : span === 6
                        ? "1/2"
                        : "1/3"}
                    </button>
                  ))}

                  {(["compact", "normal", "tall"] as const).map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => updateBlock(blk.id, { height: h })}
                      className={`px-1.5 py-0.5 border uppercase ${
                        blk.height === h
                          ? "border-[#9878FF] text-[#9878FF]"
                          : "border-white/10 text-[#92918F]"
                      }`}
                    >
                      {h[0]}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => moveBlock(idx, -1)}
                    aria-label="Move up"
                    className="p-1 text-[#92918F] hover:text-[#F5F5F0]"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveBlock(idx, 1)}
                    aria-label="Move down"
                    className="p-1 text-[#92918F] hover:text-[#F5F5F0]"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateBlock(blk.id, { visible: !blk.visible })
                    }
                    aria-label="Toggle visibility"
                    className="p-1 text-[#92918F] hover:text-[#C4F05A]"
                  >
                    {blk.visible ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Mini Preview Content */}
              <div className="mt-3 text-xs text-[#92918F]">
                {blk.type === "poster" && (
                  <div className="max-w-36">
                    <EventThumbnail
                      preset={event.thumbnail_preset}
                      imageUrl={event.thumbnail_url}
                      title={event.title}
                      className="aspect-square w-full"
                    />
                  </div>
                )}
                {blk.type === "header" && (
                  <div>
                    <p className="font-mono text-[10px] uppercase text-[#C4F05A]">
                      {event.category}
                    </p>
                    <p className="mt-1 text-base font-semibold text-[#F5F5F0]">
                      {event.title}
                    </p>
                    <p className="mt-1 font-mono text-[11px]">
                      {event.start_date} · {event.venue_name}
                    </p>
                  </div>
                )}
                {blk.type === "tickets" && (
                  <p>
                    {event.is_free
                      ? "Free Registration Card"
                      : `${event.tiers.length} Paid Ticket Tier(s) + Razorpay`}
                  </p>
                )}
                {blk.type === "about" && (
                  <p className="line-clamp-2">
                    {event.description || "Event description appears here."}
                  </p>
                )}
                {blk.type === "venue" && (
                  <p>
                    {event.venue_name}
                    {event.city ? `, ${event.city}` : ""}
                  </p>
                )}
                {blk.type === "sessions" && (
                  <p>Chronological Sessions &amp; Schedule grouped by track</p>
                )}
                {blk.type === "speakers" && (
                  <p>Featured Speakers lineup with bio modal</p>
                )}
              </div>

              {/* Right-Edge Drag Resize Handle */}
              <div
                onMouseDown={(e) => {
                  e.preventDefault();
                  startEdgeResize(blk.id, e.clientX);
                }}
                title="Drag to resize width"
                className="absolute top-0 right-0 hidden h-full w-2 cursor-ew-resize bg-transparent transition-colors hover:bg-[#C4F05A]/40 lg:block"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function EventBuilderInner() {
  const params = useParams<{ id: string }>();
  return (
    <EventWorkspaceShell eventId={params.id}>
      {({ event, reload }) => (
        <PageBuilderWorkspace event={event} reload={reload} />
      )}
    </EventWorkspaceShell>
  );
}

export default function EventBuilderPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse bg-white/4" />}>
      <EventBuilderInner />
    </Suspense>
  );
}
