import "./_group.css";
import {
  BookOpen,
  Compass,
  Languages,
  List,
  ScrollText,
  Search,
  Shuffle,
  Sparkles,
  Star,
  Volume2,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Mushaf", icon: BookOpen, active: true },
  { label: "Surahs", icon: List, active: false },
  { label: "Sunnah", icon: ScrollText, active: false },
  { label: "Seerah", icon: Compass, active: false },
  { label: "Search", icon: Search, active: false },
  { label: "Saved", icon: Star, active: false, badge: 3 },
];

/**
 * Exact clean, minimal vine silhouette from the prior mockup,
 * rendered in fine-line pen-and-ink botanical sketch style with
 * dark ink outlines, subtle nib-texture filter, leaf midribs, and cross-hatching
 * to match the pomegranate emblem.
 */
function SketchedConnectingVines() {
  return (
    <svg
      viewBox="0 0 340 108"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_2px_6px_rgba(4,12,16,0.92)]"
    >
      <defs>
        {/* Subtle organic hand-drawn nib-paper wobble */}
        <filter id="ink-sketch" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.045"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="1.15"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Warm sepia-olive botanical watercolor stem fill */}
        <linearGradient id="sketch-stem-wash" x1="20" y1="54" x2="320" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B8A97C" />
          <stop offset="30%" stopColor="#D9CCA0" />
          <stop offset="50%" stopColor="#C1B784" />
          <stop offset="72%" stopColor="#D9CCA0" />
          <stop offset="100%" stopColor="#B8A97C" />
        </linearGradient>

        {/* Hand-tinted muted botanical watercolor leaf wash */}
        <linearGradient id="sketch-leaf-wash" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E2D9B3" />
          <stop offset="55%" stopColor="#AEB582" />
          <stop offset="100%" stopColor="#6D7A4B" />
        </linearGradient>
      </defs>

      <g filter="url(#ink-sketch)">
        {/* === LOWER SWEEPING VINE (double-inked nib outline + sepia wash + cross-hatch ticks) === */}
        {/* Dark ink under-stroke */}
        <path
          d="M 52 72 C 88 94, 130 98, 170 86 C 210 74, 252 94, 288 72"
          stroke="#1D1611"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        {/* Watercolor inner woody highlight */}
        <path
          d="M 52 72 C 88 94, 130 98, 170 86 C 210 74, 252 94, 288 72"
          stroke="url(#sketch-stem-wash)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* Fine parallel pen-ink shading along lower edge of stem */}
        <path
          d="M 54 74 C 89 95.5, 130 99.2, 170 87.5 C 210 75.5, 251 95.5, 286 74"
          stroke="#2A1E15"
          strokeWidth="0.75"
          strokeDasharray="3 2.2 1.5 2"
          strokeLinecap="round"
        />

        {/* Delicate secondary lower vine */}
        <path
          d="M 78 82 C 118 76, 146 96, 170 94 C 194 92, 222 76, 262 82"
          stroke="#1D1611"
          strokeWidth="2.3"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M 78 82 C 118 76, 146 96, 170 94 C 194 92, 222 76, 262 82"
          stroke="#DDD2AA"
          strokeWidth="1.05"
          strokeLinecap="round"
        />

        {/* === UPPER GRACEFUL ARCH VINE === */}
        <path
          d="M 58 28 C 96 10, 134 10, 170 18 C 206 10, 244 10, 282 28"
          stroke="#1D1611"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M 58 28 C 96 10, 134 10, 170 18 C 206 10, 244 10, 282 28"
          stroke="url(#sketch-stem-wash)"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M 60 29.5 C 97 11.5, 134 11.5, 170 19.3 C 206 11.5, 243 11.5, 280 29.5"
          stroke="#2A1E15"
          strokeWidth="0.7"
          strokeDasharray="2.8 2 1.4 2"
          strokeLinecap="round"
        />

        {/* === 4 SYMMETRICAL PEN-INK CURLING TENDRILS === */}
        {[
          "M 118 15 C 122 6, 131 6, 130 13 C 129 17, 124 17, 125 13",
          "M 222 15 C 218 6, 209 6, 210 13 C 211 17, 216 17, 215 13",
          "M 136 93 C 141 102, 150 102, 149 95 C 148 91, 143 92, 144 96",
          "M 204 93 C 199 102, 190 102, 191 95 C 192 91, 197 92, 196 96",
        ].map((d, i) => (
          <g key={i}>
            <path d={d} stroke="#1D1611" strokeWidth="2.4" strokeLinecap="round" />
            <path d={d} stroke="#E4D7AE" strokeWidth="1.15" strokeLinecap="round" />
          </g>
        ))}

        {/* === 6 SKETCHED BOTANICAL LEAVES (ink outline + watercolor wash + midrib + cross-hatching) === */}
        {/* Top-Left Leaf */}
        <g>
          <path
            d="M 93 17 C 97 7, 111 6, 115 13 C 107 18.5, 99 19.5, 93 17 Z"
            fill="url(#sketch-leaf-wash)"
            stroke="#1D1611"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path d="M 95 16.2 C 101 14, 108 13, 113.5 13" stroke="#241B14" strokeWidth="0.75" />
          <path
            d="M 100 15.2 L 102 10.8 M 104 14.3 L 106.5 10.2 M 108 13.8 L 110 11 M 102 15.2 L 104.5 17.2 M 106.5 14.5 L 108.5 16.4"
            stroke="#241B14"
            strokeWidth="0.55"
            strokeLinecap="round"
          />
        </g>

        {/* Top-Center Leaf */}
        <g>
          <path
            d="M 170 18.5 C 163 10.5, 167 3.5, 170 3 C 173 3.5, 177 10.5, 170 18.5 Z"
            fill="url(#sketch-leaf-wash)"
            stroke="#1D1611"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path d="M 170 17.5 L 170 4.5" stroke="#241B14" strokeWidth="0.75" />
          <path
            d="M 170 14 L 166.5 11.2 M 170 11 L 167 8.5 M 170 14 L 173.5 11.2 M 170 11 L 173 8.5"
            stroke="#241B14"
            strokeWidth="0.55"
            strokeLinecap="round"
          />
        </g>

        {/* Top-Right Leaf */}
        <g>
          <path
            d="M 247 17 C 243 7, 229 6, 225 13 C 233 18.5, 241 19.5, 247 17 Z"
            fill="url(#sketch-leaf-wash)"
            stroke="#1D1611"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path d="M 245 16.2 C 239 14, 232 13, 226.5 13" stroke="#241B14" strokeWidth="0.75" />
          <path
            d="M 240 15.2 L 238 10.8 M 236 14.3 L 233.5 10.2 M 232 13.8 L 230 11 M 238 15.2 L 235.5 17.2 M 233.5 14.5 L 231.5 16.4"
            stroke="#241B14"
            strokeWidth="0.55"
            strokeLinecap="round"
          />
        </g>

        {/* Bottom-Left Leaf */}
        <g>
          <path
            d="M 95 86 C 100 96.5, 113.5 96.5, 118 89 C 110.5 84.5, 102 83.5, 95 86 Z"
            fill="url(#sketch-leaf-wash)"
            stroke="#1D1611"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path d="M 97 86.8 C 103.5 88.8, 110.5 89.5, 116.5 89" stroke="#241B14" strokeWidth="0.75" />
          <path
            d="M 102 87.8 L 104 92.2 M 106.5 88.6 L 108.5 92.5 M 111 89 L 112.5 91.5 M 104.5 87.5 L 106.8 85.4 M 109 88.2 L 111 86.3"
            stroke="#241B14"
            strokeWidth="0.55"
            strokeLinecap="round"
          />
        </g>

        {/* Bottom-Center Leaf */}
        <g>
          <path
            d="M 170 85.5 C 162.5 93.8, 166 101.5, 170 102 C 174 101.5, 177.5 93.8, 170 85.5 Z"
            fill="url(#sketch-leaf-wash)"
            stroke="#1D1611"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path d="M 170 86.5 L 170 100.5" stroke="#241B14" strokeWidth="0.75" />
          <path
            d="M 170 90.5 L 166.5 93.2 M 170 94 L 167 96.5 M 170 90.5 L 173.5 93.2 M 170 94 L 173 96.5"
            stroke="#241B14"
            strokeWidth="0.55"
            strokeLinecap="round"
          />
        </g>

        {/* Bottom-Right Leaf */}
        <g>
          <path
            d="M 245 86 C 240 96.5, 226.5 96.5, 222 89 C 229.5 84.5, 238 83.5, 245 86 Z"
            fill="url(#sketch-leaf-wash)"
            stroke="#1D1611"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path d="M 243 86.8 C 236.5 88.8, 229.5 89.5, 223.5 89" stroke="#241B14" strokeWidth="0.75" />
          <path
            d="M 238 87.8 L 236 92.2 M 233.5 88.6 L 231.5 92.5 M 229 89 L 227.5 91.5 M 235.5 87.5 L 233.2 85.4 M 231 88.2 L 229 86.3"
            stroke="#241B14"
            strokeWidth="0.55"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  );
}

export function VanGoghCleanSketchedVinesHeader() {
  const bannerUrl = "/__mockup/images/quranic-fruits-vangogh.png";

  return (
    <div className="min-h-screen bg-[#F3EEE4] text-[#1E2A2B] font-verses-sans">
      {/* Full-bleed Van Gogh Impasto Dark Foliage & Qur'anic Fruits Header Banner */}
      <div className="relative w-full overflow-hidden bg-[#0B171B] border-b border-[#1E2A2B]/20">
        {/* Seamless 3-panel panoramic impasto oil painting */}
        <div className="absolute inset-0 grid grid-cols-3 pointer-events-none select-none">
          <div
            className="h-full w-full bg-cover bg-center"
            style={{
              backgroundImage: `url(${bannerUrl})`,
              backgroundPosition: "center 22%",
            }}
          />
          <div
            className="h-full w-full bg-cover bg-center scale-x-[-1]"
            style={{
              backgroundImage: `url(${bannerUrl})`,
              backgroundPosition: "center 68%",
            }}
          />
          <div
            className="h-full w-full bg-cover bg-center"
            style={{
              backgroundImage: `url(${bannerUrl})`,
              backgroundPosition: "center 42%",
            }}
          />
        </div>

        {/* Subtle directional readability scrim behind left logo area */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg, rgba(6,16,20,0.56) 0%, rgba(6,16,20,0.16) 40%, rgba(6,16,20,0.08) 72%, rgba(6,16,20,0.34) 100%)",
          }}
        />

        {/* Header Content Container aligned to the 1360px grid */}
        <div className="relative mx-auto max-w-[1360px] px-4 md:px-10 py-4 md:py-5 flex items-center justify-between gap-4">
          {/* Left-aligned Twin Pomegranates connected by Clean Hand-Sketched Ink Vines */}
          <div className="relative inline-flex items-center px-1 py-2 shrink-0">
            <SketchedConnectingVines />

            {/* Left Pomegranate */}
            <img
              src="/__mockup/images/verses-logo.png"
              alt="Verses pomegranate emblem"
              className="relative z-10 h-[72px] w-[72px] md:h-[82px] md:w-[82px] object-contain bg-transparent shrink-0 drop-shadow-[0_4px_14px_rgba(0,0,0,0.68)]"
            />

            {/* "Verses" tucked closely between the twin pomegranates */}
            <span
              className="relative z-10 -mx-1 font-verses-display text-[44px] md:text-[52px] font-bold leading-none tracking-[0.04em] text-[#FBF8F1] px-2"
              style={{
                WebkitTextStroke: "0.7px rgba(251,248,241,0.85)",
                textShadow: "0 3px 16px rgba(4,12,16,0.9), 0 1px 3px rgba(4,12,16,0.95)",
              }}
            >
              Verses
            </span>

            {/* Right Connected Mirrored Pomegranate */}
            <img
              src="/__mockup/images/verses-logo.png"
              alt=""
              aria-hidden="true"
              className="relative z-10 h-[72px] w-[72px] md:h-[82px] md:w-[82px] object-contain bg-transparent shrink-0 scale-x-[-1] drop-shadow-[0_4px_14px_rgba(0,0,0,0.68)]"
            />
          </div>

          {/* Right action: borderless Random Page button matching selected Mushaf tab (#1E2A2B) */}
          <button
            type="button"
            className="flex items-center gap-2.5 rounded-full px-5 sm:px-7 py-3 sm:py-3.5 text-sm sm:text-base font-semibold bg-[#1E2A2B] text-[#FBF8F1] border-0 shadow-[0_8px_24px_rgba(0,0,0,0.48)] hover:opacity-95 transition-all shrink-0"
          >
            <Shuffle className="h-[18px] w-[18px]" />
            <span className="hidden sm:inline">Random Page</span>
          </button>
        </div>
      </div>

      {/* Slim Sticky Pill Navigation Bar */}
      <header className="bg-[#F3EEE4]/95 border-b border-[#1E2A2B]/10">
        <div className="mx-auto max-w-[1360px] px-4 md:px-10 py-2.5">
          <nav
            aria-label="Primary navigation"
            className="w-full grid grid-cols-6 items-center gap-1 p-1.5 rounded-full border border-[#1E2A2B]/15 bg-[#FBF8F1]"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`flex items-center justify-center gap-2 px-3 py-2 rounded-full text-sm font-medium ${
                    item.active
                      ? "bg-[#1E2A2B] text-[#FBF8F1]"
                      : "text-[#1E2A2B]/80"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                  {item.badge && (
                    <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-[#8F5A6E] text-[#FBF8F1] font-verses-mono leading-none">
                      {item.badge}
                    </span>
                  )}
                </div>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Context Preview of the Mushaf Masthead Below */}
      <div className="mx-auto max-w-[1360px] px-4 md:px-10 pt-5 pb-6">
        <div className="mb-3 flex items-center justify-end gap-2">
          <span className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium bg-[#8F5A6E] text-[#FBF8F1]">
            <Volume2 className="h-3.5 w-3.5" /> Listen to Surah
          </span>
          <span className="rounded-full px-3.5 py-1.5 text-xs border border-[#1E2A2B]/20 bg-[#FBF8F1] text-[#1E2A2B]">
            Abdul Basit · Mujawwad
          </span>
        </div>

        <div className="rounded-3xl bg-[#6B1826] px-6 py-5 text-[#FBF8F1] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-verses-mono uppercase tracking-[0.18em] text-[#FBF8F1]/85">
              Surah 1 · Makki · 7 Verses · Uthmani Madani Script
            </div>
            <div className="mt-1.5 flex items-baseline gap-3">
              <span className="font-verses-display text-5xl leading-none">Al-Faatiha</span>
              <span className="font-verses-display text-2xl italic text-[#FBF8F1]/85">
                The Opening
              </span>
            </div>
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#FBF8F1] text-[#1E2A2B] px-3.5 py-1 text-xs">
                Sahih International — Saheeh International
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1E2A2B] text-[#FBF8F1] px-3 py-1 text-xs">
                <Languages className="h-3.5 w-3.5" /> Arabic + Translation
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FBF8F1]/30 bg-black/20 px-3 py-1 text-xs">
                <Sparkles className="h-3.5 w-3.5" /> Tajweed Colors: Off
              </span>
            </div>
          </div>
          <div dir="rtl" lang="ar" className="font-verses-arabic text-5xl text-[#FBF8F1]">
            سُورَةُ ٱلْفَاتِحَةِ
          </div>
        </div>
      </div>
    </div>
  );
}

export default VanGoghCleanSketchedVinesHeader;
