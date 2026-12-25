"use client";

import EventThumbnail from "@/components/EventThumbnail";
import {
  EVENT_BG_PATTERNS,
  EVENT_FONT_PRESETS,
  EVENT_LAYOUT_FORMATS,
  EVENT_PAGE_THEMES,
  EVENT_THUMBNAIL_PRESETS,
} from "@/lib/eventThemes";

interface EventAppearancePickerProps {
  themePreset: string;
  onThemeChange: (id: string) => void;
  bgPattern: string;
  onBgPatternChange: (id: string) => void;
  layoutFormat?: string;
  onLayoutFormatChange?: (id: string) => void;
  fontPreset?: string;
  onFontPresetChange?: (id: string) => void;
  thumbnailPreset: string;
  onThumbnailPresetChange: (id: string) => void;
  thumbnailUrl: string;
  onThumbnailUrlChange: (url: string) => void;
  showDetailsOverThumbnail: boolean;
  onShowDetailsOverThumbnailChange: (val: boolean) => void;
  previewTitle?: string;
}

export default function EventAppearancePicker({
  themePreset,
  onThemeChange,
  bgPattern,
  onBgPatternChange,
  layoutFormat = "classic",
  onLayoutFormatChange,
  fontPreset = "geist",
  onFontPresetChange,
  thumbnailPreset,
  onThumbnailPresetChange,
  thumbnailUrl,
  onThumbnailUrlChange,
  showDetailsOverThumbnail,
  onShowDetailsOverThumbnailChange,
  previewTitle = "Your Event Title",
}: EventAppearancePickerProps) {
  return (
    <div className="space-y-6 border-t border-border pt-6">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF]">
          Public Page Customization
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Customize background color, pattern overlay, and event thumbnail
          style.
        </p>
      </div>

      {/* Background Theme Presets */}
      <div>
        <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          Page Background Theme
        </label>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {EVENT_PAGE_THEMES.map((t) => {
            const active = themePreset === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onThemeChange(t.id)}
                className={`flex items-center gap-3 border p-3 text-left transition-colors ${
                  active
                    ? "border-[#7C3AED] bg-muted/50"
                    : "border-border hover:border-white/25"
                }`}
              >
                <span
                  className="h-5 w-5 shrink-0 rounded-xl border border-white/20"
                  style={{ backgroundColor: t.swatchHex }}
                />
                <span className="truncate text-xs font-medium text-foreground">
                  {t.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Background Pattern Overlay */}
      <div>
        <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          Background Pattern Overlay
        </label>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {EVENT_BG_PATTERNS.map((pat) => {
            const active = bgPattern === pat.id;
            return (
              <button
                key={pat.id}
                type="button"
                onClick={() => onBgPatternChange(pat.id)}
                className={`flex items-center gap-3 border p-3 text-left transition-colors ${
                  active
                    ? "border-[#7C3AED] bg-muted/50"
                    : "border-border hover:border-white/25"
                }`}
              >
                <span
                  className="h-6 w-6 shrink-0 border border-white/15 bg-background"
                  style={{
                    backgroundImage: pat.backgroundImage,
                    backgroundSize: pat.backgroundSize,
                  }}
                />
                <span className="truncate text-xs font-medium text-foreground">
                  {pat.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Page UI Format */}
      {onLayoutFormatChange && (
        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Page UI Format
          </label>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {EVENT_LAYOUT_FORMATS.map((fmt) => {
              const active = layoutFormat === fmt.id;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => onLayoutFormatChange(fmt.id)}
                  className={`border p-3.5 text-left transition-colors ${
                    active
                      ? "border-[#7C3AED] bg-muted/50"
                      : "border-border hover:border-white/25"
                  }`}
                >
                  <p className="text-xs font-semibold text-foreground">
                    {fmt.name}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {fmt.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Typography / Font Preset */}
      {onFontPresetChange && (
        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Page Typography
          </label>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {EVENT_FONT_PRESETS.map((f) => {
              const active = fontPreset === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onFontPresetChange(f.id)}
                  className={`border p-3 text-left transition-colors ${
                    active
                      ? "border-[#7C3AED] bg-muted/50"
                      : "border-border hover:border-white/25"
                  }`}
                >
                  <p
                    className="text-sm font-semibold text-foreground"
                    style={{ fontFamily: f.fontFamily }}
                  >
                    {f.name}
                  </p>
                  <p className="mt-1 text-[10px] text-muted-foreground">{f.sample}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Thumbnail Presets */}
      <div>
        <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          Event Thumbnail Preset
        </label>
        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-8">
          {EVENT_THUMBNAIL_PRESETS.map((p) => {
            const active = !thumbnailUrl.trim() && thumbnailPreset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onThumbnailUrlChange("");
                  onThumbnailPresetChange(p.id);
                }}
                title={p.name}
                className={`group text-left transition-all ${
                  active
                    ? "ring-2 ring-[#C4F05A] ring-offset-2 ring-offset-[#09090B]"
                    : "opacity-80 hover:opacity-100"
                }`}
              >
                <EventThumbnail
                  preset={p.id}
                  title={p.name}
                  className="aspect-square w-full"
                />
                <p className="mt-1.5 truncate font-mono text-[10px] text-muted-foreground">
                  {p.name}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Thumbnail URL Override */}
      <div>
        <label className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          Or Custom Thumbnail Image URL (optional)
        </label>
        <input
          type="url"
          value={thumbnailUrl}
          onChange={(e) => onThumbnailUrlChange(e.target.value)}
          placeholder="https://images.unsplash.com/..."
          className="mt-2 w-full border-b border-border bg-transparent pb-2 text-sm text-foreground focus:border-[#7C3AED] focus:outline-none"
        />
      </div>

      {/* Overlay Event Details Toggle */}
      <div className="flex items-center justify-between gap-4 border-t border-border pt-5">
        <div>
          <p className="text-sm font-medium text-foreground">
            Show event details over thumbnail
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Overlay title, date, and venue on the bottom of{" "}
            <span className="text-foreground">{previewTitle}</span>&apos;s poster.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={showDetailsOverThumbnail}
          onClick={() =>
            onShowDetailsOverThumbnailChange(!showDetailsOverThumbnail)
          }
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-xl transition-colors ${
            showDetailsOverThumbnail ? "bg-[#7C3AED]" : "bg-white/15"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-xl bg-black transition-transform ${
              showDetailsOverThumbnail ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>
    </div>
  );
}
