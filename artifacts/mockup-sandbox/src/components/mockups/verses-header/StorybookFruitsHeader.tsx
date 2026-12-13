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
 * Ornate Baroque / Fairy-Tale Opening Storybook Gold Frame SVG overlay.
 * Renders sculpted metallic gold acanthus scrollwork, top & bottom crown crests,
 * corner volutes, and gilded filigree beading around the left-aligned Verses cartouche.
 */
function FairyTaleGoldFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative inline-flex items-center justify-center py-3 px-4">
      {/* Ornate Baroque Gold Frame SVG (layered behind & framing the cartouche) */}
      <svg
        viewBox="0 0 420 156"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_10px_24px_rgba(0,0,0,0.58)]"
      >
        <defs>
          <linearGradient id="ft-gold-main" x1="0" y1="0" x2="420" y2="156" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF0B3" />
            <stop offset="18%" stopColor="#D9A842" />
            <stop offset="38%" stopColor="#8E5F16" />
            <stop offset="56%" stopColor="#F5DA82" />
            <stop offset="76%" stopColor="#B88328" />
            <stop offset="92%" stopColor="#FFE99E" />
            <stop offset="100%" stopColor="#7C5010" />
          </linearGradient>
          <linearGradient id="ft-gold-bright" x1="0" y1="0" x2="0" y2="156" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF6CE" />
            <stop offset="45%" stopColor="#E4B752" />
            <stop offset="100%" stopColor="#946519" />
          </linearGradient>
          <radialGradient id="ft-parchment" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#FDF9F0" />
            <stop offset="72%" stopColor="#F5ECD8" />
            <stop offset="100%" stopColor="#E9DCBE" />
          </radialGradient>
        </defs>

        {/* Outer sculpted storybook plaque silhouette with scalloped corners */}
        <path
          d="M 40 16
             L 172 16
             C 188 16, 198 6, 210 4
             C 222 6, 232 16, 248 16
             L 380 16
             C 392 16, 404 28, 404 40
             L 404 58
             C 412 66, 416 72, 416 78
             C 416 84, 412 90, 404 98
             L 404 116
             C 404 128, 392 140, 380 140
             L 248 140
             C 232 140, 222 150, 210 152
             C 198 150, 188 140, 172 140
             L 40 140
             C 28 140, 16 128, 16 116
             L 16 98
             C 8 90, 4 84, 4 78
             C 4 72, 8 66, 16 58
             L 16 40
             C 16 28, 28 16, 40 16 Z"
          fill="url(#ft-gold-main)"
          stroke="#5D3A08"
          strokeWidth="1.5"
        />

        {/* Recessed antique bronze shadow channel */}
        <path
          d="M 44 22
             L 176 22
             C 190 22, 200 14, 210 12
             C 220 14, 230 22, 244 22
             L 376 22
             C 386 22, 396 32, 396 42
             L 396 114
             C 396 124, 386 134, 376 134
             L 244 134
             C 230 134, 220 142, 210 144
             C 200 142, 190 134, 176 134
             L 44 134
             C 34 134, 24 124, 24 114
             L 24 42
             C 24 32, 34 22, 44 22 Z"
          fill="#6E470D"
          opacity="0.72"
        />

        {/* Warm illuminated parchment interior */}
        <path
          d="M 46 25
             L 178 25
             C 191 25, 201 18, 210 16
             C 219 18, 229 25, 242 25
             L 374 25
             C 383 25, 392 34, 392 43
             L 392 113
             C 392 122, 383 131, 374 131
             L 242 131
             C 229 131, 219 138, 210 140
             C 201 138, 191 131, 178 131
             L 46 131
             C 37 131, 28 122, 28 113
             L 28 43
             C 28 34, 37 25, 46 25 Z"
          fill="url(#ft-parchment)"
          stroke="url(#ft-gold-bright)"
          strokeWidth="2"
        />

        {/* Fine inner gilded filigree rule */}
        <rect
          x="35"
          y="31"
          width="350"
          height="94"
          rx="12"
          stroke="#C89B3C"
          strokeWidth="1"
          strokeDasharray="2 2.5"
          opacity="0.78"
        />

        {/* Top storybook crown / acanthus crest */}
        <path
          d="M 184 18 C 192 8, 202 10, 210 4 C 218 10, 228 8, 236 18 C 226 15, 217 17, 210 12 C 203 17, 194 15, 184 18 Z"
          fill="url(#ft-gold-bright)"
          stroke="#5D3A08"
          strokeWidth="0.9"
        />
        <circle cx="210" cy="9.5" r="2.2" fill="#FFF7D6" stroke="#7A5012" strokeWidth="0.7" />
        <circle cx="195" cy="14" r="1.4" fill="#FFF4C2" />
        <circle cx="225" cy="14" r="1.4" fill="#FFF4C2" />

        {/* Bottom storybook scroll finial */}
        <path
          d="M 184 138 C 192 148, 202 146, 210 152 C 218 146, 228 148, 236 138 C 226 141, 217 139, 210 144 C 203 139, 194 141, 184 138 Z"
          fill="url(#ft-gold-bright)"
          stroke="#5D3A08"
          strokeWidth="0.9"
        />
        <circle cx="210" cy="146.5" r="2.2" fill="#FFF7D6" stroke="#7A5012" strokeWidth="0.7" />

        {/* Left & Right Baroque Scroll Volutes */}
        <path
          d="M 18 58 C 7 63, 5 72, 11 78 C 5 84, 7 93, 18 98 C 13 90, 14 83, 19 78 C 14 73, 13 66, 18 58 Z"
          fill="url(#ft-gold-bright)"
          stroke="#5D3A08"
          strokeWidth="0.8"
        />
        <circle cx="10.5" cy="78" r="2.3" fill="#FFF7D6" stroke="#7A5012" strokeWidth="0.7" />

        <path
          d="M 402 58 C 413 63, 415 72, 409 78 C 415 84, 413 93, 402 98 C 407 90, 406 83, 401 78 C 406 73, 407 66, 402 58 Z"
          fill="url(#ft-gold-bright)"
          stroke="#5D3A08"
          strokeWidth="0.8"
        />
        <circle cx="409.5" cy="78" r="2.3" fill="#FFF7D6" stroke="#7A5012" strokeWidth="0.7" />

        {/* Four Corner Acanthus Scrolls + Jewel Medallions */}
        {/* Top-Left */}
        <path
          d="M 22 46 C 18 32, 26 20, 44 19 C 34 25, 31 32, 36 39 C 43 34, 52 29, 64 26"
          stroke="url(#ft-gold-bright)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="30" cy="29" r="3.4" fill="url(#ft-gold-bright)" stroke="#5D3A08" strokeWidth="0.9" />
        <circle cx="30" cy="29" r="1.2" fill="#FFF8DC" />

        {/* Top-Right */}
        <path
          d="M 398 46 C 402 32, 394 20, 376 19 C 386 25, 389 32, 384 39 C 377 34, 368 29, 356 26"
          stroke="url(#ft-gold-bright)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="390" cy="29" r="3.4" fill="url(#ft-gold-bright)" stroke="#5D3A08" strokeWidth="0.9" />
        <circle cx="390" cy="29" r="1.2" fill="#FFF8DC" />

        {/* Bottom-Left */}
        <path
          d="M 22 110 C 18 124, 26 136, 44 137 C 34 131, 31 124, 36 117 C 43 122, 52 127, 64 130"
          stroke="url(#ft-gold-bright)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="30" cy="127" r="3.4" fill="url(#ft-gold-bright)" stroke="#5D3A08" strokeWidth="0.9" />
        <circle cx="30" cy="127" r="1.2" fill="#FFF8DC" />

        {/* Bottom-Right */}
        <path
          d="M 398 110 C 402 124, 394 136, 376 137 C 386 131, 389 124, 384 117 C 377 122, 368 127, 356 130"
          stroke="url(#ft-gold-bright)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="390" cy="127" r="3.4" fill="url(#ft-gold-bright)" stroke="#5D3A08" strokeWidth="0.9" />
        <circle cx="390" cy="127" r="1.2" fill="#FFF8DC" />
      </svg>

      {/* Content centered inside the gold frame */}
      <div className="relative z-10 flex items-center gap-3.5 px-7 py-2.5">
        {children}
      </div>
    </div>
  );
}

export function StorybookFruitsHeader() {
  const bannerUrl = "/__mockup/images/quranic-fruits-banner-dark-leaves.png";

  return (
    <div className="min-h-screen bg-[#F3EEE4] text-[#1E2A2B] font-verses-sans">
      {/* Full-bleed Dark-Foliage Sketched Qur'anic Fruits Header Banner (zero white edge exposure) */}
      <div className="relative w-full border-b-2 border-[#C89B3C]/70 overflow-hidden bg-[#101A14]">
        {/* Edge-to-Edge Dark Botanical Tapestry: 3 seamless richly detailed plates */}
        <div className="absolute inset-0 grid grid-cols-3 pointer-events-none select-none">
          <div
            className="h-full w-full bg-cover bg-center"
            style={{
              backgroundImage: `url(${bannerUrl})`,
              backgroundPosition: "center 24%",
            }}
          />
          <div
            className="h-full w-full bg-cover bg-center scale-x-[-1]"
            style={{
              backgroundImage: `url(${bannerUrl})`,
              backgroundPosition: "center 66%",
            }}
          />
          <div
            className="h-full w-full bg-cover bg-center"
            style={{
              backgroundImage: `url(${bannerUrl})`,
              backgroundPosition: "center 40%",
            }}
          />
        </div>

        {/* Rich deep-forest shadow depth (no white exposure anywhere) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, rgba(10,18,13,0.18) 0%, rgba(10,18,13,0.04) 50%, rgba(10,18,13,0.28) 100%)",
          }}
        />

        {/* Header Content Container aligned to the 1360px grid — Logo + Verses kept in its original LEFT position */}
        <div className="relative mx-auto max-w-[1360px] px-4 md:px-10 py-4 md:py-5 flex items-center justify-between gap-4">
          {/* Original Left Position: Pomegranate Emblem + Original Instrument Serif "Verses" in Mauve inside Fairy-Tale Gold Frame */}
          <FairyTaleGoldFrame>
            <img
              src="/__mockup/images/verses-logo.png"
              alt="Verses pomegranate emblem"
              className="h-[64px] w-[64px] md:h-[74px] md:w-[74px] object-contain bg-transparent shrink-0 drop-shadow-[0_2px_4px_rgba(30,42,43,0.18)]"
            />
            <span
              className="font-verses-display text-[40px] md:text-[48px] font-bold leading-none tracking-[0.06em] pr-2"
              style={{
                color: "#8F5A6E",
                WebkitTextStroke: "0.9px #8F5A6E",
                textShadow: "0 1px 0 rgba(255,250,240,0.85)",
              }}
            >
              Verses
            </span>
          </FairyTaleGoldFrame>

          {/* Right action: Random Page button with antique gold rim */}
          <button
            type="button"
            className="flex items-center gap-2.5 rounded-full px-5 sm:px-7 py-3 sm:py-3.5 text-sm sm:text-base font-semibold bg-[#8F5A6E] text-[#FBF8F1] border-2 border-[#E6C574]/85 shadow-[0_8px_24px_rgba(0,0,0,0.45)] hover:opacity-95 transition-all shrink-0"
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

export default StorybookFruitsHeader;
