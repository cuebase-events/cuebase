export interface EventThemePreset {
  id: string;
  name: string;
  bgClass: string;
  glowStyle: string;
  accentHex: string;
  swatchHex: string;
}

export const EVENT_PAGE_THEMES: EventThemePreset[] = [
  {
    id: "midnight",
    name: "Midnight Noir",
    bgClass: "bg-[#09090B]",
    glowStyle:
      "radial-gradient(ellipse 70% 45% at 50% 0%, rgba(196, 240, 90, 0.14), transparent 70%)",
    accentHex: "#C4F05A",
    swatchHex: "#C4F05A",
  },
  {
    id: "violet-aura",
    name: "Electric Violet",
    bgClass: "bg-[#0B0912]",
    glowStyle:
      "radial-gradient(ellipse 75% 50% at 50% 0%, rgba(152, 120, 255, 0.22), transparent 72%)",
    accentHex: "#9878FF",
    swatchHex: "#9878FF",
  },
  {
    id: "sunset-amber",
    name: "Sunset Ember",
    bgClass: "bg-[#110A08]",
    glowStyle:
      "radial-gradient(ellipse 75% 50% at 50% 0%, rgba(255, 122, 89, 0.22), transparent 72%)",
    accentHex: "#FF7A59",
    swatchHex: "#FF7A59",
  },
  {
    id: "ocean-slate",
    name: "Deep Ocean",
    bgClass: "bg-[#070D14]",
    glowStyle:
      "radial-gradient(ellipse 75% 50% at 50% 0%, rgba(56, 189, 248, 0.2), transparent 72%)",
    accentHex: "#38BDF8",
    swatchHex: "#38BDF8",
  },
  {
    id: "emerald-grid",
    name: "Emerald Matrix",
    bgClass: "bg-[#07100B]",
    glowStyle:
      "radial-gradient(ellipse 75% 50% at 50% 0%, rgba(52, 211, 153, 0.2), transparent 72%)",
    accentHex: "#34D399",
    swatchHex: "#34D399",
  },
  {
    id: "rose-mesh",
    name: "Rose Quartz",
    bgClass: "bg-[#12090F]",
    glowStyle:
      "radial-gradient(ellipse 75% 50% at 50% 0%, rgba(244, 114, 182, 0.2), transparent 72%)",
    accentHex: "#F472B6",
    swatchHex: "#F472B6",
  },
];

export function getEventTheme(themeId?: string | null): EventThemePreset {
  return (
    EVENT_PAGE_THEMES.find((t) => t.id === themeId) || EVENT_PAGE_THEMES[0]
  );
}

export interface BgPatternPreset {
  id: string;
  name: string;
  backgroundImage?: string;
  backgroundSize?: string;
}

export const EVENT_BG_PATTERNS: BgPatternPreset[] = [
  {
    id: "none",
    name: "Clean",
  },
  {
    id: "dots",
    name: "Dot Matrix",
    backgroundImage:
      "radial-gradient(rgba(255, 255, 255, 0.14) 1px, transparent 1px)",
    backgroundSize: "22px 22px",
  },
  {
    id: "grid",
    name: "Editorial Grid",
    backgroundImage:
      "linear-gradient(to right, rgba(255, 255, 255, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 1px, transparent 1px)",
    backgroundSize: "40px 40px",
  },
  {
    id: "diagonal",
    name: "Diagonal Hairline",
    backgroundImage:
      "repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0px, rgba(255, 255, 255, 0.05) 1px, transparent 1px, transparent 18px)",
  },
  {
    id: "cross",
    name: "Plus Mesh",
    backgroundImage:
      "radial-gradient(circle, rgba(255, 255, 255, 0.12) 1.2px, transparent 1.2px), linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px)",
    backgroundSize: "28px 28px",
  },
  {
    id: "scanlines",
    name: "Horizon Lines",
    backgroundImage:
      "repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.045) 0px, rgba(255, 255, 255, 0.045) 1px, transparent 1px, transparent 10px)",
  },
];

export function getBgPattern(patternId?: string | null): BgPatternPreset {
  return (
    EVENT_BG_PATTERNS.find((p) => p.id === patternId) || EVENT_BG_PATTERNS[0]
  );
}

export interface EventLayoutFormat {
  id: "classic" | "poster-left" | "split-hero" | "editorial";
  name: string;
  description: string;
}

export const EVENT_LAYOUT_FORMATS: EventLayoutFormat[] = [
  {
    id: "classic",
    name: "Classic Two-Column",
    description: "Event details & agenda on the left, poster & tickets on the right.",
  },
  {
    id: "poster-left",
    name: "Poster Left",
    description: "Poster & tickets pinned on the left, details & schedule on the right.",
  },
  {
    id: "split-hero",
    name: "Split Hero Banner",
    description: "Full-width poster + title hero at top, checkout & agenda below.",
  },
  {
    id: "editorial",
    name: "Centered Editorial",
    description: "Centered poster and single-column editorial reading flow.",
  },
];

export interface EventFontPreset {
  id: "geist" | "editorial-serif" | "display-grotesk" | "mono-tech";
  name: string;
  fontFamily: string;
  sample: string;
}

export const EVENT_FONT_PRESETS: EventFontPreset[] = [
  {
    id: "geist",
    name: "Geist Sans",
    fontFamily: "var(--font-geist-sans), sans-serif",
    sample: "Clean modern sans-serif",
  },
  {
    id: "editorial-serif",
    name: "Editorial Serif",
    fontFamily: "var(--font-event-serif), Georgia, serif",
    sample: "Classic conference & art-house serif",
  },
  {
    id: "display-grotesk",
    name: "Space Grotesk",
    fontFamily: "var(--font-event-display), sans-serif",
    sample: "Bold geometric tech display",
  },
  {
    id: "mono-tech",
    name: "Geist Mono",
    fontFamily: "var(--font-geist-mono), monospace",
    sample: "Developer & hackathon monospace",
  },
];

export function getEventFont(fontId?: string | null): EventFontPreset {
  return (
    EVENT_FONT_PRESETS.find((f) => f.id === fontId) || EVENT_FONT_PRESETS[0]
  );
}

export interface PageBlockItem {
  id: string;
  type: "poster" | "header" | "tickets" | "about" | "venue" | "sessions" | "speakers";
  col_span: 4 | 6 | 8 | 12;
  height: "compact" | "normal" | "tall";
  visible: boolean;
}

export const PAGE_BLOCK_LABELS: Record<PageBlockItem["type"], string> = {
  poster: "Event Poster / Thumbnail",
  header: "Event Title, Date & Venue",
  tickets: "Registration & Tickets",
  about: "About / Description",
  venue: "Venue & Map Details",
  sessions: "Sessions & Schedule",
  speakers: "Featured Speakers",
};

export const DEFAULT_PAGE_BLOCKS: PageBlockItem[] = [
  { id: "blk-header", type: "header", col_span: 8, height: "normal", visible: true },
  { id: "blk-poster", type: "poster", col_span: 4, height: "normal", visible: true },
  { id: "blk-about", type: "about", col_span: 8, height: "normal", visible: true },
  { id: "blk-tickets", type: "tickets", col_span: 4, height: "normal", visible: true },
  { id: "blk-venue", type: "venue", col_span: 12, height: "compact", visible: true },
  { id: "blk-sessions", type: "sessions", col_span: 12, height: "normal", visible: true },
  { id: "blk-speakers", type: "speakers", col_span: 12, height: "normal", visible: true },
];

export interface ThumbnailPreset {
  id: string;
  name: string;
  bg: string;
  primary: string;
  secondary: string;
  pattern: "orbit" | "prism" | "wave" | "iso" | "pulse" | "bauhaus" | "topo" | "horizon";
}

export const EVENT_THUMBNAIL_PRESETS: ThumbnailPreset[] = [
  {
    id: "lime-orbit",
    name: "Lime Orbit",
    bg: "#121116",
    primary: "#C4F05A",
    secondary: "#9878FF",
    pattern: "orbit",
  },
  {
    id: "violet-prism",
    name: "Violet Prism",
    bg: "#120F1D",
    primary: "#9878FF",
    secondary: "#C4F05A",
    pattern: "prism",
  },
  {
    id: "sunset-wave",
    name: "Sunset Wave",
    bg: "#1A0F0C",
    primary: "#FF7A59",
    secondary: "#F59E0B",
    pattern: "wave",
  },
  {
    id: "ocean-iso",
    name: "Ocean Grid",
    bg: "#0B1520",
    primary: "#38BDF8",
    secondary: "#818CF8",
    pattern: "iso",
  },
  {
    id: "emerald-pulse",
    name: "Emerald Pulse",
    bg: "#0A1712",
    primary: "#34D399",
    secondary: "#C4F05A",
    pattern: "pulse",
  },
  {
    id: "rose-bauhaus",
    name: "Rose Bauhaus",
    bg: "#190C14",
    primary: "#F472B6",
    secondary: "#FBBF24",
    pattern: "bauhaus",
  },
  {
    id: "mono-topo",
    name: "Mono Contour",
    bg: "#141417",
    primary: "#F5F5F0",
    secondary: "#92918F",
    pattern: "topo",
  },
  {
    id: "neon-horizon",
    name: "Neon Horizon",
    bg: "#0D0B14",
    primary: "#C4F05A",
    secondary: "#38BDF8",
    pattern: "horizon",
  },
];

export function getThumbnailPreset(presetId?: string | null): ThumbnailPreset {
  return (
    EVENT_THUMBNAIL_PRESETS.find((p) => p.id === presetId) ||
    EVENT_THUMBNAIL_PRESETS[0]
  );
}
