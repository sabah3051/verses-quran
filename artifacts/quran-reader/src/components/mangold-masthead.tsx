import type { ReactNode } from "react";

export type MastheadTone = "burgundy" | "emerald" | "navy";

interface ToneSpec {
  label: string;
  bg: string;
  arcStroke: string;
}

export const MASTHEAD_TONES: Record<MastheadTone, ToneSpec> = {
  burgundy: {
    label: "Burgundy",
    bg: "#6B1826",
    arcStroke: "rgba(251, 248, 241, 0.14)",
  },
  emerald: {
    label: "Emerald",
    bg: "#144A39",
    arcStroke: "rgba(251, 248, 241, 0.14)",
  },
  navy: {
    label: "Navy",
    bg: "#122B49",
    arcStroke: "rgba(251, 248, 241, 0.14)",
  },
};

export const SURAH_MASTHEAD_CYCLE: MastheadTone[] = ["burgundy", "emerald", "navy"];

export function getSurahMastheadTone(surahNumber: number): MastheadTone {
  return SURAH_MASTHEAD_CYCLE[Math.max(0, surahNumber - 1) % SURAH_MASTHEAD_CYCLE.length];
}

export function MangoldMasthead({
  tone = "burgundy",
  className = "",
  children,
}: {
  tone?: MastheadTone;
  className?: string;
  children: ReactNode;
}) {
  const spec = MASTHEAD_TONES[tone];

  return (
    <div
      data-masthead-tone={spec.label}
      style={{ backgroundColor: spec.bg }}
      className={`relative overflow-hidden rounded-3xl border border-[#1E2A2B] ${className}`}
    >
      {/* Subtle architectural elliptical linework */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 220"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <ellipse
          cx="430"
          cy="115"
          rx="165"
          ry="82"
          transform="rotate(-24 430 115)"
          fill="none"
          stroke={spec.arcStroke}
          strokeWidth="1.4"
        />
        <ellipse
          cx="585"
          cy="115"
          rx="170"
          ry="84"
          transform="rotate(-22 585 115)"
          fill="none"
          stroke={spec.arcStroke}
          strokeWidth="1.4"
        />
        <ellipse
          cx="740"
          cy="115"
          rx="125"
          ry="84"
          transform="rotate(-4 740 115)"
          fill="none"
          stroke={spec.arcStroke}
          strokeWidth="1.4"
        />
      </svg>

      {/* Foreground content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
