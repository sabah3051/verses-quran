import { useState } from "react";
import { Check, Sparkles } from "lucide-react";
import pomegranatePalmUrl from "./logos/pomegranate-palm.svg";
import moonEarthUrl from "./logos/moon-earth.svg";
import sunCrescentStarUrl from "./logos/sun-crescent-star.svg";
import palmDoveUrl from "./logos/palm-dove.svg";

const C = {
  bg: "#F3EEE4",
  paper: "#FBF8F1",
  ink: "#1E2A2B",
  mute: "#6B6A60",
  line: "#1E2A2B22",
  tomato: "#E2553A",
  sage: "#B9C7A4",
  butter: "#F2D57E",
};

type SurfaceKey = "paper" | "sage" | "ink";

const SURFACES: { key: SurfaceKey; label: string; bg: string; fg: string }[] = [
  { key: "paper", label: "Warm Paper", bg: C.paper, fg: C.ink },
  { key: "sage", label: "Atelier Sage", bg: C.sage, fg: C.ink },
  { key: "ink", label: "Deep Ink", bg: C.ink, fg: C.paper },
];

const LOGOS = [
  {
    id: "pomegranate-palm",
    num: "01",
    title: "Pomegranate, Palm & Shore",
    subtitle: "Smaller date palm beside a gentle shore, terracotta pomegranate on the right, crescent moon and star on the left",
    quranicNote: "Echoing Surah ar-Rahman (55:68) — palms, pomegranates, and serene waters under celestial guidance.",
    src: pomegranatePalmUrl,
  },
  {
    id: "moon-earth",
    num: "02",
    title: "Moon & Earth",
    subtitle: "Luminous crescent moon in the foreground with the Earth behind it",
    quranicNote: "Contemplation of the heavens and the earth (3:190) — stillness, perspective, and reflection.",
    src: moonEarthUrl,
  },
  {
    id: "sun-crescent-star",
    num: "03",
    title: "Sun, Crescent & Star",
    subtitle: "Radiant sun paired with a crescent moon and eight-pointed star",
    quranicNote: "Day and night in measured harmony (36:38–40) — warmth, clarity, and rhythm of daily recitation.",
    src: sunCrescentStarUrl,
  },
  {
    id: "palm-dove",
    num: "04",
    title: "Palm & Dove",
    subtitle: "Graceful date palm tree beside a soaring dove",
    quranicNote: "Rootedness and peace (sakinah) — an inviting, serene mark for daily study.",
    src: palmDoveUrl,
  },
  {
    id: "pomegranate-tree-moon",
    num: "05",
    title: "Pomegranate Tree & Crescent",
    subtitle: "A fruiting pomegranate tree beneath a crescent moon and star",
    quranicNote: "A rooted garden emblem with a quiet celestial accent, drawing on the pomegranate imagery of Surah ar-Rahman (55:68).",
    src: null,
  },
];

function PomegranateTreeMark({
  light = false,
  className = "w-44 h-44",
}: {
  light?: boolean;
  className?: string;
}) {
  const ink = light ? C.paper : C.ink;
  return (
    <svg
      viewBox="0 0 240 240"
      role="img"
      aria-label="Pomegranate tree with crescent moon and star"
      className={`${className} select-none`}
    >
      <path d="M44 57a26 26 0 1 0 31-31A21 21 0 0 1 44 57Z" fill={C.butter} />
      <path d="m89 31 3.1 7.1 7.8.7-5.9 5.2 1.7 7.6-6.7-4-6.7 4 1.7-7.6-5.9-5.2 7.8-.7Z" fill={C.tomato} />

      <path d="M117 177c1-28 1-51-1-72" fill="none" stroke={ink} strokeWidth="10" strokeLinecap="round" />
      <path d="M116 136c-15-12-29-19-43-22M117 119c13-13 26-20 42-24M116 151c15-9 29-12 43-12" fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round" />

      <path d="M112 95c-20-2-31-13-31-25 14 1 25 8 31 25Z" fill={C.sage} />
      <path d="M119 91c-2-21 6-35 20-42 3 16-2 30-20 42Z" fill={C.sage} />
      <path d="M125 96c9-19 23-28 39-27-6 15-18 24-39 27Z" fill={C.sage} />
      <path d="M105 98c-17-12-33-13-46-4 11 11 26 13 46 4Z" fill={C.sage} />
      <path d="M117 88c-13-16-14-31-5-44 10 12 12 27 5 44Z" fill={C.sage} />

      <g fill={C.tomato} stroke={ink} strokeWidth="2">
        <path d="M65 126c-1-8 5-13 12-11 7-5 14 0 13 7l-2 10c-2 7-18 7-21 0Z" />
        <path d="M155 105c-1-8 5-13 12-11 7-5 14 0 13 7l-2 10c-2 7-18 7-21 0Z" />
        <path d="M151 151c-1-8 5-13 12-11 7-5 14 0 13 7l-2 10c-2 7-18 7-21 0Z" />
        <path d="m74 112 3-6 3 6 5-2-2 5M164 91l3-6 3 6 5-2-2 5M160 137l3-6 3 6 5-2-2 5" fill={C.sage} stroke="none" />
      </g>

      <path d="M80 190c22 8 58 8 80 0" fill="none" stroke={ink} strokeOpacity=".35" strokeWidth="2" strokeLinecap="round" />
      <path d="M95 199c15 4 35 4 50 0" fill="none" stroke={C.tomato} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function VersesLogos() {
  const [surface, setSurface] = useState<SurfaceKey>("paper");
  const [picked, setPicked] = useState<string>("pomegranate-tree-moon");

  const activeSurface = SURFACES.find((s) => s.key === surface)!;
  const serif = { fontFamily: "'Instrument Serif', serif" };

  return (
    <div
      className="min-h-screen px-6 md:px-10 py-8"
      style={{ background: C.bg, color: C.ink, fontFamily: "'Bricolage Grotesque', sans-serif" }}
    >
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap"
      />

      {/* Header */}
      <header className="max-w-6xl mx-auto pb-6 border-b flex flex-wrap items-end justify-between gap-4" style={{ borderColor: C.line }}>
        <div>
          <div
            className="text-[11px] uppercase tracking-[0.2em] flex items-center gap-1.5"
            style={{ color: C.tomato, fontFamily: "JetBrains Mono" }}
          >
            <Sparkles size={13} /> Brand Identity · Emblem Exploration
          </div>
          <h1 className="text-5xl md:text-6xl leading-none mt-1.5" style={serif}>
            Verses <span className="italic" style={{ color: C.mute }}>Logo Concepts</span>
          </h1>
          <p className="text-sm mt-2 max-w-2xl" style={{ color: C.mute }}>
            Five vector emblem directions tailored to the Atelier palette. Switch surfaces to test legibility on paper, sage, and dark slate-ink, or click a card to shortlist your favorite.
          </p>
        </div>

        {/* Surface Switcher */}
        <div
          className="inline-flex items-center rounded-full p-1 border"
          style={{ borderColor: C.ink, background: C.paper }}
        >
          {SURFACES.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setSurface(s.key)}
              className="px-3.5 py-1.5 rounded-full text-xs font-medium transition"
              style={
                surface === s.key
                  ? { background: C.ink, color: C.paper }
                  : { color: C.ink }
              }
            >
              {s.label}
            </button>
          ))}
        </div>
      </header>

      {/* Emblem Grid */}
      <main className="max-w-6xl mx-auto mt-7 grid grid-cols-1 md:grid-cols-2 gap-6">
        {LOGOS.map((logo) => {
          const isPicked = picked === logo.id;
          return (
            <article
              key={logo.id}
              onClick={() => setPicked(logo.id)}
              className="rounded-3xl border overflow-hidden cursor-pointer transition-all hover:-translate-y-0.5 flex flex-col"
              style={{
                background: C.paper,
                borderColor: isPicked ? C.ink : C.line,
                boxShadow: isPicked ? `0 0 0 2px ${C.ink}` : undefined,
              }}
            >
              {/* Emblem Stage */}
              <div
                className="relative h-64 flex items-center justify-center p-8 border-b transition-colors"
                style={{ background: activeSurface.bg, borderColor: C.line }}
              >
                <span
                  className="absolute top-4 left-5 text-[11px] uppercase tracking-[0.2em]"
                  style={{
                    color: surface === "ink" ? "rgba(251,248,241,0.65)" : C.mute,
                    fontFamily: "JetBrains Mono",
                  }}
                >
                  CONCEPT {logo.num}
                </span>

                {isPicked && (
                  <span
                    className="absolute top-4 right-5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider"
                    style={{ background: C.tomato, color: C.paper }}
                  >
                    <Check size={11} /> Selected
                  </span>
                )}

                {logo.src ? (
                  <img
                    src={logo.src}
                    alt={logo.title}
                    className="w-44 h-44 object-contain select-none"
                  />
                ) : (
                  <PomegranateTreeMark light={surface === "ink"} />
                )}
              </div>

              {/* Lockup + App Icon + Details */}
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <h2 className="text-3xl leading-none" style={serif}>
                    {logo.title}
                  </h2>
                  <p className="text-sm mt-1.5" style={{ color: C.ink }}>
                    {logo.subtitle}
                  </p>
                  <p className="text-xs mt-1.5 leading-relaxed" style={{ color: C.mute }}>
                    {logo.quranicNote}
                  </p>
                </div>

                {/* Live Header Lockup + App Icon Strip */}
                <div
                  className="rounded-2xl border px-4 py-3 flex items-center justify-between gap-4"
                  style={{ background: C.bg, borderColor: C.line }}
                >
                  <div className="flex items-center gap-2.5">
                    {logo.src ? (
                      <img src={logo.src} alt="" className="w-8 h-8 object-contain" />
                    ) : (
                      <PomegranateTreeMark className="w-8 h-8" />
                    )}
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl leading-none" style={serif}>
                        Verses
                      </span>
                      <span
                        className="text-[9px] uppercase tracking-[0.2em]"
                        style={{ color: C.mute, fontFamily: "JetBrains Mono" }}
                      >
                        MUSHAF
                      </span>
                    </div>
                  </div>

                  {/* Mini App Icon / Favicon */}
                  <div className="flex items-center gap-2">
                    <span
                      className="text-[9px] uppercase tracking-wider"
                      style={{ color: C.mute, fontFamily: "JetBrains Mono" }}
                    >
                      Icon
                    </span>
                    <div
                      className="w-10 h-10 rounded-xl border flex items-center justify-center p-1.5"
                      style={{ background: C.paper, borderColor: C.line }}
                    >
                      {logo.src ? (
                        <img src={logo.src} alt="" className="w-full h-full object-contain" />
                      ) : (
                        <PomegranateTreeMark className="w-full h-full" />
                      )}
                    </div>
                    <div
                      className="w-10 h-10 rounded-xl border flex items-center justify-center p-1.5"
                      style={{ background: C.ink, borderColor: C.ink }}
                    >
                      {logo.src ? (
                        <img src={logo.src} alt="" className="w-full h-full object-contain" />
                      ) : (
                        <PomegranateTreeMark light className="w-full h-full" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </main>

      <section className="max-w-6xl mx-auto mt-14">
        <div
          className="pb-4 border-b flex flex-wrap items-end justify-between gap-3"
          style={{ borderColor: C.line }}
        >
          <div>
            <div
              className="text-[11px] uppercase tracking-[0.2em]"
              style={{ color: C.tomato, fontFamily: "JetBrains Mono" }}
            >
              Painterly studies · pomegranate tree
            </div>
            <h2 className="text-4xl md:text-5xl leading-none mt-1" style={serif}>
              Two gardens, two moods
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed" style={{ color: C.mute }}>
            Exploring the tree beyond a compact emblem: one study in dappled daylight, one in expressive twilight brushwork.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <article
            className="rounded-3xl border overflow-hidden"
            style={{ background: C.paper, borderColor: C.line }}
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-[#D8D5C7]">
              <img
                src="/__mockup/images/verses-logos-monet-pomegranate.png"
                alt="Impressionist pomegranate tree beside a reflective garden shore, painted in soft broken brushstrokes"
                className="w-full h-full object-cover"
              />
              <span
                className="absolute left-4 top-4 px-3 py-1.5 rounded-full text-[10px] uppercase tracking-[0.18em] border backdrop-blur-sm"
                style={{ background: "rgba(251,248,241,.84)", color: C.ink, borderColor: C.line, fontFamily: "JetBrains Mono" }}
              >
                Light study · 01
              </span>
            </div>
            <div className="p-6">
              <h3 className="text-3xl leading-none" style={serif}>
                Garden in the morning
              </h3>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: C.mute }}>
                A Monet-inspired Impressionist interpretation: fruit and foliage softened by dappled light, with the shoreline reflected in quiet, broken strokes.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Impressionist", "Dappled light", "Reflective shore"].map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-full border text-[10px] uppercase tracking-wider"
                    style={{ borderColor: C.line, color: C.mute, fontFamily: "JetBrains Mono" }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </article>

          <article
            className="rounded-3xl border overflow-hidden"
            style={{ background: C.paper, borderColor: C.line }}
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-[#24344A]">
              <img
                src="/__mockup/images/verses-logos-vangogh-pomegranate.png"
                alt="Expressive post-impressionist pomegranate tree beside water beneath a crescent moon and star"
                className="w-full h-full object-cover"
              />
              <span
                className="absolute left-4 top-4 px-3 py-1.5 rounded-full text-[10px] uppercase tracking-[0.18em] border backdrop-blur-sm"
                style={{ background: "rgba(251,248,241,.84)", color: C.ink, borderColor: C.line, fontFamily: "JetBrains Mono" }}
              >
                Twilight study · 02
              </span>
            </div>
            <div className="p-6">
              <h3 className="text-3xl leading-none" style={serif}>
                Orchard beneath the crescent
              </h3>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: C.mute }}>
                A Van Gogh-inspired Post-Impressionist interpretation: swirling twilight, tactile foliage, ruby fruit, and a small crescent-and-star accent.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Post-Impressionist", "Expressive strokes", "Crescent sky"].map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-full border text-[10px] uppercase tracking-wider"
                    style={{ borderColor: C.line, color: C.mute, fontFamily: "JetBrains Mono" }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}

export default VersesLogos;
