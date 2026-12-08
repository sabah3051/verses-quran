import { useState } from "react";
import { BookOpen, List, Search, Bookmark, Shuffle, ChevronDown, ChevronLeft, ChevronRight, Sparkles, Share2, Layers, History, ScrollText, PlayCircle, Heart } from "lucide-react";

const VERSES = [
  { n: 22, ar: "وَلَمَّا تَوَجَّهَ تِلْقَآءَ مَدْيَنَ قَالَ عَسَىٰ رَبِّىٓ أَن يَهْدِيَنِى سَوَآءَ ٱلسَّبِيلِ", en: "As he made his way towards Midian, he said, \u201cI trust my Lord will guide me to the right way.\u201d" },
  { n: 23, ar: "وَلَمَّا وَرَدَ مَآءَ مَدْيَنَ وَجَدَ عَلَيْهِ أُمَّةً مِّنَ ٱلنَّاسِ يَسْقُونَ وَوَجَدَ مِن دُونِهِمُ ٱمْرَأَتَيْنِ تَذُودَانِ ۖ قَالَ مَا خَطْبُكُمَا ۖ قَالَتَا لَا نَسْقِى حَتَّىٰ يُصْدِرَ ٱلرِّعَآءُ ۖ وَأَبُونَا شَيْخٌ كَبِيرٌ", en: "When he arrived at the well of Midian, he found a group of people watering their herds. Apart from them, he noticed two women holding back their herd. He asked them, \u201cWhat is the matter?\u201d They replied, \u201cWe cannot water our animals until the other shepherds are done, for our father is a very old man.\u201d" },
  { n: 24, ar: "فَسَقَىٰ لَهُمَا ثُمَّ تَوَلَّىٰٓ إِلَى ٱلظِّلِّ فَقَالَ رَبِّ إِنِّى لِمَآ أَنزَلْتَ إِلَىَّ مِنْ خَيْرٍ فَقِيرٌ", en: "So he watered their herd for them, then withdrew to the shade and prayed, \u201cMy Lord! I am truly in desperate need of whatever provision You may have in store for me.\u201d" },
  { n: 25, ar: "فَجَآءَتْهُ إِحْدَىٰهُمَا تَمْشِى عَلَى ٱسْتِحْيَآءٍ قَالَتْ إِنَّ أَبِى يَدْعُوكَ لِيَجْزِيَكَ أَجْرَ مَا سَقَيْتَ لَنَا", en: "Then one of the two women came to him, walking bashfully. She said, \u201cMy father is inviting you so he may reward you for watering our animals.\u201d" },
];

const STUDY = {
  morph: { label: "Morphology", icon: Layers, body: "فَقِيرٌ — faqīr · noun, masculine, indefinite · root ف ق ر (f-q-r): to be in need. Used here as total dependence, not material poverty alone." },
  hist: { label: "Context", icon: History, body: "Musa has fled Egypt alone, with no food or shelter. After helping strangers without being asked, he turns to the shade — and to his Lord — before he knows what comes next." },
  tafsir: { label: "Tafsir", icon: ScrollText, body: "Ibn Kathir notes Musa asked for nothing specific — only expressed need. The very next verse answers the dua: an invitation, a home, and later a family." },
  video: { label: "Videos", icon: PlayCircle, body: "\u201cThe Dua Under the Tree\u201d · 6:42 — a short reflection on asking Allah when you have nothing left. 3 more clips on Surah Al-Qasas." },
} as const;
type SK = keyof typeof STUDY;

const TRANSLATIONS = ["The Clear Quran — Dr. Mustafa Khattab", "Sahih International", "Abdel Haleem"];

export function Aura() {
  const [nav, setNav] = useState("Mushaf");
  const [sel, setSel] = useState(24);
  const [saved, setSaved] = useState<number[]>([24]);
  const [tab, setTab] = useState<SK>("morph");
  const [tr, setTr] = useState(0);
  const [trOpen, setTrOpen] = useState(false);
  const [page, setPage] = useState(388);
  const [spin, setSpin] = useState(0);
  const [liked, setLiked] = useState(false);
  const spot = VERSES.find((v) => v.n === sel)!;
  const toggle = (n: number) => setSaved((s) => (s.includes(n) ? s.filter((x) => x !== n) : [...s, n]));
  const S = STUDY[tab];

  return (
    <div className="min-h-[100dvh] relative overflow-hidden" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", background: "#f6f1ec", color: "#2a2540" }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap" />
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -left-32 w-[640px] h-[640px] rounded-full blur-3xl opacity-70" style={{ background: "#ffc9b5" }} />
        <div className="absolute top-20 right-[-120px] w-[560px] h-[560px] rounded-full blur-3xl opacity-60" style={{ background: "#c9d8ff" }} />
        <div className="absolute bottom-[-200px] left-1/3 w-[700px] h-[600px] rounded-full blur-3xl opacity-55" style={{ background: "#d8f0dc" }} />
        <div className="absolute top-[45%] left-[-100px] w-[420px] h-[420px] rounded-full blur-3xl opacity-50" style={{ background: "#ead2ff" }} />
      </div>

      <div className="relative max-w-[1180px] mx-auto px-8 py-6">
        <header className="flex items-center justify-between rounded-full px-3 py-2 bg-white/45 backdrop-blur-xl border border-white/70 shadow-[0_8px_30px_-12px_rgba(80,60,120,0.25)]">
          <div className="flex items-center gap-2 pl-3">
            <div className="w-8 h-8 rounded-full" style={{ background: "conic-gradient(from 200deg,#ffb79c,#b9c8ff,#c4ecc9,#ffb79c)" }} />
            <span className="text-xl" style={{ fontFamily: "'Instrument Serif', serif" }}>Verses</span>
          </div>
          <nav className="flex gap-1">
            {[["Mushaf", BookOpen], ["Surahs", List], ["Search", Search], ["Saved", Bookmark]].map(([l, I]: any) => (
              <button key={l} onClick={() => setNav(l)} className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm transition ${nav === l ? "bg-[#2a2540] text-[#f6f1ec]" : "hover:bg-white/60"}`}>
                <I size={15} /> {l}{l === "Saved" && <span className="text-[10px] px-1.5 rounded-full bg-[#ffb79c] text-[#2a2540]">{saved.length}</span>}
              </button>
            ))}
          </nav>
          <button onClick={() => { setPage(300 + Math.floor(Math.random() * 300)); setSpin((s) => s + 360); }} className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white" style={{ background: "linear-gradient(120deg,#ff8a6b,#9b8cff)" }}>
            <Shuffle size={15} style={{ transform: `rotate(${spin}deg)`, transition: "transform .6s" }} /> Random Page
          </button>
        </header>

        <div className="flex items-center justify-between mt-8">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase opacity-60">Page {page} · Juz 20 · Al-Qasas 28:22–25</p>
            <h1 className="text-6xl leading-none mt-2" style={{ fontFamily: "'Instrument Serif', serif" }}>The Story <span className="italic opacity-50">— under the shade</span></h1>
          </div>
          <div className="relative">
            <button onClick={() => setTrOpen(!trOpen)} className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/50 backdrop-blur-xl border border-white/70 text-sm">
              {TRANSLATIONS[tr]} <ChevronDown size={14} />
            </button>
            {trOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-3xl p-2 bg-white/80 backdrop-blur-xl border border-white z-10 shadow-xl">
                {TRANSLATIONS.map((t, i) => (
                  <button key={t} onClick={() => { setTr(i); setTrOpen(false); }} className={`block w-full text-left px-4 py-2 rounded-2xl text-sm ${i === tr ? "bg-[#2a2540]/5 font-semibold" : "hover:bg-[#2a2540]/5"}`}>{t}</button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Spotlight */}
        <section className="mt-6 grid grid-cols-[1.4fr_1fr] gap-5">
          <div className="rounded-[36px] p-9 bg-white/40 backdrop-blur-2xl border border-white/80 shadow-[0_30px_60px_-30px_rgba(90,60,140,0.35)]">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-[#ffe3d8]"><Sparkles size={13} /> Spotlight · 28:{spot.n}</span>
              <button onClick={() => toggle(spot.n)} className="w-10 h-10 rounded-full grid place-items-center bg-white/60"><Bookmark size={17} fill={saved.includes(spot.n) ? "#2a2540" : "none"} /></button>
            </div>
            <p dir="rtl" lang="ar" className="mt-6 text-[34px] text-right" style={{ fontFamily: "Amiri, serif", lineHeight: 2.1 }}>{spot.ar}</p>
            <p className="mt-4 text-2xl leading-snug" style={{ fontFamily: "'Instrument Serif', serif" }}>{spot.en}</p>
            <div className="flex gap-2 mt-7">
              <button onClick={() => setLiked(!liked)} className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm ${liked ? "bg-[#ff8a6b] text-white" : "bg-white/70"}`}><Heart size={15} fill={liked ? "white" : "none"} /> Reflect</button>
              <button onClick={() => setTab("tafsir")} className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm bg-white/70"><ScrollText size={15} /> Study</button>
              <button className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm bg-[#2a2540] text-[#f6f1ec]"><Share2 size={15} /> Share Card</button>
            </div>
          </div>
          <div className="rounded-[36px] p-6 bg-white/30 backdrop-blur-2xl border border-white/80 flex flex-col">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(STUDY) as SK[]).map((k) => {
                const I = STUDY[k].icon;
                return <button key={k} onClick={() => setTab(k)} className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium ${tab === k ? "bg-[#2a2540] text-white" : "bg-white/60"}`}><I size={13} />{STUDY[k].label}</button>;
              })}
            </div>
            <div className="mt-5 flex-1 rounded-3xl p-5" style={{ background: "linear-gradient(150deg,rgba(201,216,255,.5),rgba(255,201,181,.4))" }}>
              <p className="text-xs uppercase tracking-widest opacity-60">{S.label} · 28:{sel}</p>
              <p className="mt-3 text-[15px] leading-relaxed">{S.body}</p>
            </div>
            <p className="text-xs opacity-50 mt-3">Tap any verse below to move the spotlight.</p>
          </div>
        </section>

        {/* Page flow */}
        <section className="mt-6 rounded-[36px] p-4 bg-white/30 backdrop-blur-2xl border border-white/80 space-y-2">
          {VERSES.map((v) => (
            <div key={v.n} onClick={() => setSel(v.n)} className={`cursor-pointer rounded-[28px] px-7 py-5 grid grid-cols-[48px_1fr_40px] gap-5 items-start transition ${sel === v.n ? "bg-white/75 shadow-lg" : "hover:bg-white/45"}`}>
              <span className={`w-11 h-11 rounded-full grid place-items-center text-sm font-semibold ${sel === v.n ? "text-white" : "bg-white/70"}`} style={sel === v.n ? { background: "linear-gradient(120deg,#ff8a6b,#9b8cff)" } : {}}>{v.n}</span>
              <div>
                <p dir="rtl" lang="ar" className="text-[26px] text-right" style={{ fontFamily: "Amiri, serif", lineHeight: 2.05 }}>{v.ar}</p>
                <p className="mt-1 text-[15px] leading-relaxed opacity-80">{v.en}</p>
              </div>
              <button onClick={(e) => { e.stopPropagation(); toggle(v.n); }} className="w-10 h-10 rounded-full grid place-items-center hover:bg-white"><Bookmark size={16} fill={saved.includes(v.n) ? "#2a2540" : "none"} /></button>
            </div>
          ))}
        </section>

        <footer className="flex items-center justify-center gap-3 my-8">
          <button onClick={() => setPage(page - 1)} className="w-11 h-11 rounded-full grid place-items-center bg-white/60"><ChevronLeft size={18} /></button>
          <span className="px-5 py-2.5 rounded-full bg-white/60 text-sm">Page {page} of 604</span>
          <button onClick={() => setPage(page + 1)} className="w-11 h-11 rounded-full grid place-items-center bg-white/60"><ChevronRight size={18} /></button>
        </footer>
      </div>
    </div>
  );
}
