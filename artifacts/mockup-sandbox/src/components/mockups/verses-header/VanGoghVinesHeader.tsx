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
 * Painterly botanical vines with small leaves and curling tendrils
 * weaving between the left and right pomegranates around "Verses".
 */
function ConnectingPomegranateVines() {
  return (
    <svg
      viewBox="0 0 340 108"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_2px_6px_rgba(4,12,16,0.9)]"
    >
      <defs>
        <linearGradient id="vine-stem" x1="20" y1="54" x2="320" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9EB36F" />
          <stop offset="30%" stopColor="#D4B86A" />
          <stop offset="50%" stopColor="#A9BE76" />
          <stop offset="72%" stopColor="#D4B86A" />
          <stop offset="100%" stopColor="#9EB36F" />
        </linearGradient>
        <linearGradient id="vine-leaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#BDD08A" />
          <stop offset="100%" stopColor="#6D8446" />
        </linearGradient>
      </defs>

      {/* Lower sweeping vine connecting left pomegranate stem to right pomegranate stem */}
      <path
        d="M 52 72 C 88 94, 130 98, 170 86 C 210 74, 252 94, 288 72"
        stroke="url(#vine-stem)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />

      {/* Delicate secondary lower tendril */}
      <path
        d="M 78 82 C 118 76, 146 96, 170 94 C 194 92, 222 76, 262 82"
        stroke="#C7D49A"
        strokeWidth="1.25"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Upper graceful arch vine connecting the crowns of both pomegranates */}
      <path
        d="M 58 28 C 96 10, 134 10, 170 18 C 206 10, 244 10, 282 28"
        stroke="url(#vine-stem)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Curling grape/pomegranate tendrils along upper and lower vines */}
      <path
        d="M 118 15 C 122 6, 131 6, 130 13 C 129 17, 124 17, 125 13"
        stroke="#DFC77B"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M 222 15 C 218 6, 209 6, 210 13 C 211 17, 216 17, 215 13"
        stroke="#DFC77B"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M 136 93 C 141 102, 150 102, 149 95 C 148 91, 143 92, 144 96"
        stroke="#DFC77B"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M 204 93 C 199 102, 190 102, 191 95 C 192 91, 197 92, 196 96"
        stroke="#DFC77B"
        strokeWidth="1.3"
        strokeLinecap="round"
      />

      {/* Small sketched botanical leaves sprouting along the vines */}
      {/* Top leaves */}
      <path
        d="M 94 17 C 98 8, 110 7, 113 13 C 106 18, 99 19, 94 17 Z"
        fill="url(#vine-leaf)"
        stroke="#27361A"
        strokeWidth="0.7"
      />
      <path
        d="M 170 18 C 164 10, 168 4, 170 4 C 172 4, 176 10, 170 18 Z"
        fill="url(#vine-leaf)"
        stroke="#27361A"
        strokeWidth="0.7"
      />
      <path
        d="M 246 17 C 242 8, 230 7, 227 13 C 234 18, 241 19, 246 17 Z"
        fill="url(#vine-leaf)"
        stroke="#27361A"
        strokeWidth="0.7"
      />

      {/* Bottom leaves */}
      <path
        d="M 96 86 C 101 96, 113 96, 117 89 C 110 85, 102 84, 96 86 Z"
        fill="url(#vine-leaf)"
        stroke="#27361A"
        strokeWidth="0.7"
      />
      <path
        d="M 170 86 C 163 94, 166 101, 170 101 C 174 101, 177 94, 170 86 Z"
        fill="url(#vine-leaf)"
        stroke="#27361A"
        strokeWidth="0.7"
      />
      <path
        d="M 244 86 C 239 96, 227 96, 223 89 C 230 85, 238 84, 244 86 Z"
        fill="url(#vine-leaf)"
        stroke="#27361A"
        strokeWidth="0.7"
      />
    </svg>
  );
}

export function VanGoghVinesHeader() {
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
          {/* Left-aligned Twin Pomegranates connected by botanical vines snugly framing "Verses" */}
          <div className="relative inline-flex items-center px-1 py-2 shrink-0">
            <ConnectingPomegranateVines />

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

export default VanGoghVinesHeader;
