import type { ReactNode } from "react";

export function BentoCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-3xl border border-[#E5E7EB] bg-white text-[#18181B] ${className}`}
    >
      {children}
    </div>
  );
}

export function DarkAnchorCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-3xl bg-[#18181B] text-white ${className}`}
    >
      {children}
    </div>
  );
}

export function StatusPill({
  children,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  tone?: "lime" | "lavender" | "charcoal" | "neutral";
  className?: string;
}) {
  const toneClasses =
    tone === "lime"
      ? "bg-[#D4F65B] text-[#18181B]"
      : tone === "lavender"
        ? "bg-[#B7B1F2] text-[#18181B]"
        : tone === "charcoal"
          ? "bg-[#18181B] text-white"
          : "bg-[#F3F4F6] text-[#18181B] border border-[#E5E7EB]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-tight tabular-nums ${toneClasses} ${className}`}
    >
      {children}
    </span>
  );
}
