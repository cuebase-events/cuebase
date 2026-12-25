import { getThumbnailPreset } from "@/lib/eventThemes";

export interface ThumbnailOverlayDetails {
  title: string;
  category?: string;
  dateLabel?: string;
  venueLabel?: string;
}

interface EventThumbnailProps {
  preset?: string | null;
  imageUrl?: string | null;
  title?: string;
  className?: string;
  overlayDetails?: ThumbnailOverlayDetails | null;
}

export default function EventThumbnail({
  preset,
  imageUrl,
  title = "Event thumbnail",
  className = "aspect-square w-full",
  overlayDetails,
}: EventThumbnailProps) {
  const p = getThumbnailPreset(preset);

  return (
    <div
      className={`relative overflow-hidden border border-border ${className}`}
      style={{ backgroundColor: imageUrl ? "#121116" : p.bg }}
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={title}
          className="h-full w-full object-cover"
        />
      ) : (
        <svg
          viewBox="0 0 400 400"
          className="h-full w-full"
          aria-label={title}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id={`g-${p.id}`} cx="50%" cy="40%" r="65%">
              <stop offset="0%" stopColor={p.primary} stopOpacity="0.32" />
              <stop offset="100%" stopColor={p.bg} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="400" fill={p.bg} />
          <rect width="400" height="400" fill={`url(#g-${p.id})`} />

          {p.pattern === "orbit" && (
            <g fill="none" strokeWidth="1.5">
              <circle cx="200" cy="200" r="65" stroke={p.primary} strokeOpacity="0.7" />
              <circle cx="200" cy="200" r="115" stroke={p.primary} strokeOpacity="0.35" />
              <circle cx="200" cy="200" r="165" stroke={p.secondary} strokeOpacity="0.3" />
              <circle cx="265" cy="200" r="7" fill={p.primary} />
              <circle cx="115" cy="118" r="5" fill={p.secondary} />
            </g>
          )}

          {p.pattern === "prism" && (
            <g fill="none" strokeWidth="1.5">
              <polygon points="200,45 340,290 60,290" stroke={p.primary} strokeOpacity="0.75" />
              <polygon points="200,95 300,270 100,270" stroke={p.secondary} strokeOpacity="0.5" />
              <line x1="200" y1="45" x2="200" y2="355" stroke={p.primary} strokeOpacity="0.25" />
            </g>
          )}

          {p.pattern === "wave" && (
            <g fill="none" strokeWidth="2">
              <path d="M0 240 Q100 180 200 240 T400 240" stroke={p.primary} strokeOpacity="0.85" />
              <path d="M0 275 Q100 215 200 275 T400 275" stroke={p.secondary} strokeOpacity="0.55" />
              <path d="M0 310 Q100 250 200 310 T400 310" stroke={p.primary} strokeOpacity="0.35" />
              <circle cx="200" cy="135" r="46" fill={p.primary} fillOpacity="0.25" stroke={p.primary} />
            </g>
          )}

          {p.pattern === "iso" && (
            <g fill="none" stroke={p.primary} strokeOpacity="0.35" strokeWidth="1.2">
              <path d="M0 100 L400 300 M0 180 L400 380 M0 20 L400 220" />
              <path d="M400 100 L0 300 M400 180 L0 380 M400 20 L0 220" stroke={p.secondary} strokeOpacity="0.35" />
              <rect x="140" y="140" width="120" height="120" stroke={p.primary} strokeOpacity="0.8" strokeWidth="2" />
            </g>
          )}

          {p.pattern === "pulse" && (
            <g fill="none" strokeWidth="1.5">
              <path d="M40 320 A160 160 0 0 1 360 320" stroke={p.primary} strokeOpacity="0.8" />
              <path d="M90 320 A110 110 0 0 1 310 320" stroke={p.secondary} strokeOpacity="0.55" />
              <path d="M140 320 A60 60 0 0 1 260 320" stroke={p.primary} strokeOpacity="0.4" />
              <circle cx="200" cy="320" r="10" fill={p.primary} />
            </g>
          )}

          {p.pattern === "bauhaus" && (
            <g>
              <circle cx="145" cy="155" r="70" fill={p.primary} fillOpacity="0.75" />
              <rect x="185" y="175" width="125" height="125" fill={p.secondary} fillOpacity="0.65" />
              <circle cx="275" cy="120" r="35" fill="none" stroke="#F5F5F0" strokeWidth="2" />
            </g>
          )}

          {p.pattern === "topo" && (
            <g fill="none" stroke={p.primary} strokeWidth="1.2">
              <ellipse cx="200" cy="200" rx="150" ry="95" strokeOpacity="0.25" />
              <ellipse cx="205" cy="195" rx="115" ry="70" strokeOpacity="0.4" />
              <ellipse cx="210" cy="190" rx="80" ry="48" strokeOpacity="0.6" />
              <ellipse cx="215" cy="185" rx="45" ry="26" strokeOpacity="0.85" />
            </g>
          )}

          {p.pattern === "horizon" && (
            <g fill="none" strokeWidth="1.5">
              <line x1="0" y1="220" x2="400" y2="220" stroke={p.primary} strokeOpacity="0.9" />
              <line x1="200" y1="220" x2="20" y2="400" stroke={p.secondary} strokeOpacity="0.45" />
              <line x1="200" y1="220" x2="110" y2="400" stroke={p.secondary} strokeOpacity="0.45" />
              <line x1="200" y1="220" x2="290" y2="400" stroke={p.secondary} strokeOpacity="0.45" />
              <line x1="200" y1="220" x2="380" y2="400" stroke={p.secondary} strokeOpacity="0.45" />
              <line x1="0" y1="270" x2="400" y2="270" stroke={p.primary} strokeOpacity="0.3" />
              <line x1="0" y1="330" x2="400" y2="330" stroke={p.primary} strokeOpacity="0.3" />
            </g>
          )}
        </svg>
      )}

      {overlayDetails && (
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/45 to-transparent p-5">
          {overlayDetails.category && (
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7C3AED] dark:text-[#9878FF]">
              {overlayDetails.category}
            </span>
          )}
          <p className="mt-1 line-clamp-2 text-lg font-semibold leading-snug text-foreground">
            {overlayDetails.title}
          </p>
          {(overlayDetails.dateLabel || overlayDetails.venueLabel) && (
            <p className="mt-1.5 truncate font-mono text-[11px] text-foreground/80">
              {[overlayDetails.dateLabel, overlayDetails.venueLabel]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
