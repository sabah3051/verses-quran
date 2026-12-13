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
 * Expressive Van Gogh impasto oil-brushstroke vines sweeping diagonally
 * from the bottom-left pomegranate to the upper-right pomegranate around "Verses".
 * Built with layered thick directional brushstrokes, rhythmic impasto dabs,
 * cobalt-emerald underpainting, and ochre/chartreuse highlights.
 */
function VanGoghDiagonalVines() {
  const upperPath = "M 34 62 C 30 28, 72 12, 134 14 C 174 15, 204 20, 226 24";
  const lowerPath = "M 42 84 C 82 98, 152 96, 198 84 C 228 76, 240 54, 236 34";
  const swirlTop = "M 92 14 C 98 4, 112 5, 108 14 C 105 19, 98 18, 100 13";
  const swirlBottom = "M 164 90 C 170 101, 184 99, 180 90 C 177 85, 170 86, 172 91";

  return (
    <svg
      viewBox="0 0 272 108"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_3px_8px_rgba(3,10,14,0.92)]"
    >
      <defs>
        {/* Oil-paint impasto brushstroke texture */}
        <filter id="vg-impasto" x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.065 0.035"
            numOctaves="3"
            seed="14"
            result="paintNoise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="paintNoise"
            scale="1.8"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        <linearGradient id="vg-vine-base" x1="20" y1="90" x2="245" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1A453B" />
          <stop offset="35%" stopColor="#3B6E43" />
          <stop offset="68%" stopColor="#6D8C3E" />
          <stop offset="100%" stopColor="#2A5745" />
        </linearGradient>

        <linearGradient id="vg-vine-ochre" x1="20" y1="90" x2="245" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D7BC5C" />
          <stop offset="45%" stopColor="#A8C456" />
          <stop offset="78%" stopColor="#E6CB6E" />
          <stop offset="100%" stopColor="#93B75A" />
        </linearGradient>

        <linearGradient id="vg-leaf-paint" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#DCE07A" />
          <stop offset="48%" stopColor="#7DA246" />
          <stop offset="100%" stopColor="#1E4B3E" />
        </linearGradient>
      </defs>

      <g filter="url(#vg-impasto)">
        {/* === UPPER ARCHING IMPASTO VINE (bottom-left -> arching over Verses -> upper-right) === */}
        {/* Deep Prussian-emerald oil shadow understroke */}
        <path d={upperPath} stroke="#0B2226" strokeWidth="6.2" strokeLinecap="round" />
        {/* Rich green impasto body */}
        <path d={upperPath} stroke="url(#vg-vine-base)" strokeWidth="4.2" strokeLinecap="round" />
        {/* Short rhythmic Van Gogh ochre-chartreuse impasto brush dabs */}
        <path
          d={upperPath}
          stroke="url(#vg-vine-ochre)"
          strokeWidth="2.3"
          strokeDasharray="7 3.5 4 3 9 3.5"
          strokeLinecap="round"
        />
        {/* Bright sunlit butter-yellow ridge highlights */}
        <path
          d={upperPath}
          stroke="#F4E28C"
          strokeWidth="1.05"
          strokeDasharray="3 7 5 9"
          strokeLinecap="round"
          opacity="0.88"
        />

        {/* === LOWER SWEEPING IMPASTO VINE (bottom-left -> sweeping under Verses -> curving up to upper-right) === */}
        <path d={lowerPath} stroke="#0B2226" strokeWidth="6.5" strokeLinecap="round" />
        <path d={lowerPath} stroke="url(#vg-vine-base)" strokeWidth="4.4" strokeLinecap="round" />
        <path
          d={lowerPath}
          stroke="url(#vg-vine-ochre)"
          strokeWidth="2.4"
          strokeDasharray="8 3.5 5 3 6 4"
          strokeLinecap="round"
        />
        <path
          d={lowerPath}
          stroke="#F4E28C"
          strokeWidth="1.1"
          strokeDasharray="4 8 3 6"
          strokeLinecap="round"
          opacity="0.9"
        />

        {/* === EXPRESSIVE VAN GOGH SWIRLING TENDRILS === */}
        {[swirlTop, swirlBottom].map((d, idx) => (
          <g key={idx}>
            <path d={d} stroke="#0B2226" strokeWidth="3.6" strokeLinecap="round" />
            <path d={d} stroke="#8BAE4E" strokeWidth="2.1" strokeLinecap="round" />
            <path
              d={d}
              stroke="#F2DC7A"
              strokeWidth="1.1"
              strokeDasharray="4 2.5"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* === IMPASTO-PAINTED VAN GOGH LEAVES ALONG BOTH DIAGONAL VINES === */}
        {/* Upper-left leaf */}
        <g>
          <path
            d="M 60 22 C 66 9, 82 7, 86 15 C 78 22, 68 24, 60 22 Z"
            fill="url(#vg-leaf-paint)"
            stroke="#0C2428"
            strokeWidth="1.4"
          />
          <path d="M 63 20 C 71 16, 78 14.5, 84 15" stroke="#F4E38E" strokeWidth="1.1" strokeDasharray="3 1.5" strokeLinecap="round" />
        </g>

        {/* Upper-center-right leaf */}
        <g>
          <path
            d="M 152 15 C 158 5, 174 5, 178 13 C 170 19, 160 20, 152 15 Z"
            fill="url(#vg-leaf-paint)"
            stroke="#0C2428"
            strokeWidth="1.4"
          />
          <path d="M 155 14.5 C 163 12, 170 11.5, 176 13" stroke="#F4E38E" strokeWidth="1.1" strokeDasharray="3 1.5" strokeLinecap="round" />
        </g>

        {/* Lower-left-center leaf */}
        <g>
          <path
            d="M 96 93 C 103 104, 119 103, 123 94 C 114 90, 104 89, 96 93 Z"
            fill="url(#vg-leaf-paint)"
            stroke="#0C2428"
            strokeWidth="1.4"
          />
          <path d="M 99 94 C 107 96, 114 96, 121 94.5" stroke="#F4E38E" strokeWidth="1.1" strokeDasharray="3 1.5" strokeLinecap="round" />
        </g>

        {/* Lower-right rising leaf */}
        <g>
          <path
            d="M 218 72 C 231 74, 240 64, 236 55 C 226 57, 220 64, 218 72 Z"
            fill="url(#vg-leaf-paint)"
            stroke="#0C2428"
            strokeWidth="1.4"
          />
          <path d="M 220 70 C 227 65, 232 61, 235 56.5" stroke="#F4E38E" strokeWidth="1.1" strokeDasharray="3 1.5" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

export function VanGoghDiagonalVinesHeader() {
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
              "linear-gradient(90deg, rgba(6,16,20,0.58) 0%, rgba(6,16,20,0.18) 40%, rgba(6,16,20,0.08) 72%, rgba(6,16,20,0.34) 100%)",
          }}
        />

        {/* Header Content Container aligned to the 1360px grid */}
        <div className="relative mx-auto max-w-[1360px] px-4 md:px-10 py-4 md:py-5 flex items-center justify-between gap-4">
          {/* Left-aligned Diagonal Crest: Smaller Bottom-Left & Upper-Right Pomegranates linked by Van Gogh Impasto Vines */}
          <div className="relative inline-flex items-center justify-center px-11 py-4 shrink-0">
            <VanGoghDiagonalVines />

            {/* Smaller Bottom-Left Pomegranate */}
            <img
              src="/__mockup/images/verses-logo.png"
              alt="Verses pomegranate emblem"
              className="pointer-events-none select-none absolute bottom-1 left-1 z-20 h-[46px] w-[46px] md:h-[50px] md:w-[50px] object-contain bg-transparent drop-shadow-[0_4px_12px_rgba(0,0,0,0.78)]"
            />

            {/* "Verses" centered tightly inside the diagonal Van Gogh vine frame */}
            <span
              className="relative z-10 font-verses-display text-[46px] md:text-[54px] font-bold leading-none tracking-[0.04em] text-[#FBF8F1]"
              style={{
                WebkitTextStroke: "0.7px rgba(251,248,241,0.85)",
                textShadow: "0 3px 16px rgba(4,12,16,0.92), 0 1px 3px rgba(4,12,16,0.96)",
              }}
            >
              Verses
            </span>

            {/* Smaller Upper-Right Mirrored Pomegranate */}
            <img
              src="/__mockup/images/verses-logo.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute top-0.5 right-1 z-20 h-[46px] w-[46px] md:h-[50px] md:w-[50px] object-contain bg-transparent scale-x-[-1] drop-shadow-[0_4px_12px_rgba(0,0,0,0.78)]"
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

export default VanGoghDiagonalVinesHeader;
