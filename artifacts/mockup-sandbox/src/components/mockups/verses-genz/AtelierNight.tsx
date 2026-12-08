import { useState } from "react";
import { BookOpen, Bookmark, BookmarkCheck, ChevronDown, ChevronLeft, ChevronRight, Clock3, Flame, Layers, List, Search, Shuffle, ScrollText, BookText, PlayCircle, Moon, Sun } from "lucide-react";

const verses = [
  {
    n: 22,
    ar: "وَلَمَّا تَوَجَّهَ تِلْقَآءَ مَدْيَنَ قَالَ عَسَىٰ رَبِّىٓ أَن يَهْدِيَنِى سَوَآءَ ٱلسَّبِيلِ",
    en: "As he made his way towards Midian, he said, “I trust my Lord will guide me to the right way.”",
    words: [["تَوَجَّهَ", "tawajjaha", "he turned towards", "Verb · Form V · root و ج ه"], ["مَدْيَنَ", "madyana", "Midian", "Proper noun · genitive"], ["يَهْدِيَنِى", "yahdiyanī", "guide me", "Verb · imperfect · root ه د ي"], ["ٱلسَّبِيلِ", "al-sabīli", "the way", "Noun · genitive · root س ب ل"]],
    ctx: "Musa has just fled Egypt. Alone, with no provisions and no map, his first recorded words on the road are a prayer for direction — not for safety.",
  },
  {
    n: 23,
    ar: "وَلَمَّا وَرَدَ مَآءَ مَدْيَنَ وَجَدَ عَلَيْهِ أُمَّةً مِّنَ ٱلنَّاسِ يَسْقُونَ وَوَجَدَ مِن دُونِهِمُ ٱمْرَأَتَيْنِ تَذُودَانِ",
    en: "When he arrived at the well of Midian, he found a group of people watering their herds. Apart from them, he noticed two women holding back their herd.",
    words: [["وَرَدَ", "warada", "he arrived (at water)", "Verb · perfect · root و ر د"], ["أُمَّةً", "ummatan", "a group", "Noun · accusative · root ا م م"], ["تَذُودَانِ", "tadhūdāni", "holding back", "Verb · dual · root ذ و د"], ["خَطْبُكُمَا", "khaṭbukumā", "your matter", "Noun + dual pronoun"]],
    ctx: "Exhausted after a long journey, Musa still notices who is being left out at the well. Classical commentators highlight his care before his own hunger.",
  },
  {
    n: 24,
    ar: "فَسَقَىٰ لَهُمَا ثُمَّ تَوَلَّىٰٓ إِلَى ٱلظِّلِّ فَقَالَ رَبِّ إِنِّى لِمَآ أَنزَلْتَ إِلَىَّ مِنْ خَيْرٍ فَقِيرٌ",
    en: "So he watered their herd for them, then withdrew to the shade and prayed, “My Lord! I am truly in need of whatever good You may have in store for me.”",
    words: [["فَسَقَىٰ", "fasaqā", "so he watered", "Verb · perfect · root س ق ي"], ["ٱلظِّلِّ", "al-ẓilli", "the shade", "Noun · genitive · root ظ ل ل"], ["خَيْرٍ", "khayrin", "good / provision", "Noun · indefinite"], ["فَقِيرٌ", "faqīrun", "in need", "Adjective · root ف ق ر"]],
    ctx: "One of the most-quoted duas of need. Musa asks for nothing specific — he leaves the shape of the answer to God. The answer walks up in the next verse.",
  },
  {
    n: 25,
    ar: "فَجَآءَتْهُ إِحْدَىٰهُمَا تَمْشِى عَلَى ٱسْتِحْيَآءٍ قَالَتْ إِنَّ أَبِى يَدْعُوكَ",
    en: "Then one of the two women came to him, walking bashfully. She said, “My father is inviting you so he may reward you for watering our animals.”",
    words: [["فَجَآءَتْهُ", "fajā'athu", "then she came to him", "Verb · perfect · fem."], ["ٱسْتِحْيَآءٍ", "istiḥyā'in", "bashfulness", "Verbal noun · Form X"], ["يَدْعُوكَ", "yadʿūka", "invites you", "Verb · imperfect · root د ع و"], ["أَجْرَ", "ajra", "reward", "Noun · accusative · root ا ج ر"]],
    ctx: "The immediate answer to 28:24. This invitation leads to work, marriage, and a decade in Midian — the setting that prepares Musa for the burning bush.",
  },
];
const tabs = [["morph", "Morphology", Layers], ["ctx", "Context", ScrollText], ["tafsir", "Tafsir", BookText], ["video", "Listen", PlayCircle]] as const;
const translations = ["The Clear Quran — Dr. Mustafa Khattab", "Saheeh International", "Abdel Haleem"];

export function AtelierNight() {
  const [selected, setSelected] = useState(24);
  const [saved, setSaved] = useState<number[]>([24]);
  const [tab, setTab] = useState("morph");
  const [nav, setNav] = useState("Mushaf");
  const [page, setPage] = useState(388);
  const [translation, setTranslation] = useState(translations[0]);
  const [translationOpen, setTranslationOpen] = useState(false);
  const [shuffle, setShuffle] = useState(0);
  const [night, setNight] = useState(true);
  const verse = verses.find((item) => item.n === selected) ?? verses[2];
  const palette = night
    ? { bg: "#191716", panel: "#211e1b", raised: "#292521", ink: "#f2e8d8", muted: "#aa9d8c", line: "#66584966", gold: "#d8ad68", rust: "#b76d4f", soft: "#3b3028", selected: "#302820" }
    : { bg: "#eee5d8", panel: "#f8f1e6", raised: "#e7dac7", ink: "#33271f", muted: "#79695b", line: "#59433342", gold: "#9c6a31", rust: "#a34e38", soft: "#e4d2b7", selected: "#eee2d1" };
  const serif = { fontFamily: "'Instrument Serif', Georgia, serif" };
  const mono = { fontFamily: "'JetBrains Mono', monospace" };
  const border = `1px solid ${palette.line}`;
  const toggleSaved = (n: number) => setSaved((old) => old.includes(n) ? old.filter((x) => x !== n) : [...old, n]);

  return (
    <div className="min-h-screen" style={{ background: palette.bg, color: palette.ink, fontFamily: "'Bricolage Grotesque', sans-serif", transition: "background .25s, color .25s" }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Bricolage+Grotesque:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap" />
      <header className="flex flex-wrap items-center justify-between gap-4 px-6 md:px-10 py-4" style={{ borderBottom: border }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ color: palette.gold, border: `1px solid ${palette.gold}77` }}><BookOpen size={17} /></div>
          <div className="flex items-baseline gap-2"><span className="text-3xl md:text-4xl" style={serif}>Verses</span><span className="hidden sm:block text-[9px] uppercase tracking-[.2em]" style={{ ...mono, color: palette.muted }}>night edition · {page}</span></div>
        </div>
        <nav className="flex gap-1 p-1 rounded-full" style={{ border, background: palette.panel }}>
          {([["Mushaf", BookOpen], ["Surahs", List], ["Search", Search], ["Saved", Bookmark]] as const).map(([label, Icon]) => (
            <button key={label} onClick={() => setNav(label)} className="flex items-center gap-2 px-3 md:px-4 py-2 rounded-full text-xs md:text-sm transition-colors" style={{ background: nav === label ? palette.gold : "transparent", color: nav === label ? "#241b14" : palette.muted }}>
              <Icon size={14} />{label}{label === "Saved" && <span className="text-[10px]">{saved.length}</span>}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2 ml-auto md:ml-0">
          <div className="relative">
            <button onClick={() => setTranslationOpen(!translationOpen)} className="flex items-center gap-2 text-xs md:text-sm px-3 py-2 rounded-full" style={{ border, background: palette.panel, color: palette.ink }}>
              <span className="max-w-[170px] truncate">{translation.split(" — ")[0]}</span><ChevronDown size={13} />
            </button>
            {translationOpen && <div className="absolute right-0 mt-2 w-64 rounded-xl p-1 z-20 shadow-xl" style={{ border, background: palette.panel }}>
              {translations.map((item) => <button key={item} onClick={() => { setTranslation(item); setTranslationOpen(false); }} className="block w-full text-left text-xs px-3 py-2.5 rounded-lg" style={{ color: item === translation ? palette.gold : palette.ink }}>{item}</button>)}
            </div>}
          </div>
          <button aria-label="Toggle reading palette" onClick={() => setNight(!night)} className="w-9 h-9 rounded-full flex items-center justify-center" style={{ border, color: palette.gold, background: palette.panel }}>{night ? <Sun size={15} /> : <Moon size={15} />}</button>
        </div>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-12 gap-3 px-6 md:px-10 pt-5">
        <div className="md:col-span-5 rounded-2xl p-5 md:p-6 relative overflow-hidden" style={{ background: palette.soft, border }}>
          <div className="text-[9px] uppercase tracking-[.22em]" style={{ ...mono, color: palette.gold }}>Tonight’s reading · Surah 28</div>
          <div className="text-6xl mt-1 leading-none" style={serif}>Al-Qasas</div>
          <div className="text-xl italic mt-0.5" style={serif}>The Story</div>
          <div dir="rtl" lang="ar" className="absolute right-5 top-4 text-5xl opacity-70" style={{ fontFamily: "Amiri", color: palette.gold }}>القصص</div>
          <div className="flex gap-2 mt-4">{["Makki · 88 ayat", "Juz 20", `Page ${page}`].map((item) => <span key={item} className="text-[10px] px-2.5 py-1 rounded-full" style={{ border, color: palette.muted }}>{item}</span>)}</div>
        </div>
        <button onClick={() => { setPage(1 + Math.floor(Math.random() * 604)); setShuffle((s) => s + 1); }} className="md:col-span-3 rounded-2xl p-5 text-left relative overflow-hidden" style={{ background: palette.rust, color: "#f6e9d5", border: `1px solid ${palette.rust}` }}>
          <Shuffle size={20} style={{ transform: `rotate(${shuffle * 180}deg)`, transition: "transform .5s" }} />
          <div className="text-4xl mt-3 leading-[.95]" style={serif}>A page<br /><i>at random</i></div>
          <div className="text-xs mt-2 opacity-80">Let the book choose tonight.</div>
        </button>
        <div className="md:col-span-4 grid grid-cols-2 md:grid-cols-1 gap-3">
          <div className="rounded-2xl p-4 flex items-center gap-3" style={{ border, background: palette.panel }}>
            <Flame size={23} style={{ color: palette.rust }} /><div><div className="text-2xl leading-none" style={serif}>17 evenings</div><div className="text-[10px] mt-1" style={{ color: palette.muted }}>412 verses · 23 saved this month</div></div>
          </div>
          <div className="rounded-2xl p-4 flex items-center justify-between" style={{ border, background: palette.panel }}>
            <div><div className="text-[9px] uppercase tracking-[.18em]" style={{ ...mono, color: palette.muted }}>Turn the page</div><div className="text-xl mt-1" style={serif}>Page {page} <span className="text-sm" style={{ color: palette.muted }}>/ 604</span></div></div>
            <div className="flex gap-1.5">
              <button aria-label="Previous page" onClick={() => setPage((p) => Math.max(1, p - 1))} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ border, color: palette.gold }}><ChevronLeft size={15} /></button>
              <button aria-label="Next page" onClick={() => setPage((p) => Math.min(604, p + 1))} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ border, color: palette.gold }}><ChevronRight size={15} /></button>
            </div>
          </div>
        </div>
      </section>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-4 px-6 md:px-10 py-5">
        <section className="lg:col-span-8 rounded-2xl overflow-hidden" style={{ border, background: palette.panel }}>
          <div className="flex justify-between px-5 md:px-7 py-3 text-[9px] uppercase tracking-[.18em]" style={{ ...mono, borderBottom: border, color: palette.muted }}><span>Al-Qasas · 22—25</span><span>Select an ayah to linger</span></div>
          {verses.map((item) => {
            const active = item.n === selected;
            const isSaved = saved.includes(item.n);
            return <article key={item.n} onClick={() => setSelected(item.n)} className="grid grid-cols-[42px_1fr] md:grid-cols-[52px_1fr] gap-3 md:gap-5 px-4 md:px-7 py-4 md:py-5 cursor-pointer transition-colors" style={{ borderBottom: border, background: active ? palette.selected : "transparent" }}>
              <div className="flex flex-col items-center gap-2 pt-1">
                <span className="text-3xl" style={{ ...serif, color: active ? palette.gold : palette.muted }}>{item.n}</span>
                <button aria-label={isSaved ? "Remove bookmark" : "Save verse"} onClick={(event) => { event.stopPropagation(); toggleSaved(item.n); }} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ border, background: isSaved ? palette.gold : "transparent", color: isSaved ? "#241b14" : palette.muted }}>
                  {isSaved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                </button>
              </div>
              <div>
                <p dir="rtl" lang="ar" className="text-[25px] md:text-[29px] text-right" style={{ fontFamily: "Amiri", lineHeight: 1.9 }}>{item.ar} <span className="text-lg" style={{ color: palette.gold }}>۞</span></p>
                <p className="mt-1 text-sm md:text-[15px] leading-relaxed max-w-2xl" style={{ color: palette.ink, opacity: .84 }}>{item.en}</p>
                {active && <div className="flex flex-wrap gap-2 mt-3">{tabs.map(([key, label, Icon]) => <button key={key} onClick={(event) => { event.stopPropagation(); setTab(key); }} className="flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-full" style={{ border: `1px solid ${tab === key ? palette.gold : palette.line}`, color: tab === key ? palette.gold : palette.muted }}><Icon size={12} />{label}</button>)}</div>}
              </div>
            </article>;
          })}
        </section>

        <aside className="lg:col-span-4 self-start rounded-2xl overflow-hidden" style={{ border, background: palette.panel }}>
          <div className="p-5" style={{ background: palette.soft, borderBottom: border }}>
            <div className="text-[9px] uppercase tracking-[.2em]" style={{ ...mono, color: palette.gold }}>The study table</div>
            <div className="text-4xl mt-1" style={serif}>28:{verse.n}</div>
            <div className="text-[10px] mt-1" style={{ color: palette.muted }}>A little more room to understand.</div>
          </div>
          <div className="grid grid-cols-4" style={{ borderBottom: border }}>
            {tabs.map(([key, label, Icon]) => <button key={key} onClick={() => setTab(key)} className="flex flex-col items-center gap-1.5 py-3 text-[9px]" style={{ color: tab === key ? palette.gold : palette.muted, borderBottom: `2px solid ${tab === key ? palette.gold : "transparent"}` }}><Icon size={15} />{label}</button>)}
          </div>
          <div className="p-4 space-y-2 min-h-[270px]">
            {tab === "morph" && verse.words.map(([arabic, latin, meaning, detail]) => <div key={arabic} className="rounded-xl p-3 flex justify-between items-center gap-3" style={{ border, background: palette.raised }}>
              <div><div className="text-sm font-semibold">{meaning}</div><div className="text-xs italic mt-0.5" style={{ color: palette.muted }}>{latin}</div><div className="text-[9px] mt-1 uppercase tracking-wide" style={{ ...mono, color: palette.gold }}>{detail}</div></div>
              <div dir="rtl" lang="ar" className="text-3xl shrink-0" style={{ fontFamily: "Amiri" }}>{arabic}</div>
            </div>)}
            {tab === "ctx" && <div className="pt-2"><span className="text-[9px] uppercase tracking-widest px-2.5 py-1 rounded-full" style={{ background: palette.soft, color: palette.gold }}>Narrative · Midian</span><p className="text-[21px] leading-snug mt-4" style={serif}>{verse.ctx}</p></div>}
            {tab === "tafsir" && <div className="pt-2"><span className="text-[9px] uppercase tracking-widest px-2.5 py-1 rounded-full" style={{ background: palette.soft, color: palette.gold }}>Ibn Kathir · abridged</span><p className="text-sm leading-relaxed mt-4" style={{ color: palette.ink, opacity: .85 }}>{verse.ctx} Scholars draw from this passage lessons on humility, trust in God, and acting rightly even when depleted.</p></div>}
            {tab === "video" && ["The dua of Musa · 6 min", "Midian, explained · 11 min", "Al-Qasas in 15 min"].map((title, index) => <button key={title} className="w-full text-left flex gap-3 items-center rounded-xl p-3" style={{ border, background: palette.raised }}>
              <span className="w-12 h-11 rounded-lg flex items-center justify-center" style={{ background: index === 0 ? palette.rust : palette.soft, color: palette.gold }}><PlayCircle size={19} /></span><span><span className="block text-xs">{title}</span><span className="flex items-center gap-1 text-[10px] mt-1" style={{ color: palette.muted }}><Clock3 size={10} />Listen & reflect</span></span>
            </button>)}
          </div>
          <div className="px-4 py-3 flex items-center justify-between text-[9px] uppercase tracking-widest" style={{ borderTop: border, color: palette.muted }}><span>{translation}</span><span>Stillness · 4 min</span></div>
        </aside>
      </main>
      <footer className="px-6 md:px-10 pb-5 flex justify-between text-[9px] uppercase tracking-[.18em]" style={{ ...mono, color: palette.muted }}><span>A quiet place for the words to settle</span><span>28 · The Stories</span></footer>
    </div>
  );
}
