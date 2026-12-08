import { useState } from "react";
import { BookOpen, List, Search, Bookmark, BookmarkCheck, Shuffle, ChevronDown, Layers, ScrollText, BookText, PlayCircle, Clock, MessageCircle, BookOpenCheck, Share2, X, Copy } from "lucide-react";

const C = { bg: "#F3EEE4", paper: "#FBF8F1", ink: "#1E2A2B", mute: "#6B6A60", line: "#1E2A2B22", tomato: "#E2553A", sage: "#B9C7A4", butter: "#F2D57E", lilac: "#CFC3E6" };

const VERSES = [
  { n: 22, ar: "وَلَمَّا تَوَجَّهَ تِلْقَآءَ مَدْيَنَ قَالَ عَسَىٰ رَبِّىٓ أَن يَهْدِيَنِى سَوَآءَ ٱلسَّبِيلِ", en: "As he made his way towards Midian, he said, \u201CI trust my Lord will guide me to the right way.\u201D",
    words: [["تَوَجَّهَ", "tawajjaha", "he turned towards", "Verb · Form V · root و ج ه"], ["مَدْيَنَ", "madyana", "Midian", "Proper noun · genitive"], ["يَهْدِيَنِى", "yahdiyanī", "guide me", "Verb · imperfect · root ه د ي"], ["ٱلسَّبِيلِ", "al-sabīli", "the way", "Noun · genitive · root س ب ل"]],
    ctx: "Musa has just fled Egypt after the death of an Egyptian. Alone, with no provisions and no map, his first recorded words on the road are a prayer for direction — not for safety." },
  { n: 23, ar: "وَلَمَّا وَرَدَ مَآءَ مَدْيَنَ وَجَدَ عَلَيْهِ أُمَّةً مِّنَ ٱلنَّاسِ يَسْقُونَ وَوَجَدَ مِن دُونِهِمُ ٱمْرَأَتَيْنِ تَذُودَانِ ۖ قَالَ مَا خَطْبُكُمَا ۖ قَالَتَا لَا نَسْقِى حَتَّىٰ يُصْدِرَ ٱلرِّعَآءُ ۖ وَأَبُونَا شَيْخٌ كَبِيرٌ", en: "When he arrived at the well of Midian, he found a group of people watering their herds. Apart from them, he noticed two women holding back their herd. He asked them, \u201CWhat is the matter?\u201D They replied, \u201CWe cannot water our animals until the other shepherds are done, for our father is a very old man.\u201D",
    words: [["وَرَدَ", "warada", "he arrived (at water)", "Verb · perfect · root و ر د"], ["أُمَّةً", "ummatan", "a group", "Noun · accusative · root ا م م"], ["تَذُودَانِ", "tadhūdāni", "holding back", "Verb · dual · root ذ و د"], ["خَطْبُكُمَا", "khaṭbukumā", "your matter", "Noun + dual pronoun"]],
    ctx: "Exhausted after an ~8-day journey, Musa still notices who is being left out at the well. Classical commentators highlight his chivalry before his own hunger." },
  { n: 24, ar: "فَسَقَىٰ لَهُمَا ثُمَّ تَوَلَّىٰٓ إِلَى ٱلظِّلِّ فَقَالَ رَبِّ إِنِّى لِمَآ أَنزَلْتَ إِلَىَّ مِنْ خَيْرٍ فَقِيرٌ", en: "So he watered their herd for them, then withdrew to the shade and prayed, \u201CMy Lord! I am truly in desperate need of whatever provision You may have in store for me.\u201D",
    words: [["فَسَقَىٰ", "fasaqā", "so he watered", "Verb · perfect · root س ق ي"], ["ٱلظِّلِّ", "al-ẓilli", "the shade", "Noun · genitive · root ظ ل ل"], ["خَيْرٍ", "khayrin", "good / provision", "Noun · indefinite"], ["فَقِيرٌ", "faqīrun", "in need", "Adjective · root ف ق ر"]],
    ctx: "One of the most-quoted duas of need. Ibn Kathir notes Musa asked for nothing specific — he left the shape of the answer to God. The answer walks up in the next verse." },
  { n: 25, ar: "فَجَآءَتْهُ إِحْدَىٰهُمَا تَمْشِى عَلَى ٱسْتِحْيَآءٍ قَالَتْ إِنَّ أَبِى يَدْعُوكَ لِيَجْزِيَكَ أَجْرَ مَا سَقَيْتَ لَنَا", en: "Then one of the two women came to him, walking bashfully. She said, \u201CMy father is inviting you so he may reward you for watering our animals.\u201D",
    words: [["فَجَآءَتْهُ", "fajā'athu", "then she came to him", "Verb · perfect · fem."], ["ٱسْتِحْيَآءٍ", "istiḥyā'in", "bashfulness", "Verbal noun · Form X · root ح ي ي"], ["يَدْعُوكَ", "yadʿūka", "invites you", "Verb · imperfect · root د ع و"], ["أَجْرَ", "ajra", "reward", "Noun · accusative · root ا ج ر"]],
    ctx: "The immediate answer to 28:24. This invitation leads to work, marriage, and a decade in Midian — the setting that prepares Musa for the burning bush." },
];

const TABS = [["morph", "Morphology", Layers], ["ctx", "Context", ScrollText], ["tafsir", "Tafsir", BookText], ["video", "Videos", PlayCircle]] as const;

export function Atelier() {
  const [sel, setSel] = useState(24);
  const [saved, setSaved] = useState<number[]>([24]);
  const [tab, setTab] = useState<string>("morph");
  const [nav, setNav] = useState("Mushaf");
  const [page, setPage] = useState(388);
  const [spin, setSpin] = useState(0);
  const [trOpen, setTrOpen] = useState(false);
  const [tr, setTr] = useState("The Clear Quran — Dr. Mustafa Khattab");
  const [activeAction, setActiveAction] = useState<{ kind: "reflect" | "share"; verse: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const v = VERSES.find((x) => x.n === sel)!;
  const toggle = (n: number) => setSaved((s) => (s.includes(n) ? s.filter((x) => x !== n) : [...s, n]));
  const serif = { fontFamily: "'Instrument Serif', serif" };
  const shareText = (x: (typeof VERSES)[number]) => `${x.ar}\n\n${x.en}\n\nSurah Al-Qasas · 28:${x.n} — Verses`;
  const copyShareCard = async (x: (typeof VERSES)[number]) => {
    try {
      await navigator.clipboard.writeText(shareText(x));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen" style={{ background: C.bg, color: C.ink, fontFamily: "'Bricolage Grotesque', sans-serif" }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Bricolage+Grotesque:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap" />
      <header className="flex flex-wrap items-center justify-between gap-4 px-6 md:px-10 py-5 border-b" style={{ borderColor: C.line }}>
        <div className="flex items-baseline gap-2"><span className="text-4xl" style={serif}>Verses</span><span className="text-[10px] uppercase tracking-[0.2em]" style={{ color: C.mute, fontFamily: "JetBrains Mono" }}>issue no. {page}</span></div>
        <nav className="flex gap-1 p-1 rounded-full border" style={{ borderColor: C.line, background: C.paper }}>
          {[["Mushaf", BookOpen], ["Surahs", List], ["Search", Search], ["Saved", Bookmark]].map(([l, I]: any) => (
            <button key={l} onClick={() => setNav(l)} className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition" style={nav === l ? { background: C.ink, color: C.paper } : {}}>
              <I size={15} />{l}{l === "Saved" && <span className="text-[10px] px-1.5 rounded-full" style={{ background: C.tomato, color: C.paper }}>{saved.length}</span>}
            </button>))}
        </nav>
        <button onClick={() => { setPage(1 + Math.floor(Math.random() * 604)); setSpin((s) => s + 1); }} className="flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition hover:-translate-y-0.5" style={{ background: C.tomato, color: C.paper }}>
          <Shuffle size={16} style={{ transform: `rotate(${spin * 180}deg)`, transition: "transform .5s" }} />
          Random Page
        </button>
      </header>

      <section className="px-6 md:px-10 pt-7">
        <div className="pb-6 border-b" style={{ borderColor: C.line }}>
          <div className="rounded-3xl px-5 md:px-7 py-5 border flex flex-wrap items-center justify-between gap-x-8 gap-y-5" style={{ background: C.sage, borderColor: C.ink }}>
            <div className="min-w-0">
              <div className="text-[11px] uppercase tracking-[0.18em]" style={{ fontFamily: "JetBrains Mono", color: C.ink }}>
                Surah 28 · Makki · 88 verses
              </div>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h1 className="text-6xl md:text-7xl leading-none" style={serif}>Al-Qasas</h1>
                <span className="text-2xl md:text-3xl italic" style={{ ...serif, color: C.ink, opacity: 0.78 }}>The Story</span>
              </div>
              <div className="relative z-20 mt-4 inline-block">
                <button onClick={() => setTrOpen(!trOpen)} className="flex items-center gap-2 text-sm border rounded-full px-4 py-2 transition hover:bg-black/5" style={{ borderColor: C.ink, background: C.paper }}>
                  {tr}<ChevronDown size={14} style={{ color: C.mute }} />
                </button>
                {trOpen && <div className="absolute left-0 mt-2 w-80 max-w-[calc(100vw-4rem)] rounded-2xl border p-2 z-30 shadow-lg" style={{ background: C.paper, borderColor: C.line }}>
                  {["The Clear Quran — Dr. Mustafa Khattab", "Saheeh International", "Abdel Haleem"].map((t) => <button key={t} onClick={() => { setTr(t); setTrOpen(false); }} className="block w-full text-left text-sm px-3 py-2 rounded-xl hover:bg-black/5">{t}</button>)}
                </div>}
              </div>
            </div>
            <div className="flex items-center gap-5 md:gap-7 ml-auto">
              <div className="h-12 w-px hidden sm:block" style={{ background: `${C.ink}33` }} />
              <div dir="rtl" lang="ar" className="text-5xl md:text-6xl leading-none" style={{ fontFamily: "Amiri", color: C.ink }}>القصص</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-2 px-2 pt-4">
            {[
              ["JUZ", "20"],
              ["PAGE", String(page)],
              ["HIZB", "39"],
            ].map(([label, value]) => (
              <span key={label} className="flex items-baseline gap-2">
                <span className="text-[10px] uppercase tracking-[0.18em]" style={{ color: C.mute, fontFamily: "JetBrains Mono" }}>{label}</span>
                <span className="text-sm tabular-nums" style={{ color: C.ink, fontFamily: "JetBrains Mono" }}>{value}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      <main className="grid grid-cols-12 gap-6 px-10 py-8">
        <div className="col-span-8 rounded-3xl border" style={{ background: C.paper, borderColor: C.line }}>
          <div className="flex justify-between px-8 py-4 border-b text-[11px] uppercase tracking-[0.2em]" style={{ borderColor: C.line, color: C.mute, fontFamily: "JetBrains Mono" }}><span>28:22 — 28:25</span><span>Tap a verse to study</span></div>
          {VERSES.map((x) => {
            const on = x.n === sel, b = saved.includes(x.n);
            return (
              <article key={x.n} onClick={() => setSel(x.n)} className="grid grid-cols-12 gap-6 px-8 py-7 border-b cursor-pointer transition" style={{ borderColor: C.line, background: on ? "#EFE7D6" : "transparent" }}>
                <div className="col-span-1 flex flex-col items-center gap-3">
                  <span className="text-4xl" style={{ ...serif, color: on ? C.tomato : C.ink }}>{x.n}</span>
                  <button aria-label={b ? `Remove verse 28:${x.n} from saved` : `Save verse 28:${x.n}`} onClick={(e) => { e.stopPropagation(); toggle(x.n); }} className="w-9 h-9 flex items-center justify-center transition hover:-translate-y-0.5" style={{ color: b ? C.tomato : C.ink }}>
                    {b ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                  </button>
                </div>
                <div className="col-span-11">
                  <p dir="rtl" lang="ar" className="text-[36px] md:text-[38px] text-right" style={{ fontFamily: "Amiri", lineHeight: 2.15 }}>{x.ar} <span className="text-2xl" style={{ color: C.tomato }}>﴿{x.n}﴾</span></p>
                  <p className="mt-3.5 text-[19px] md:text-[20px] leading-[1.7] max-w-2xl" style={{ color: "#2D3637" }}>{x.en}</p>
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    <button
                      onClick={(e) => { e.stopPropagation(); setSel(x.n); setActiveAction({ kind: "reflect", verse: x.n }); }}
                      className="flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border transition hover:-translate-y-0.5"
                      style={{ borderColor: on ? C.ink : C.line, background: on ? C.butter : "transparent", color: on ? C.ink : C.mute }}
                    ><MessageCircle size={11} />Reflect</button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setSel(x.n); setTab("morph"); setActiveAction(null); }}
                      className="flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border transition hover:-translate-y-0.5"
                      style={{ borderColor: on ? C.ink : C.line, background: on ? C.sage : "transparent", color: on ? C.ink : C.mute }}
                    ><BookOpenCheck size={11} />Study</button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setSel(x.n); setCopied(false); setActiveAction({ kind: "share", verse: x.n }); }}
                      className="flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border transition hover:-translate-y-0.5"
                      style={{ borderColor: on ? C.ink : C.line, background: on ? C.lilac : "transparent", color: on ? C.ink : C.mute }}
                    ><Share2 size={11} />Share card</button>
                  </div>
                </div>
              </article>);
          })}
        </div>

        <aside className="col-span-4 sticky top-6 self-start rounded-3xl border overflow-hidden" style={{ borderColor: C.ink, background: C.paper }}>
          <div className="p-6 border-b" style={{ borderColor: C.line, background: C.ink, color: C.paper }}>
            <div className="text-[10px] uppercase tracking-[0.2em] opacity-70" style={{ fontFamily: "JetBrains Mono" }}>Study drawer</div>
            <div className="text-4xl mt-1" style={serif}>Verse 28:{v.n}</div>
          </div>
          <div className="flex border-b" style={{ borderColor: C.line }}>
            {TABS.map(([k, l, I]) => <button key={k} onClick={() => setTab(k)} className="flex-1 flex flex-col items-center gap-1 py-3 text-[11px] font-medium" style={{ borderBottom: tab === k ? `3px solid ${C.tomato}` : "3px solid transparent" }}><I size={16} />{l}</button>)}
          </div>
          <div className="p-6 space-y-3 min-h-[380px]">
            {tab === "morph" && v.words.map(([a, t, g, m]) => (
              <div key={a} className="rounded-2xl border p-4 flex justify-between items-center" style={{ borderColor: C.line }}>
                <div><div className="font-semibold">{g}</div><div className="text-xs italic" style={{ color: C.mute }}>{t}</div><div className="text-[10px] mt-1 uppercase tracking-wider" style={{ fontFamily: "JetBrains Mono", color: C.tomato }}>{m}</div></div>
                <div dir="rtl" lang="ar" className="text-3xl" style={{ fontFamily: "Amiri" }}>{a}</div>
              </div>))}
            {tab === "ctx" && <><span className="text-xs px-3 py-1 rounded-full" style={{ background: C.sage }}>Asbab al-Nuzul · Narrative</span><p className="text-2xl leading-snug" style={serif}>{v.ctx}</p></>}
            {tab === "tafsir" && <><span className="text-xs px-3 py-1 rounded-full" style={{ background: C.lilac }}>Ibn Kathir · abridged</span><p className="leading-relaxed">{v.ctx} Scholars draw from this passage lessons on humility, trust in God, and acting rightly even when depleted.</p></>}
            {tab === "video" && ["The Dua of Musa — 6 min", "Midian, explained — 11 min", "Surah Al-Qasas in 15 min"].map((t, i) => (
              <div key={t} className="flex gap-3 items-center rounded-2xl border p-3" style={{ borderColor: C.line }}>
                <div className="w-20 h-14 rounded-xl flex items-center justify-center" style={{ background: [C.tomato, C.sage, C.butter][i] }}><PlayCircle size={22} /></div>
                <div><div className="text-sm font-medium">{t}</div><div className="text-xs flex items-center gap-1" style={{ color: C.mute }}><Clock size={11} />Study series</div></div>
              </div>))}
          </div>
        </aside>
      </main>

      {activeAction && (() => {
        const actionVerse = VERSES.find((x) => x.n === activeAction.verse)!;
        const isReflect = activeAction.kind === "reflect";
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(20, 29, 29, .48)", backdropFilter: "blur(5px)" }}
            onClick={() => setActiveAction(null)}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="verse-action-title"
              className="w-full max-w-xl overflow-hidden rounded-[2rem] border shadow-2xl"
              style={{ background: C.paper, color: C.ink, borderColor: C.ink }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 p-6 border-b" style={{ borderColor: C.line, background: isReflect ? C.sage : C.lilac }}>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em]" style={{ fontFamily: "JetBrains Mono" }}>{isReflect ? "A moment to reflect" : "A shareable verse card"}</p>
                  <h2 id="verse-action-title" className="text-4xl mt-1" style={serif}>Al-Qasas · 28:{actionVerse.n}</h2>
                </div>
                <button aria-label="Close" onClick={() => setActiveAction(null)} className="w-9 h-9 rounded-full border flex items-center justify-center" style={{ borderColor: C.ink, background: C.paper }}><X size={16} /></button>
              </div>
              <div className="p-6 md:p-8">
                <p dir="rtl" lang="ar" className="text-3xl md:text-4xl text-right leading-[1.9]" style={{ fontFamily: "Amiri" }}>{actionVerse.ar}</p>
                <p className="mt-4 text-lg leading-relaxed" style={{ color: "#3A4344" }}>{actionVerse.en}</p>
                {isReflect ? (
                  <div className="mt-6 rounded-2xl border p-5" style={{ borderColor: C.line, background: C.bg }}>
                    <p className="text-xs uppercase tracking-[0.16em]" style={{ fontFamily: "JetBrains Mono", color: C.tomato }}>Take this with you</p>
                    <p className="mt-2 text-xl leading-snug" style={serif}>{actionVerse.ctx}</p>
                    <label className="block mt-5 text-sm font-semibold" htmlFor="reflection-note">Your reflection</label>
                    <textarea id="reflection-note" rows={3} placeholder="What stands out to you in this verse?" className="mt-2 w-full resize-y rounded-xl border bg-transparent p-3 text-sm outline-none focus:ring-2" style={{ borderColor: C.line }} />
                  </div>
                ) : (
                  <div className="mt-6 rounded-2xl border p-4 flex items-center justify-between gap-4" style={{ borderColor: C.line, background: C.bg }}>
                    <span className="text-xs uppercase tracking-[0.16em]" style={{ fontFamily: "JetBrains Mono" }}>Verses · Page {page}</span>
                    <button onClick={() => void copyShareCard(actionVerse)} className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold" style={{ background: C.ink, color: C.paper }}>
                      <Copy size={14} />{copied ? "Copied" : "Copy verse"}
                    </button>
                  </div>
                )}
              </div>
            </section>
          </div>
        );
      })()}
    </div>
  );
}
