import type { ReactNode } from "react";

export function CrayonUnderline({
  color = "#FF6B6B",
  className = "",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 220 14"
      fill="none"
      aria-hidden="true"
      className={`w-full overflow-visible ${className}`}
      preserveAspectRatio="none"
    >
      <path
        d="M3 9.5C48 3.5 112 2.5 217 8.5"
        stroke={color}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M14 12C68 7.5 144 6.5 204 11"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />
    </svg>
  );
}

export function CrayonDivider({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 18"
      fill="none"
      aria-hidden="true"
      className={`h-4 w-full text-border ${className}`}
      preserveAspectRatio="none"
    >
      <path
        d="M0 9C150 2 300 15 450 8C600 1 750 15 900 9C1050 3 1140 12 1200 8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="6 6"
      />
    </svg>
  );
}

export function CrayonDoodleArrow({
  color = "#7C3AED",
  className = "",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4 26C18 12 38 10 56 17"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M46 9L58 17.5L46 24"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CrayonHeroComposition() {
  return (
    <div className="relative mx-auto w-full max-w-md select-none">
      <svg
        viewBox="0 0 420 340"
        fill="none"
        aria-hidden="true"
        className="w-full"
      >
        {/* Organic sunshine blob */}
        <path
          d="M84 54C135 22 248 16 305 58C362 100 392 178 352 246C312 314 196 324 114 290C32 256 33 86 84 54Z"
          fill="#FFD166"
          fillOpacity="0.32"
        />
        {/* Sketch card 1: Meetup Calendar */}
        <g transform="translate(36 48) rotate(-3)">
          <rect
            x="4"
            y="4"
            width="210"
            height="148"
            rx="10"
            fill="currentColor"
            className="text-foreground"
          />
          <rect
            x="0"
            y="0"
            width="210"
            height="148"
            rx="10"
            fill="var(--surface)"
            stroke="var(--foreground)"
            strokeWidth="2.5"
          />
          <rect x="0" y="0" width="210" height="36" rx="10" fill="#7C3AED" />
          <rect x="0" y="24" width="210" height="12" fill="#7C3AED" />
          <circle cx="24" cy="18" r="5" fill="#FFD166" />
          <circle cx="42" cy="18" r="5" fill="#FF6B6B" />
          <rect x="20" y="56" width="120" height="12" rx="4" fill="var(--foreground)" fillOpacity="0.85" />
          <rect x="20" y="78" width="160" height="8" rx="4" fill="var(--muted-foreground)" fillOpacity="0.45" />
          <rect x="20" y="96" width="130" height="8" rx="4" fill="var(--muted-foreground)" fillOpacity="0.35" />
          <rect x="20" y="116" width="76" height="18" rx="4" fill="#2EC4B6" />
        </g>

        {/* Sketch card 2: Community Gathering */}
        <g transform="translate(178 138) rotate(3)">
          <rect
            x="4"
            y="4"
            width="206"
            height="140"
            rx="10"
            fill="currentColor"
            className="text-foreground"
          />
          <rect
            x="0"
            y="0"
            width="206"
            height="140"
            rx="10"
            fill="var(--surface)"
            stroke="var(--foreground)"
            strokeWidth="2.5"
          />
          <circle cx="42" cy="46" r="18" fill="#FF6B6B" />
          <circle cx="72" cy="46" r="18" fill="#FFD166" stroke="var(--surface)" strokeWidth="2" />
          <circle cx="102" cy="46" r="18" fill="#38BDF8" stroke="var(--surface)" strokeWidth="2" />
          <rect x="24" y="80" width="142" height="12" rx="4" fill="var(--foreground)" fillOpacity="0.85" />
          <rect x="24" y="102" width="110" height="8" rx="4" fill="var(--muted-foreground)" fillOpacity="0.45" />
        </g>

        {/* Hand-drawn squiggle */}
        <path
          d="M286 38C302 28 320 44 336 32C350 22 366 36 380 26"
          stroke="#FF8C42"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M28 242C44 256 62 240 76 254"
          stroke="#2EC4B6"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function CrayonStepSketch({ step }: { step: 1 | 2 | 3 }) {
  if (step === 1) {
    return (
      <svg viewBox="0 0 88 72" fill="none" aria-hidden="true" className="h-16 w-20">
        <circle cx="38" cy="34" r="22" fill="#EDE9FE" stroke="var(--foreground)" strokeWidth="2.2" />
        <path d="M54 50L72 64" stroke="#7C3AED" strokeWidth="5" strokeLinecap="round" />
        <circle cx="38" cy="34" r="10" stroke="#7C3AED" strokeWidth="2" strokeDasharray="3 3" />
      </svg>
    );
  }
  if (step === 2) {
    return (
      <svg viewBox="0 0 88 72" fill="none" aria-hidden="true" className="h-16 w-20">
        <rect x="10" y="14" width="66" height="44" rx="6" fill="#FFD166" fillOpacity="0.55" stroke="var(--foreground)" strokeWidth="2.2" />
        <path d="M26 36L36 45L58 25" stroke="#FF6B6B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 88 72" fill="none" aria-hidden="true" className="h-16 w-20">
      <circle cx="28" cy="34" r="14" fill="#FF6B6B" fillOpacity="0.8" stroke="var(--foreground)" strokeWidth="2" />
      <circle cx="52" cy="34" r="14" fill="#2EC4B6" fillOpacity="0.8" stroke="var(--foreground)" strokeWidth="2" />
      <path d="M18 58C26 48 54 48 64 58" stroke="var(--foreground)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function CrayonEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="crayon-box rounded-xl bg-surface p-10 text-center">
      <svg
        viewBox="0 0 120 84"
        fill="none"
        aria-hidden="true"
        className="mx-auto mb-4 h-20 w-28"
      >
        <path
          d="M22 64C12 44 26 20 56 18C86 16 106 36 98 58C90 76 32 80 22 64Z"
          fill="#FFD166"
          fillOpacity="0.4"
        />
        <rect
          x="32"
          y="22"
          width="56"
          height="42"
          rx="6"
          fill="var(--surface)"
          stroke="var(--foreground)"
          strokeWidth="2.2"
        />
        <path d="M44 38H76" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
        <path d="M44 48H66" stroke="#FF6B6B" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <h3 className="font-display text-lg font-bold text-foreground">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
