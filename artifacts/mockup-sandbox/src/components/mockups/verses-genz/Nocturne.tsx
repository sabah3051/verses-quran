import { useState } from "react";
import { BookOpen, List, Search, Bookmark, BookmarkCheck, Shuffle, ChevronDown, ChevronLeft, ChevronRight, Sprout, ScrollText, BookText, PlayCircle, Share2, Moon, Sparkles, X } from "lucide-react";

const VERSES = [
  { n: 22, ar: "وَلَمَّا تَوَجَّهَ تِلْقَآءَ مَدْيَنَ قَالَ عَسَىٰ رَبِّىٓ أَن يَهْدِيَنِى سَوَآءَ ٱلسَّبِيلِ", en: "As he made his way towards Midian, he said, \u201CI trust my Lord will guide me to the right way.\u201D" },
  { n: 23, ar: "وَلَمَّا وَرَدَ مَآءَ مَدْيَنَ وَجَدَ عَلَيْهِ أُمَّةً مِّنَ ٱلنَّاسِ يَسْقُونَ وَوَجَدَ مِن دُونِهِمُ ٱمْرَأَتَيْنِ تَذُودَانِ ۖ قَالَ مَا خَطْبُكُمَا ۖ قَالَتَا لَا نَسْقِى حَتَّىٰ يُصْدِرَ ٱلرِّعَآءُ ۖ وَأَبُونَا شَيْخٌ كَبِيرٌ", en: "When he arrived at the well of Midian, he found a group of people watering their herds. Apart from them, he noticed two women holding back their herd. He asked them, \u201CWhat is the matter?\u201D They replied, \u201CWe cannot water our animals until the other shepherds are done, for our father is a very old man.\u201D" },
  { n: 24, ar: "فَسَقَىٰ لَهُمَا ثُمَّ تَوَلَّىٰٓ إِلَى ٱلظِّلِّ فَقَالَ رَبِّ إِنِّى لِمَآ أَنزَلْتَ إِلَىَّ مِنْ خَيْرٍ فَقِيرٌ", en: "So he watered their herd for them, then withdrew to the shade and prayed, \u201CMy Lord! I am truly in desperate need of whatever provision You may have in store for me.\u201D" },
  { n: 25, ar: "فَجَآءَتْهُ إِحْدَىٰهُمَا تَمْشِى عَلَى ٱسْتِحْيَآءٍ قَالَتْ إِنَّ أَبِى يَدْعُوكَ لِيَجْزِيَكَ أَجْرَ مَا سَقَيْتَ لَنَا", en: "Then one of the two women came to him, walking bashfully. She said, \u201CMy father is inviting you so he may reward you for watering our animals.\u201D" },
];

const STUDY = [
  { k: "roots", label: "Word Roots", icon: Sprout, body: (n: number) => n === 24 ? "فَقِير — root ف ق ر (f-q-r): to be in need, poor. Adjective, masc. sing. Appears 12× in the Quran." : "سَبِيل — root س ب ل (s-b-l): way, path. Noun, masc. sing., genitive. Appears 176× in the Quran." },
  { k: "asbab", label: "Asbab al-Nuzul", icon: ScrollText, body: () => "Revealed in Makkah. Recounts Musa's flight from Egypt after the incident with the Egyptian, arriving alone and hungry at the wells of Midian." },
  { k: "tafsir", label: "Tafsir", icon: BookText, body: () => "Ibn Kathir notes Musa travelled eight nights with nothing but leaves to eat. His du'a is a model of humility — asking without specifying, trusting the Giver." },
  { k: "video", label: "Video Study", icon: PlayCircle, body: () => "\u201CThe Du'a of the Desperate\u201D — 14:32 · Musa at the well, explained in short-form chapters." },
];

const TRANSLATIONS = ["The Clear Quran — Dr. Mustafa Khattab", "Sahih International", "Abdel Haleem"];

export function Nocturne() {
  const [sel, setSel] = useState<number>(24);
  const [marks, setMarks] = useState<Set<number>>(new Set([24]));
  const [study, setStudy] = useState("roots");
  const [tr, setTr] = useState(0);
  const [trOpen, setTrOpen] = useState(false);
  const [nav, setNav] = useState("Mushaf");
  const [page, setPage] = useState(388);
  const [spin, setSpin] = useState(0);
  const [share, setShare] = useState(false);
  const v = VERSES.find((x) => x.n === sel)!;
  const S = STUDY.find((s) => s.k === study)!;

  const toggle = (n: number) => setMarks((m) => { const c = new Set(m); c.has(n) ? c.delete(n) : c.add(n); return c; });

  return (
    <div className="min-h-screen w-full relative overflow-hidden" style={{ background: "#0b0d17", color: "#e6e4f0", fontFamily: "'Geist', 'DM Sans', sans-serif" }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=DM+Sans:wght@400;500;700&family=Geist:wght@300;400;500;600&family=Instrument+Serif:ital@0;1&family=Geist+Mono&display=swap" />
      <div className="pointer-events-none absolute -top-40 left-1/3 w-[700px] h-[500px] rounded-full opacity-40" style={{ background: "radial-gradient(closest-side, #3b2f6b, transparent)" }} />
      <div className="pointer-events-none absolute top-[40%] -right-40 w-[600px] h-[600px] rounded-full opacity-25" style={{ background: "radial-gradient(closest-side, #1f5c5a, transparent)" }} />

      {/* top bar */}
      <header className="relative z-10 flex items-center justify-between px-10 pt-7">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg grid place-items-center" style={{ background: "linear-gradient(135deg,#e9c46a,#c77d5a)" }}><Moon className="w-4 h-4" style={{ color: "#0b0d17" }} /></div>
          <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: 28 }}>Verses</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <button onClick={() => setTrOpen(!trOpen)} className="flex items-center gap-2 px-4 py-2 rounded-full text-sm border" style={{ borderColor: "#ffffff1a", background: "#ffffff08" }}>
              <span className="text-[#8f8aa8]">Translation</span>{TRANSLATIONS[tr]}<ChevronDown className="w-4 h-4" />
            </button>
            {trOpen && <div className="absolute right-0 mt-2 w-80 rounded-2xl p-1.5 border z-30" style={{ background: "#151828f2", borderColor: "#ffffff1a", backdropFilter: "blur(20px)" }}>
              {TRANSLATIONS.map((t, i) => <button key={t} onClick={() => { setTr(i); setTrOpen(false); }} className="w-full text-left px-3 py-2 rounded-xl text-sm hover:bg-white/5" style={{ color: i === tr ? "#e9c46a" : undefined }}>{t}</button>)}
            </div>}
          </div>
          <button onClick={() => { setPage(Math.floor(Math.random() * 604) + 1); setSpin((s) => s + 1); }} className="flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium" style={{ background: "#e9c46a", color: "#0b0d17" }}>
            <Shuffle className="w-4 h-4 transition-transform duration-500" style={{ transform: `rotate(${spin * 180}deg)` }} />Random Page
          </button>
        </div>
      </header>

      <main className="relative z-10 grid grid-cols-[1fr_380px] gap-10 px-10 pt-10 pb-32 max-w-[1400px] mx-auto">
        <section>
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="text-xs tracking-[0.25em] uppercase text-[#8f8aa8]" style={{ fontFamily: "'Geist Mono', monospace" }}>Page {page} · Juz 20 · Verses 22–25</div>
              <h1 className="mt-2" style={{ fontFamily: "'Instrument Serif', serif", fontSize: 64, lineHeight: 1 }}>Al-Qasas <span className="italic text-[#8f8aa8]">— The Story</span></h1>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} className="w-10 h-10 rounded-full grid place-items-center border border-white/10 hover:bg-white/5"><ChevronLeft className="w-4 h-4" /></button>
              <button onClick={() => setPage((p) => Math.min(604, p + 1))} className="w-10 h-10 rounded-full grid place-items-center border border-white/10 hover:bg-white/5"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
          <div className="space-y-4">
            {VERSES.map((x) => {
              const on = x.n === sel;
              return (
                <article key={x.n} onClick={() => setSel(x.n)} className="group cursor-pointer rounded-3xl p-7 border transition-all duration-300"
                  style={{ borderColor: on ? "#e9c46a55" : "#ffffff0f", background: on ? "linear-gradient(180deg,#1b1a2e,#141628)" : "#ffffff05", boxShadow: on ? "0 20px 60px -20px #e9c46a33" : undefined }}>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs px-2.5 py-1 rounded-full" style={{ fontFamily: "'Geist Mono', monospace", background: on ? "#e9c46a22" : "#ffffff0a", color: on ? "#e9c46a" : "#8f8aa8" }}>28:{x.n}</span>
                    <button onClick={(e) => { e.stopPropagation(); toggle(x.n); }} className="w-9 h-9 rounded-full grid place-items-center hover:bg-white/5">
                      {marks.has(x.n) ? <BookmarkCheck className="w-4 h-4 text-[#e9c46a]" /> : <Bookmark className="w-4 h-4 text-[#8f8aa8]" />}
                    </button>
                  </div>
                  <p dir="rtl" lang="ar" className="text-right transition-colors" style={{ fontFamily: "'Amiri', serif", fontSize: 32, lineHeight: 2.1, color: on ? "#fbf3dc" : "#cfcbe0" }}>{x.ar} <span className="text-[#e9c46a] text-2xl">﴿{x.n}﴾</span></p>
                  <p className="mt-4 text-[17px] leading-relaxed" style={{ color: on ? "#d8d5e8" : "#8f8aa8" }}>{x.en}</p>
                  {on && <div className="mt-5 flex flex-wrap gap-2">
                    {STUDY.map((s) => <button key={s.k} onClick={(e) => { e.stopPropagation(); setStudy(s.k); }} className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm border transition"
                      style={{ borderColor: study === s.k ? "#7fd1c7" : "#ffffff1a", color: study === s.k ? "#7fd1c7" : "#cfcbe0", background: study === s.k ? "#7fd1c714" : "transparent" }}><s.icon className="w-3.5 h-3.5" />{s.label}</button>)}
                    <button onClick={(e) => { e.stopPropagation(); setShare(true); }} className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm text-[#e9c46a]"><Share2 className="w-3.5 h-3.5" />Share</button>
                  </div>}
                </article>
              );
            })}
          </div>
        </section>

        <aside className="sticky top-8 self-start space-y-5">
          <div className="rounded-3xl p-6 border" style={{ borderColor: "#7fd1c733", background: "#7fd1c70a" }}>
            <div className="flex items-center gap-2 text-sm text-[#7fd1c7]"><S.icon className="w-4 h-4" />{S.label} · 28:{sel}</div>
            <p className="mt-3 text-[15px] leading-relaxed text-[#d8d5e8]">{S.body(sel)}</p>
            <button className="mt-4 text-sm text-[#7fd1c7] flex items-center gap-1">Open deep study <ChevronRight className="w-4 h-4" /></button>
          </div>
          <div className="rounded-3xl p-7 relative overflow-hidden" style={{ background: "linear-gradient(150deg,#2a1f4d,#12343a)" }}>
            <Sparkles className="w-4 h-4 text-[#e9c46a]" />
            <p dir="rtl" lang="ar" className="mt-4 text-right" style={{ fontFamily: "'Amiri', serif", fontSize: 22, lineHeight: 2 }}>{v.ar.length > 90 ? v.ar.slice(0, 90) + "…" : v.ar}</p>
            <p className="mt-3 italic" style={{ fontFamily: "'Instrument Serif', serif", fontSize: 20, lineHeight: 1.35 }}>{v.en.length > 130 ? v.en.slice(0, 130) + "…" : v.en}</p>
            <div className="mt-5 flex items-center justify-between text-xs text-[#cfcbe0]" style={{ fontFamily: "'Geist Mono', monospace" }}><span>Al-Qasas 28:{sel}</span><span>verses.app</span></div>
            <button onClick={() => setShare(true)} className="mt-5 w-full py-2.5 rounded-full text-sm font-medium" style={{ background: "#fbf3dc", color: "#0b0d17" }}>Share this card</button>
          </div>
          <div className="text-xs text-[#8f8aa8]">{marks.size} saved on this page</div>
        </aside>
      </main>

      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-1 p-1.5 rounded-full border" style={{ background: "#151828cc", borderColor: "#ffffff1a", backdropFilter: "blur(20px)" }}>
        {[["Mushaf", BookOpen], ["Surahs", List], ["Search", Search], ["Saved", Bookmark]].map(([l, I]: any) => (
          <button key={l} onClick={() => setNav(l)} className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm transition" style={{ background: nav === l ? "#e9c46a" : "transparent", color: nav === l ? "#0b0d17" : "#cfcbe0" }}><I className="w-4 h-4" />{l}</button>
        ))}
      </nav>

      {share && <div className="fixed inset-0 z-40 grid place-items-center bg-black/60" onClick={() => setShare(false)}>
        <div className="rounded-3xl p-8 w-[420px]" style={{ background: "#151828" }} onClick={(e) => e.stopPropagation()}>
          <div className="flex justify-between items-center"><span style={{ fontFamily: "'Instrument Serif', serif", fontSize: 26 }}>Share 28:{sel}</span><button onClick={() => setShare(false)}><X className="w-5 h-5" /></button></div>
          <div className="mt-5 grid grid-cols-3 gap-2 text-sm">{["Story 9:16", "Square", "Copy text"].map((t) => <button key={t} onClick={() => setShare(false)} className="py-3 rounded-xl border border-white/10 hover:bg-white/5">{t}</button>)}</div>
        </div>
      </div>}
    </div>
  );
}
