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

function GoldFiligreeCorner({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={`h-7 w-7 pointer-events-none ${className}`}
    >
      <path
        d="M3 33V11C3 6.58 6.58 3 11 3H33"
        stroke="url(#gold-stroke)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M8.5 27.5V13.5C8.5 10.74 10.74 8.5 13.5 8.5H27.5"
        stroke="url(#gold-stroke)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="9.5" cy="9.5" r="2.2" fill="url(#gold-stroke)" />
      <path
        d="M15 3.5C17 6.5 20.5 6.5 22.5 3.5"
        stroke="url(#gold-stroke)"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M3.5 15C6.5 17 6.5 20.5 3.5 22.5"
        stroke="url(#gold-stroke)"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id="gold-stroke" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5DE93" />
          <stop offset="35%" stopColor="#C89B3C" />
          <stop offset="70%" stopColor="#EBD07C" />
          <stop offset="100%" stopColor="#8F671E" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function QuranicFruitsHeader() {
  const bannerUrl = "/__mockup/images/quranic-fruits-banner.png";

  return (
    <div className="min-h-screen bg-[#F3EEE4] text-[#1E2A2B] font-verses-sans">
      {/* Full-bleed Sketched Qur'anic Fruits & Leaves Header Banner */}
      <div className="relative w-full border-b-2 border-[#C89B3C]/55 overflow-hidden bg-[#ECE3CE]">
        {/* Robust Panoramic Botanical Background: tiled side-by-side plates for crisp, un-stretched detail */}
        <div className="absolute inset-0 grid grid-cols-3 pointer-events-none select-none">
          <div
            className="h-full w-full bg-cover bg-center"
            style={{
              backgroundImage: `url(${bannerUrl})`,
              backgroundPosition: "center 32%",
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
              backgroundPosition: "center 22%",
            }}
          />
        </div>

        {/* Subtle warm parchment vignette along top/bottom edges so the artwork feels hand-printed */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, rgba(243,238,228,0.22) 0%, rgba(30,42,43,0.06) 50%, rgba(243,238,228,0.28) 100%)",
          }}
        />

        {/* Header Content Container aligned to the 1360px grid */}
        <div className="relative mx-auto max-w-[1360px] px-4 md:px-10 py-6 md:py-7 flex items-center justify-between gap-4">
          {/* Spacer on left for balanced centering of the framed title on desktop */}
          <div className="hidden md:block w-44 shrink-0" />

          {/* Centerpiece: Ornate Antique Gold Frame surrounding Mauve Ancient Anglo-Saxon "Verses" */}
          <div className="relative mx-auto">
            {/* Outer warm gilded shadow */}
            <div
              className="relative rounded-2xl p-[3px] shadow-[0_12px_36px_rgba(30,42,43,0.28)]"
              style={{
                background:
                  "linear-gradient(135deg, #F6E29E 0%, #C69838 28%, #8F641B 52%, #E8CA72 78%, #A97B26 100%)",
              }}
            >
              {/* Inner antique parchment plaque with double gold rule */}
              <div
                className="relative rounded-[13px] px-9 sm:px-14 py-3.5 sm:py-4 border border-[#8F641B]/45"
                style={{
                  background:
                    "radial-gradient(ellipse at center, rgba(251,248,241,0.97) 0%, rgba(244,237,222,0.94) 100%)",
                }}
              >
                {/* Delicate inner gold hairline inset */}
                <div
                  className="pointer-events-none absolute inset-[6px] rounded-[9px] border"
                  style={{ borderColor: "rgba(184, 138, 54, 0.55)" }}
                />

                {/* Four illuminated antique gold corner flourishes */}
                <GoldFiligreeCorner className="absolute top-1.5 left-1.5" />
                <GoldFiligreeCorner className="absolute top-1.5 right-1.5 rotate-90" />
                <GoldFiligreeCorner className="absolute bottom-1.5 right-1.5 rotate-180" />
                <GoldFiligreeCorner className="absolute bottom-1.5 left-1.5 -rotate-90" />

                {/* Top tiny ornamental diamond */}
                <div className="flex items-center justify-center gap-2 mb-0.5">
                  <span className="h-[1px] w-8 bg-gradient-to-r from-transparent via-[#C89B3C] to-transparent" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#C89B3C]" />
                  <span className="h-[1px] w-8 bg-gradient-to-r from-transparent via-[#C89B3C] to-transparent" />
                </div>

                {/* Mauve Ancient Anglo-Saxon Uncial Wordmark */}
                <h1
                  className="font-anglo-saxon text-[42px] sm:text-[54px] leading-none tracking-[0.07em] text-center select-none"
                  style={{
                    color: "#8F5A6E",
                    textShadow:
                      "0 1px 0 rgba(255,250,240,0.9), 0 2px 6px rgba(107, 45, 70, 0.22)",
                  }}
                >
                  Verses
                </h1>

                {/* Subtle bottom gold flourish */}
                <div className="flex items-center justify-center gap-2 mt-1">
                  <span className="h-[1px] w-10 bg-gradient-to-r from-transparent via-[#C89B3C]/85 to-transparent" />
                  <span className="text-[9px] font-verses-mono uppercase tracking-[0.26em] text-[#8F641B]">
                    Qur&apos;an · Sunnah · Seerah
                  </span>
                  <span className="h-[1px] w-10 bg-gradient-to-r from-transparent via-[#C89B3C]/85 to-transparent" />
                </div>
              </div>
            </div>
          </div>

          {/* Right action: Random Page button floating cleanly over the foliage */}
          <div className="w-auto md:w-44 flex justify-end shrink-0">
            <button
              type="button"
              className="flex items-center gap-2.5 rounded-full px-5 sm:px-6 py-3 text-sm font-semibold bg-[#8F5A6E] text-[#FBF8F1] border-2 border-[#E6C574]/80 shadow-[0_6px_20px_rgba(30,42,43,0.28)] hover:opacity-95 transition-all"
            >
              <Shuffle className="h-4 w-4" />
              <span className="hidden sm:inline">Random Page</span>
            </button>
          </div>
        </div>
      </div>

      {/* Slim Sticky Pill Navigation Bar (existing Verses navigation for full context) */}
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

      {/* Subtle Context Preview of the Mushaf Masthead Below */}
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

export default QuranicFruitsHeader;
