import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  List,
  ScrollText,
  Search,
  Star,
  Shuffle,
  Volume2,
  Languages,
  Heart,
  BookOpenCheck,
  Share2,
  Layers,
  BookText,
  PlayCircle,
  ArrowUpRight,
  ExternalLink,
  Video,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";

interface StarParticle {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  color: string;
  isSpiked?: boolean;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
}

function CosmicGalaxyBackdrop({ paused }: { paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = canvas.offsetWidth || 1440);
    let height = (canvas.height = canvas.offsetHeight || 1020);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || 1440;
      height = canvas.height = canvas.offsetHeight || 1020;
    };
    window.addEventListener("resize", handleResize);

    const palette = [
      "251, 248, 241", // warm starlight cream
      "245, 214, 168", // golden cosmic dust
      "225, 173, 193", // rose-mauve nebula
      "174, 214, 248", // blue giant starlight
      "189, 232, 216", // faint emerald ionization
    ];

    const maxR = Math.hypot(width, height) * 0.72;
    const stars: StarParticle[] = [];

    // 280 orbital stars & spiral dust particles
    for (let i = 0; i < 280; i++) {
      const arm = i % 3;
      const distNorm = Math.pow(Math.random(), 0.75);
      const radius = 35 + distNorm * maxR;
      const spiralOffset = distNorm * 4.2 + (arm * Math.PI * 2) / 3;
      const scatter = (Math.random() - 0.5) * (0.6 + distNorm * 1.1);
      stars.push({
        angle: spiralOffset + scatter,
        radius,
        speed: (0.00018 + (1 - distNorm) * 0.00045) * (0.7 + Math.random() * 0.6),
        size: Math.random() < 0.07 ? 2.1 + Math.random() * 1.4 : 0.6 + Math.random() * 1.35,
        alpha: 0.25 + Math.random() * 0.75,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.008 + Math.random() * 0.022,
        color: palette[Math.floor(Math.random() * palette.length)],
        isSpiked: i < 7,
      });
    }

    const meteors: Meteor[] = [];
    let tick = 0;

    const drawJWSTSpike = (x: number, y: number, r: number, alpha: number, color: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = `rgba(${color}, ${alpha * 0.85})`;
      ctx.lineWidth = 0.85;
      const len = r * 7.5;
      // 6-point JWST diffraction spikes
      for (let k = 0; k < 3; k++) {
        ctx.save();
        ctx.rotate((k * Math.PI) / 3);
        const grad = ctx.createLinearGradient(-len, 0, len, 0);
        grad.addColorStop(0, `rgba(${color}, 0)`);
        grad.addColorStop(0.5, `rgba(${color}, ${alpha})`);
        grad.addColorStop(1, `rgba(${color}, 0)`);
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-len, 0);
        ctx.lineTo(len, 0);
        ctx.stroke();
        ctx.restore();
      }
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3.5);
      glow.addColorStop(0, `rgba(255, 252, 244, ${alpha})`);
      glow.addColorStop(0.4, `rgba(${color}, ${alpha * 0.45})`);
      glow.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, r * 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.56;
      const cy = height * 0.44;

      if (!paused) {
        tick += 1;
      }

      // Draw orbital stars & spiral cosmic dust
      for (const s of stars) {
        if (!paused) {
          s.angle += s.speed;
          s.twinklePhase += s.twinkleSpeed;
        }
        // Subtle elliptical tilt for realistic galactic disc perspective
        const x = cx + Math.cos(s.angle) * s.radius;
        const y = cy + Math.sin(s.angle) * s.radius * 0.62;
        if (x < -30 || x > width + 30 || y < -30 || y > height + 30) continue;

        const twinkle = 0.58 + 0.42 * Math.sin(s.twinklePhase);
        const a = Math.min(1, s.alpha * twinkle);

        if (s.isSpiked) {
          drawJWSTSpike(x, y, s.size, a, s.color);
        } else {
          ctx.fillStyle = `rgba(${s.color}, ${a})`;
          ctx.beginPath();
          ctx.arc(x, y, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Occasional delicate deep-space meteor streak
      if (!paused && tick % 260 === 45 && meteors.length < 2) {
        meteors.push({
          x: width * (0.15 + Math.random() * 0.55),
          y: height * (0.04 + Math.random() * 0.25),
          vx: 4.5 + Math.random() * 2.5,
          vy: 1.8 + Math.random() * 1.4,
          length: 85 + Math.random() * 55,
          life: 0,
          maxLife: 48,
        });
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        if (!paused) {
          m.x += m.vx;
          m.y += m.vy;
          m.life += 1;
        }
        const progress = m.life / m.maxLife;
        const opacity = Math.sin(progress * Math.PI) * 0.72;
        const grad = ctx.createLinearGradient(
          m.x,
          m.y,
          m.x - m.vx * (m.length / 6),
          m.y - m.vy * (m.length / 6),
        );
        grad.addColorStop(0, `rgba(251, 248, 241, ${opacity})`);
        grad.addColorStop(0.4, `rgba(225, 173, 193, ${opacity * 0.55})`);
        grad.addColorStop(1, "rgba(251, 248, 241, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * (m.length / 6), m.y - m.vy * (m.length / 6));
        ctx.stroke();

        if (m.life >= m.maxLife) {
          meteors.splice(i, 1);
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [paused]);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#050710] pointer-events-none">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Bricolage+Grotesque:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap');
        .font-display { font-family: 'Instrument Serif', Georgia, serif; }
        .font-arabic { font-family: 'Amiri', serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        body { font-family: 'Bricolage Grotesque', system-ui, sans-serif; }
        @keyframes galaxyDrift {
          0% { transform: scale(1.08) translate3d(0%, 0%, 0) rotate(0deg); }
          50% { transform: scale(1.16) translate3d(-1.8%, -1.2%, 0) rotate(2.4deg); }
          100% { transform: scale(1.08) translate3d(0%, 0%, 0) rotate(0deg); }
        }
        @keyframes nebulaCounterOrbit {
          0% { transform: scale(1.22) rotate(0deg); opacity: 0.28; }
          50% { transform: scale(1.3) rotate(-6deg); opacity: 0.42; }
          100% { transform: scale(1.22) rotate(0deg); opacity: 0.28; }
        }
        @keyframes corePulse {
          0%, 100% { opacity: 0.34; transform: scale(1); }
          50% { opacity: 0.52; transform: scale(1.08); }
        }
      `}</style>

      {/* Layer 1: High-res NASA JWST-adjacent deep-space galaxy photograph */}
      <img
        src="/__mockup/images/nasa-galaxy-nebula.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover opacity-90"
        style={{
          animation: paused ? "none" : "galaxyDrift 48s ease-in-out infinite",
          filter: "saturate(1.12) contrast(1.06)",
        }}
      />

      {/* Layer 2: Counter-drifting luminous nebular depth veil */}
      <img
        src="/__mockup/images/nasa-galaxy-nebula.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover mix-blend-screen"
        style={{
          animation: paused ? "none" : "nebulaCounterOrbit 72s ease-in-out infinite",
          filter: "hue-rotate(-10deg) blur(10px)",
        }}
      />

      {/* Layer 3: Subtle crimson-gold galactic core atmospheric glow */}
      <div
        className="absolute -top-24 left-1/3 w-[900px] h-[600px] rounded-full blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(143, 90, 110, 0.38) 0%, rgba(107, 24, 38, 0.22) 45%, transparent 75%)",
          animation: paused ? "none" : "corePulse 18s ease-in-out infinite",
        }}
      />

      {/* Layer 4: Live 60fps HTML5 Canvas orbiting stars, JWST 6-point spikes & meteors */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Layer 5: Cinematic depth vignette for effortless UI legibility */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 54% 38%, rgba(5, 7, 16, 0.14) 0%, rgba(5, 7, 16, 0.52) 68%, rgba(4, 6, 14, 0.78) 100%)",
        }}
      />
    </div>
  );
}

const SAMPLE_VERSES = [
  {
    num: 1,
    key: "1:1",
    arabic: "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ",
    translation: "In the name of Allah, the Entirely Merciful, the Especially Merciful.",
    saved: true,
    selected: true,
  },
  {
    num: 2,
    key: "1:2",
    arabic: "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ",
    translation: "[All] praise is [due] to Allah, Lord of the worlds —",
    saved: false,
    selected: false,
  },
  {
    num: 3,
    key: "1:3",
    arabic: "ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ",
    translation: "The Entirely Merciful, the Especially Merciful,",
    saved: false,
    selected: false,
  },
  {
    num: 4,
    key: "1:4",
    arabic: "مَـٰلِكِ يَوْمِ ٱلدِّينِ",
    translation: "Sovereign of the Day of Recompense.",
    saved: false,
    selected: false,
  },
];

const MORPH_WORDS = [
  { english: "In (the) name", translit: "bis'mi", pos: "NOUN · ROOT سمو", arabic: "بِسْمِ" },
  { english: "(of) Allah", translit: "allahi", pos: "PROPER NOUN · ROOT أله", arabic: "ٱللَّهِ" },
  { english: "the Most Gracious", translit: "ar-rahmani", pos: "ADJECTIVE · ROOT رحم", arabic: "ٱلرَّحْمَـٰنِ" },
  { english: "the Most Merciful", translit: "ar-rahimi", pos: "ADJECTIVE · ROOT رحم", arabic: "ٱلرَّحِيمِ" },
];

const SCHOLARS = [
  "EPIC Masjid",
  "Valley Ranch",
  "Yasir Qadhi",
  "Omar Suleiman",
  "Abdul Rahman Murphy",
  "Ali Hammuda",
  "Abdal Hakim Murad",
  "Qalam Institute",
  "Yaqeen Institute",
  "Cambridge Central Mosque",
];

export function VersesCosmicGalaxy() {
  const [motionPaused, setMotionPaused] = useState(false);
  const [selectedKey, setSelectedKey] = useState("1:1");
  const [drawerTab, setDrawerTab] = useState<"morph" | "ctx" | "tafsir" | "video">("morph");

  return (
    <div className="relative min-h-screen text-[#FBF8F1] selection:bg-[#8F5A6E]/50">
      <CosmicGalaxyBackdrop paused={motionPaused} />

      {/* Foreground Verses Cosmic Glass Shell */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Sticky Luminous Cosmic Header */}
        <header className="sticky top-0 z-30 border-b border-[#FBF8F1]/12 bg-[#070914]/55 backdrop-blur-2xl">
          <div className="mx-auto max-w-[1360px] px-6 md:px-10 py-3 flex items-center justify-between gap-4">
            {/* Enlarged Pomegranate Emblem + Bolded Verses Wordmark */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="h-14 w-14 rounded-full bg-[#FBF8F1]/95 p-1 shadow-[0_0_24px_rgba(143,90,110,0.45)] flex items-center justify-center">
                <img
                  src="/__mockup/images/verses-logo.png"
                  alt="Verses pomegranate emblem"
                  className="h-12 w-12 object-contain"
                />
              </div>
              <span
                className="font-display text-[32px] font-bold leading-none tracking-tight text-[#FBF8F1]"
                style={{ WebkitTextStroke: "0.45px currentColor" }}
              >
                Verses
              </span>
            </div>

            {/* Center Cosmic Pill Navigation */}
            <nav className="flex items-center gap-1 p-1 rounded-full border border-[#FBF8F1]/15 bg-[#0B0F1E]/70 backdrop-blur-xl">
              {[
                { label: "Mushaf", icon: BookOpen, active: true },
                { label: "Surahs", icon: List, active: false },
                { label: "Sunnah", icon: ScrollText, active: false },
                { label: "Search", icon: Search, active: false },
                { label: "Saved", icon: Star, active: false, badge: 3 },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                      item.active
                        ? "bg-[#FBF8F1] text-[#111524] shadow-[0_0_20px_rgba(251,248,241,0.22)]"
                        : "text-[#FBF8F1]/80 hover:text-[#FBF8F1] hover:bg-[#FBF8F1]/10"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#8F5A6E] text-[#FBF8F1] font-mono leading-none">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Mauve Random Page CTA */}
            <button
              type="button"
              className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold bg-[#8F5A6E] text-[#FBF8F1] shadow-[0_0_28px_rgba(143,90,110,0.45)] hover:bg-[#9E677C] transition-all"
            >
              <Shuffle className="h-4 w-4" />
              <span>Random Page</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto w-full max-w-[1360px] px-6 md:px-10 pt-5 pb-14">
          {/* Audio Recitation Utility Strip */}
          <div className="flex items-center justify-end gap-2.5 mb-3">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium bg-[#0E1324]/75 border border-[#FBF8F1]/20 text-[#FBF8F1] backdrop-blur-xl hover:bg-[#FBF8F1]/12 transition-colors"
            >
              <Volume2 className="h-3.5 w-3.5 text-[#E5C1CD]" />
              <span>Listen to Surah</span>
            </button>
            <div className="rounded-full px-3.5 py-1.5 text-xs font-medium bg-[#0E1324]/75 border border-[#FBF8F1]/20 text-[#FBF8F1]/90 backdrop-blur-xl">
              Abdul Basit · Mujawwad ▾
            </div>
          </div>

          {/* Translucent Deep Burgundy Orbital Masthead */}
          <div
            className="relative overflow-hidden rounded-3xl border border-[#FBF8F1]/22 px-7 py-5 backdrop-blur-xl shadow-[0_18px_60px_rgba(0,0,0,0.48)]"
            style={{
              background:
                "linear-gradient(125deg, rgba(107, 24, 38, 0.84) 0%, rgba(82, 16, 30, 0.78) 55%, rgba(62, 14, 32, 0.72) 100%)",
            }}
          >
            {/* Glowing orbital elliptical arcs */}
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
                stroke="rgba(251, 248, 241, 0.22)"
                strokeWidth="1.4"
              />
              <ellipse
                cx="585"
                cy="115"
                rx="170"
                ry="84"
                transform="rotate(-22 585 115)"
                fill="none"
                stroke="rgba(251, 248, 241, 0.18)"
                strokeWidth="1.4"
              />
              <ellipse
                cx="740"
                cy="115"
                rx="125"
                ry="84"
                transform="rotate(-4 740 115)"
                fill="none"
                stroke="rgba(245, 214, 168, 0.22)"
                strokeWidth="1.4"
              />
            </svg>

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
              <div>
                <div className="text-[11px] uppercase tracking-[0.2em] font-mono text-[#FBF8F1]/85">
                  Surah 1 · Makki · 7 verses
                </div>
                <div className="mt-2 flex items-baseline gap-4">
                  <h1 className="font-display text-6xl leading-none text-[#FBF8F1]">Al-Faatiha</h1>
                  <span className="font-display text-3xl italic text-[#FBF8F1]/85">The Opening</span>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <div className="rounded-full bg-[#FBF8F1]/95 text-[#1E2A2B] px-4 py-1.5 text-xs font-medium">
                    Sahih International — Saheeh International ▾
                  </div>
                  <div className="inline-flex items-center rounded-full p-0.5 border border-[#FBF8F1]/25 bg-[#090C18]/70 backdrop-blur-md">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#FBF8F1] text-[#111524]">
                      <Languages className="h-3.5 w-3.5" /> Arabic + Translation
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-medium text-[#FBF8F1]/80">
                      Translation Only
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6 ml-auto">
                <div className="h-14 w-px bg-[#FBF8F1]/25" />
                <div dir="rtl" lang="ar" className="text-6xl leading-none font-arabic text-[#FBF8F1]">
                  سُورَةُ ٱلْفَاتِحَةِ
                </div>
              </div>
            </div>
          </div>

          {/* Page Telemetry Bar */}
          <div className="flex items-center justify-between px-2 py-4">
            <div className="flex items-center gap-6 text-[11px] font-mono uppercase tracking-[0.18em] text-[#FBF8F1]/75">
              <span>Juz <strong className="text-[#FBF8F1] text-sm font-display ml-1">1</strong></span>
              <span>Page <strong className="text-[#FBF8F1] text-sm font-display ml-1">1 / 604</strong></span>
              <span>Verses <strong className="text-[#FBF8F1] text-sm font-display ml-1">7</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="px-3.5 py-1 rounded-full text-xs font-mono border border-[#FBF8F1]/20 bg-[#0A0E1C]/60 text-[#FBF8F1]/50 backdrop-blur-md"
              >
                ‹ Prev
              </button>
              <button
                type="button"
                className="px-3.5 py-1 rounded-full text-xs font-mono border border-[#FBF8F1]/25 bg-[#0A0E1C]/75 text-[#FBF8F1] backdrop-blur-md hover:bg-[#FBF8F1]/15"
              >
                Next ›
              </button>
            </div>
          </div>

          {/* Two-Column Mushaf & Study Drawer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Luminous Translucent Mushaf Folio */}
            <div className="lg:col-span-8 rounded-3xl border border-[#FBF8F1]/16 bg-[#090D1A]/68 backdrop-blur-2xl overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.52)]">
              <div className="flex items-center justify-between px-6 py-3.5 border-b border-[#FBF8F1]/12 text-[11px] font-mono uppercase tracking-[0.2em] text-[#FBF8F1]/65">
                <span>1:1 — 1:7</span>
                <span>Tap a verse to study</span>
              </div>

              <div className="divide-y divide-[#FBF8F1]/10">
                {SAMPLE_VERSES.map((v) => {
                  const active = selectedKey === v.key;
                  return (
                    <div
                      key={v.key}
                      onClick={() => setSelectedKey(v.key)}
                      className={`relative px-6 py-6 cursor-pointer transition-colors ${
                        active
                          ? "bg-[#8F5A6E]/18"
                          : "hover:bg-[#FBF8F1]/[0.04]"
                      }`}
                    >
                      {active && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#C689A0]" />
                      )}
                      <div className="grid grid-cols-12 gap-4 items-start">
                        <div className="col-span-1 flex flex-col items-center gap-2 pt-1">
                          <span
                            className="font-display text-3xl leading-none"
                            style={{ color: active ? "#E2A9BE" : "rgba(251,248,241,0.75)" }}
                          >
                            {v.num}
                          </span>
                          <Star
                            className="h-4 w-4"
                            style={{ color: v.saved ? "#D694AC" : "rgba(251,248,241,0.45)" }}
                            fill={v.saved ? "currentColor" : "none"}
                          />
                        </div>

                        <div className="col-span-11">
                          <p
                            dir="rtl"
                            lang="ar"
                            className="font-arabic text-3xl md:text-[36px] leading-[1.9] text-right text-[#FBF8F1] drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
                          >
                            {v.arabic}{" "}
                            <span className="text-2xl text-[#E2A9BE] font-arabic">﴿{v.num}﴾</span>
                          </p>
                          <p className="mt-3 text-[15px] leading-relaxed text-[#FBF8F1]/90">
                            {v.translation}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1 rounded-full bg-[#FBF8F1] text-[#111524]">
                              <Volume2 className="h-3 w-3" /> Listen
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1 rounded-full border border-[#F2D57E]/45 bg-[#F2D57E]/18 text-[#F8E7B0]">
                              <Heart className="h-3 w-3" /> Reflect
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1 rounded-full border border-[#B9C7A4]/45 bg-[#B9C7A4]/18 text-[#DDE8CD]">
                              <BookOpenCheck className="h-3 w-3" /> Study
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1 rounded-full border border-[#CFC3E6]/45 bg-[#CFC3E6]/18 text-[#E8E0F7]">
                              <Share2 className="h-3 w-3" /> Share card
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Cosmic Glass Study Drawer */}
            <aside className="lg:col-span-4 rounded-3xl border border-[#FBF8F1]/18 bg-[#090D1A]/74 backdrop-blur-2xl overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.52)]">
              <div className="p-5 border-b border-[#FBF8F1]/12 bg-[#060812]/70 flex items-start justify-between gap-3">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.22em] text-[#FBF8F1]/60 font-mono">
                    Study drawer
                  </div>
                  <div className="font-display text-4xl mt-1 leading-none text-[#FBF8F1]">
                    Verse {selectedKey}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider px-3 py-1.5 rounded-full border border-[#FBF8F1]/25 text-[#FBF8F1]/90">
                  Full page <ArrowUpRight className="h-3 w-3" />
                </span>
              </div>

              <div className="flex border-b border-[#FBF8F1]/12">
                {[
                  { key: "morph" as const, label: "Morphology", icon: Layers },
                  { key: "ctx" as const, label: "Context", icon: ScrollText },
                  { key: "tafsir" as const, label: "Tafsir", icon: BookText },
                  { key: "video" as const, label: "Videos", icon: PlayCircle },
                ].map(({ key, label, icon: Icon }) => {
                  const active = drawerTab === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDrawerTab(key)}
                      className="flex-1 flex flex-col items-center gap-1 py-3 text-[11px] font-medium transition-colors"
                      style={{
                        borderBottom: active ? "2.5px solid #D694AC" : "2.5px solid transparent",
                        color: active ? "#FBF8F1" : "rgba(251,248,241,0.55)",
                      }}
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="p-5 space-y-2.5">
                {MORPH_WORDS.map((w) => (
                  <div
                    key={w.translit}
                    className="rounded-2xl border border-[#FBF8F1]/12 bg-[#FBF8F1]/[0.05] p-3.5 flex justify-between items-center gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#FBF8F1]">{w.english}</div>
                      <div className="text-xs italic text-[#FBF8F1]/65">{w.translit}</div>
                      <div className="text-[10px] mt-1 uppercase tracking-wider font-mono text-[#E2A9BE]">
                        {w.pos}
                      </div>
                    </div>
                    <div dir="rtl" lang="ar" className="text-2xl font-arabic text-[#FBF8F1]">
                      {w.arabic}
                    </div>
                  </div>
                ))}

                {/* Direct Tafsir Video Links */}
                <div className="pt-3.5 mt-3 border-t border-[#FBF8F1]/12 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.18em] text-[#E2A9BE]">
                    <Video className="h-3.5 w-3.5" />
                    <span>Tafsir videos for this verse</span>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl border border-[#FBF8F1]/14 bg-[#6B1826]/35 px-3 py-2">
                    <PlayCircle className="h-4 w-4 text-[#E2A9BE] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[#FBF8F1] truncate">
                        Tafsir Surat al-Fatihah: Bismillah — Dr. Yasir Qadhi
                      </div>
                      <div className="text-[11px] text-[#FBF8F1]/65">Dr. Yasir Qadhi</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {SCHOLARS.slice(0, 6).map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 rounded-full border border-[#FBF8F1]/18 bg-[#FBF8F1]/[0.06] px-2.5 py-1 text-[10.5px] font-medium text-[#FBF8F1]/90"
                      >
                        <PlayCircle className="h-2.5 w-2.5 text-[#E2A9BE]" />
                        {s}
                        <ExternalLink className="h-2.5 w-2.5 opacity-50" />
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </main>

        {/* Futuristic NASA-Adjacent Motion Telemetry Control Pill */}
        <div className="fixed bottom-4 right-5 z-30 flex items-center gap-2.5 rounded-full border border-[#FBF8F1]/18 bg-[#070914]/75 backdrop-blur-xl px-3.5 py-1.5 text-[11px] font-mono text-[#FBF8F1]/80 shadow-[0_8px_30px_rgba(0,0,0,0.45)]">
          <Sparkles className="h-3.5 w-3.5 text-[#E2A9BE]" />
          <span className="uppercase tracking-[0.14em]">
            Deep Field · {motionPaused ? "Paused" : "Orbital Drift"}
          </span>
          <button
            type="button"
            onClick={() => setMotionPaused((p) => !p)}
            className="inline-flex items-center gap-1 rounded-full bg-[#FBF8F1]/12 hover:bg-[#8F5A6E] px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-[#FBF8F1] transition-colors"
          >
            {motionPaused ? <Play className="h-2.5 w-2.5" /> : <Pause className="h-2.5 w-2.5" />}
            {motionPaused ? "Resume" : "Pause"}
          </button>
        </div>
      </div>
    </div>
  );
}
