import { useState } from "react";
import { Check, Feather, ShieldCheck } from "lucide-react";
import sketchWholeUrl from "./logos/burgundy-sketch-01-whole.png";
import sketchSplitUrl from "./logos/burgundy-sketch-02-split.png";
import sketchBranchUrl from "./logos/burgundy-sketch-03-branch.png";
import sketchPairUrl from "./logos/burgundy-sketch-04-pair.png";

const C = {
  bg: "#F3EEE4",
  paper: "#FBF8F1",
  parchment: "#EFE7D6",
  ink: "#1E2A2B",
  burgundy: "#6E1423",
  burgundyDeep: "#3F0B16",
  mute: "#6B6A60",
  line: "#1E2A2B22",
};

type SurfaceKey = "paper" | "parchment" | "burgundy";

const SURFACES: { key: SurfaceKey; label: string; bg: string; isDark?: boolean }[] = [
  { key: "paper", label: "Warm Paper", bg: C.paper },
  { key: "parchment", label: "Parchment", bg: C.parchment },
  { key: "burgundy", label: "Deep Claret", bg: "#2B0C14", isDark: true },
];

const ITERATIONS = [
  {
    id: "botanical-whole",
    num: "01",
    title: "Crowned Botanical Study",
    technique: "Fine-nib cross-hatching · Deep burgundy wash",
    description:
      "A single whole pomegranate with its sculptural calyx crown and two veined leaves on a short woody stem — quiet, timeless, and unmistakable even at small header scale.",
    src: sketchWholeUrl,
  },
  {
    id: "open-arils",
    num: "02",
    title: "Open Fruit & Arils",
    technique: "Dip-pen linework · Stippled seed clusters",
    description:
      "Split open in three-quarter view so the hand-drawn ruby-burgundy arils and delicate inner membranes become the focal craft detail.",
    src: sketchSplitUrl,
  },
  {
    id: "bough-blossom",
    num: "03",
    title: "Branch & Blossom",
    technique: "Expressive ink sketch · Layered claret wash",
    description:
      "A ripe pomegranate on a slender curved bough paired with an opening blossom — organic movement and editorial sketchbook warmth.",
    src: sketchBranchUrl,
  },
  {
    id: "etched-pair",
    num: "04",
    title: "Etched Whole & Quarter",
    technique: "Copperplate hatching · Monochrome oxblood ink",
    description:
      "Pairs the whole crowned silhouette beside a freshly cut section of seeds for a rich, bookplate-style hand-etched mark.",
    src: sketchPairUrl,
  },
];

export function BurgundyPomegranateSketches() {
  const [surface, setSurface] = useState<SurfaceKey>("paper");
  const officialLogo = ITERATIONS.find((item) => item.id === "open-arils")!;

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

      {/* Masthead */}
      <header
        className="max-w-6xl mx-auto pb-6 border-b flex flex-wrap items-end justify-between gap-4"
        style={{ borderColor: C.line }}
      >
        <div>
          <div
            className="text-[11px] uppercase tracking-[0.2em] flex items-center gap-1.5"
            style={{ color: C.burgundy, fontFamily: "JetBrains Mono" }}
          >
            <Feather size={13} /> Hand-Drawn Ink &amp; Burgundy Studies
          </div>
          <h1 className="text-5xl md:text-6xl leading-none mt-1.5" style={serif}>
            Pomegranate{" "}
            <span className="italic" style={{ color: C.burgundy }}>
              Sketch Iterations
            </span>
          </h1>
          <p className="text-sm mt-2 max-w-2xl" style={{ color: C.mute }}>
            Four detailed, hand-illustrated burgundy pomegranate marks crafted in botanical pen-and-ink and watercolor wash — moving away from flat traditional vectors toward bespoke artisanal linework.
          </p>
        </div>

        {/* Surface Switcher */}
        <div
          className="inline-flex items-center rounded-full p-1 border"
          style={{ borderColor: C.burgundyDeep, background: C.paper }}
        >
          {SURFACES.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setSurface(s.key)}
              className="px-3.5 py-1.5 rounded-full text-xs font-medium transition"
              style={
                surface === s.key
                  ? { background: C.burgundy, color: C.paper }
                  : { color: C.ink }
              }
            >
              {s.label}
            </button>
          ))}
        </div>
      </header>

      {/* Official brand lockup */}
      <section
        className="max-w-6xl mx-auto mt-7 rounded-3xl border overflow-hidden"
        style={{ background: C.paper, borderColor: C.burgundy }}
        aria-label="Official Verses logo"
      >
        <div className="grid grid-cols-1 md:grid-cols-[0.9fr_1.1fr]">
          <div
            className="min-h-64 flex items-center justify-center p-8 md:p-10"
            style={{ background: activeSurface.bg }}
          >
            <img
              src={officialLogo.src}
              alt="Official Verses logo: detailed hand-drawn open pomegranate with burgundy arils"
              className="w-52 h-52 object-contain drop-shadow-sm"
            />
          </div>
          <div className="p-7 md:p-10 flex flex-col justify-center">
            <div
              className="inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.16em]"
              style={{ color: C.paper, background: C.burgundy, fontFamily: "JetBrains Mono" }}
            >
              <ShieldCheck size={12} /> Official Verses Logo
            </div>
            <h2 className="mt-4 text-4xl md:text-5xl leading-none" style={serif}>
              Open Fruit <span className="italic" style={{ color: C.burgundy }}>&amp; Arils</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed" style={{ color: C.mute }}>
              The hand-illustrated open pomegranate is now the selected official brand mark for
              Verses. Its detailed burgundy arils and botanical inkwork carry through the site
              identity.
            </p>
            <div
              className="mt-6 rounded-2xl border px-5 py-4 flex items-center justify-between gap-4"
              style={{ background: C.bg, borderColor: C.line }}
            >
              <div className="flex items-center gap-3">
                <img src={officialLogo.src} alt="" className="w-12 h-12 object-contain" />
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl leading-none" style={serif}>Verses</span>
                  <span
                    className="text-[9px] uppercase tracking-[0.2em]"
                    style={{ color: C.burgundy, fontFamily: "JetBrains Mono" }}
                  >
                    MUSHAF
                  </span>
                </div>
              </div>
              <div
                className="w-12 h-12 rounded-xl border flex items-center justify-center p-1"
                style={{ background: C.paper, borderColor: C.burgundy }}
                title="Official app icon"
              >
                <img src={officialLogo.src} alt="" className="w-full h-full object-contain" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supporting explorations */}
      <main className="max-w-6xl mx-auto mt-7 grid grid-cols-1 md:grid-cols-2 gap-6">
        {ITERATIONS.map((item) => {
          const isOfficial = item.id === officialLogo.id;
          return (
            <article
              key={item.id}
              className="rounded-3xl border overflow-hidden flex flex-col"
              style={{
                background: C.paper,
                borderColor: isOfficial ? C.burgundy : C.line,
                boxShadow: isOfficial ? `0 0 0 2px ${C.burgundy}` : undefined,
              }}
            >
              {/* Artwork Stage */}
              <div
                className="relative h-72 flex items-center justify-center p-7 border-b transition-colors"
                style={{ background: activeSurface.bg, borderColor: C.line }}
              >
                <span
                  className="absolute top-4 left-5 text-[11px] uppercase tracking-[0.2em]"
                  style={{
                    color: activeSurface.isDark ? "rgba(251,248,241,0.65)" : C.mute,
                    fontFamily: "JetBrains Mono",
                  }}
                >
                  SKETCH {item.num}
                </span>

                {isOfficial && (
                  <span
                    className="absolute top-4 right-5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider"
                    style={{ background: C.burgundy, color: C.paper }}
                  >
                    <Check size={11} /> Official Logo
                  </span>
                )}

                <img
                  src={item.src}
                  alt={item.title}
                  className="w-56 h-56 object-contain select-none drop-shadow-sm"
                />
              </div>

              {/* Details & Lockup */}
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div
                    className="text-[10px] uppercase tracking-[0.18em]"
                    style={{ color: C.burgundy, fontFamily: "JetBrains Mono" }}
                  >
                    {item.technique}
                  </div>
                  <h2 className="text-3xl leading-tight mt-1" style={serif}>
                    {item.title}
                  </h2>
                  <p className="text-sm mt-1.5 leading-relaxed" style={{ color: C.mute }}>
                    {item.description}
                  </p>
                </div>

                {/* Live Header Lockup + App Icon Preview */}
                <div
                  className="rounded-2xl border px-4 py-3 flex items-center justify-between gap-4"
                  style={{ background: C.bg, borderColor: C.line }}
                >
                  <div className="flex items-center gap-2.5">
                    <img src={item.src} alt="" className="w-9 h-9 object-contain" />
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl leading-none" style={{ ...serif, color: C.ink }}>
                        Verses
                      </span>
                      <span
                        className="text-[9px] uppercase tracking-[0.2em]"
                        style={{ color: C.burgundy, fontFamily: "JetBrains Mono" }}
                      >
                        MUSHAF
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className="text-[9px] uppercase tracking-wider"
                      style={{ color: C.mute, fontFamily: "JetBrains Mono" }}
                    >
                      Icon
                    </span>
                    <div
                      className="w-10 h-10 rounded-xl border flex items-center justify-center p-1"
                      style={{ background: C.paper, borderColor: C.line }}
                    >
                      <img src={item.src} alt="" className="w-full h-full object-contain" />
                    </div>
                    <div
                      className="w-10 h-10 rounded-xl border flex items-center justify-center p-1"
                      style={{ background: C.parchment, borderColor: C.burgundy }}
                    >
                      <img src={item.src} alt="" className="w-full h-full object-contain" />
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </main>
    </div>
  );
}

export default BurgundyPomegranateSketches;
