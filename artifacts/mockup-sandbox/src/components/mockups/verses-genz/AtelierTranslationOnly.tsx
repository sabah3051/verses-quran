import { useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  BookText,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  Globe,
  History,
  Languages,
  Layers,
  List,
  Pause,
  Play,
  ScrollText,
  Search,
  Shuffle,
  Volume2,
} from "lucide-react";

const C = {
  bg: "#F3EEE4",
  paper: "#FBF8F1",
  ink: "#1E2A2B",
  mute: "#6B6A60",
  line: "#1E2A2B22",
  tomato: "#E2553A",
  sage: "#B9C7A4",
  butter: "#F2D57E",
  lilac: "#CFC3E6",
};

type LangKey = "en" | "en_sahih" | "ur" | "fr" | "es";

const LANGUAGES: { key: LangKey; label: string; badge: string; dir: "ltr" | "rtl"; surahMeaning: string }[] = [
  { key: "en", label: "English — The Clear Quran", badge: "English", dir: "ltr", surahMeaning: "The Stories" },
  { key: "en_sahih", label: "English — Sahih International", badge: "English", dir: "ltr", surahMeaning: "The Stories" },
  { key: "ur", label: "Urdu — Fateh Muhammad Jalandhry", badge: "اردو", dir: "rtl", surahMeaning: "قصص" },
  { key: "fr", label: "French — Muhammad Hamidullah", badge: "Français", dir: "ltr", surahMeaning: "Le Récit" },
  { key: "es", label: "Spanish — Raúl González Bórnez", badge: "Español", dir: "ltr", surahMeaning: "El Relato" },
];

interface VerseItem {
  n: number;
  ar: string;
  translations: Record<LangKey, string>;
  tafsirTitle: string;
  tafsir: string;
  context: string;
  words: [string, string, string, string][];
}

const VERSES: VerseItem[] = [
  {
    n: 22,
    ar: "وَلَمَّا تَوَجَّهَ تِلْقَآءَ مَدْيَنَ قَالَ عَسَىٰ رَبِّىٓ أَن يَهْدِيَنِى سَوَآءَ ٱلسَّبِيلِ",
    translations: {
      en: "As he made his way towards Midian, he said, \u201CI trust my Lord will guide me to the right way.\u201D",
      en_sahih: "And when he directed himself toward Madyan, he said, \u201CPerhaps my Lord will guide me to the sound way.\u201D",
      ur: "اور جب مدین کی طرف متوجہ ہوئے تو کہنے لگے امید ہے کہ میرا پروردگار مجھے سیدھا رستہ دکھائے",
      fr: "Et lorsqu'il se dirigea vers Madyan, il dit : « Il se peut que mon Seigneur me guide sur la voie droite. »",
      es: "Y cuando se dirigió hacia Madián, dijo: «Quizá mi Señor me guíe por el camino recto.»",
    },
    tafsirTitle: "Tafsir Ibn Kathir · 28:22",
    tafsir:
      "Having left Egypt in haste without provisions, mount, or guide, Musa turned toward Midian — an eight-day journey across unfamiliar terrain. His immediate recourse was hope in his Lord's guidance: 'Perhaps my Lord will guide me to the sound way.' Scholars note that he paired action (setting out) with quiet trust in God.",
    context:
      "Musa had just escaped Pharaoh's council after an advisor warned him that the chiefs were conspiring against his life. Alone on the desert road, his first recorded words are a prayer for direction rather than comfort.",
    words: [
      ["تَوَجَّهَ", "tawajjaha", "directed himself", "VERB · ROOT و ج ه"],
      ["مَدْيَنَ", "madyana", "Midian", "PROPER NOUN"],
      ["يَهْدِيَنِى", "yahdiyanī", "guide me", "VERB · ROOT ه د ي"],
      ["ٱلسَّبِيلِ", "al-sabīli", "the way", "NOUN · ROOT س ب ل"],
    ],
  },
  {
    n: 23,
    ar: "وَلَمَّا وَرَدَ مَآءَ مَدْيَنَ وَجَدَ عَلَيْهِ أُمَّةً مِّنَ ٱلنَّاسِ يَسْقُونَ وَوَجَدَ مِن دُونِهِمُ ٱمْرَأَتَيْنِ تَذُودَانِ ۖ قَالَ مَا خَطْبُكُمَا ۖ قَالَتَا لَا نَسْقِى حَتَّىٰ يُصْدِرَ ٱلرِّعَآءُ ۖ وَأَبُونَا شَيْخٌ كَبِيرٌ",
    translations: {
      en: "When he arrived at the well of Midian, he found a group of people watering their herds. Apart from them, he noticed two women holding back their herd. He asked them, \u201CWhat is the matter?\u201D They replied, \u201CWe cannot water our animals until the other shepherds are done, for our father is a very old man.\u201D",
      en_sahih: "And when he came to the well of Madyan, he found there a crowd of people watering their flocks, and he found aside from them two women driving back their flocks. He said, \u201CWhat is your circumstance?\u201D They said, \u201CWe do not water until the shepherds dispatch their flocks; and our father is an old man.\u201D",
      ur: "اور جب مدین کے پانی کے مقام پر پہنچے تو دیکھا کہ وہاں لوگوں کی ایک جماعت اپنے جانوروں کو پانی پلا رہی ہے اور ان کے علاوہ دو عورتیں اپنے جانوروں کو روکے کھڑی ہیں، پوچھا تمہارا کیا معاملہ ہے؟ بولیں کہ جب تک چرواہے اپنے جانوروں کو لے کر نہ چلے جائیں ہم پانی نہیں پلا سکتیں اور ہمارے والد بہت بوڑھے ہیں",
      fr: "Et quand il fut arrivé au point d'eau de Madyan, il y trouva un attroupement de gens abreuvant leurs bêtes, et il trouva aussi deux femmes se tenant à l'écart et retenant leurs bêtes. Il dit : « Que voulez-vous ? » Elles dirent : « Nous n'abreuvons que quand les bergers seront partis ; et notre père est fort âgé. »",
      es: "Y cuando llegó al agua de Madián, encontró allí a un grupo de gente dando de beber a sus rebaños, y aparte de ellos vio a dos mujeres que retenían los suyos. Dijo: «¿Cuál es vuestro asunto?» Dijeron: «No damos de beber hasta que los pastores se retiran, y nuestro padre es un anciano.»",
    },
    tafsirTitle: "Tafsir Ibn Kathir · 28:23",
    tafsir:
      "Even in exhaustion after days of travel, Musa noticed those pushed to the margins of the crowd. His brief question — 'What is your circumstance?' — opened the door to dignified assistance without intrusion. The two women explained concisely why they were waiting: modesty before the crowd and their father's advanced age.",
    context:
      "Classical exegetes remark on the moral clarity of the scene: Musa did not wait to be asked, nor did he expect anything in return.",
    words: [
      ["وَرَدَ", "warada", "arrived at water", "VERB · ROOT و ر د"],
      ["أُمَّةً", "ummatan", "a crowd", "NOUN · ROOT ا م م"],
      ["تَذُودَانِ", "tadhūdāni", "holding back", "VERB · ROOT ذ و د"],
      ["خَطْبُكُمَا", "khaṭbukumā", "your matter", "NOUN · DUAL"],
    ],
  },
  {
    n: 24,
    ar: "فَسَقَىٰ لَهُمَا ثُمَّ تَوَلَّىٰٓ إِلَى ٱلظِّلِّ فَقَالَ رَبِّ إِنِّى لِمَآ أَنزَلْتَ إِلَىَّ مِنْ خَيْرٍ فَقِيرٌ",
    translations: {
      en: "So he watered their herd for them, then withdrew to the shade and prayed, \u201CMy Lord! I am truly in desperate need of whatever provision You may have in store for me.\u201D",
      en_sahih: "So he watered their flocks for them; then he went back to the shade and said, \u201CMy Lord, indeed I am, for whatever good You would send down to me, in need.\u201D",
      ur: "پس موسیٰ نے ان کے جانوروں کو پانی پلا دیا پھر سائے کی طرف ہٹ گئے اور دعا کی کہ اے میرے پروردگار! تو جو بھی بھلائی میری طرف نازل فرمائے میں اس کا محتاج ہوں",
      fr: "Il abreuva leurs bêtes pour elles, puis retourna à l'ombre et dit : « Seigneur, j'ai grand besoin du bien que Tu feras descendre vers moi. »",
      es: "Así que dio de beber a sus rebaños; luego se retiró a la sombra y dijo: «¡Señor mío! En verdad estoy necesitado de cualquier bien que hagas descender sobre mí.»",
    },
    tafsirTitle: "Tafsir Ibn Kathir · 28:24",
    tafsir:
      "Ibn Abbas and other early commentators report that Musa had not eaten for days and sat beneath an acacia tree in complete humility. Rather than demanding a specific outcome, he placed his vulnerability before God — calling himself 'faqir' (utterly in need) of whatever good His Lord sends down. That open-handed supplication became one of the most cherished prayers in Islamic spirituality.",
    context:
      "Immediately after serving others without seeking payment, Musa withdrew quietly to the shade and turned solely to God. Relief arrived in the very next verse.",
    words: [
      ["فَسَقَىٰ", "fasaqā", "so he watered", "VERB · ROOT س ق ي"],
      ["ٱلظِّلِّ", "al-ẓilli", "the shade", "NOUN · ROOT ظ ل ل"],
      ["خَيْرٍ", "khayrin", "good / provision", "NOUN"],
      ["فَقِيرٌ", "faqīrun", "in need", "ADJ · ROOT ف ق ر"],
    ],
  },
  {
    n: 25,
    ar: "فَجَآءَتْهُ إِحْدَىٰهُمَا تَمْشِى عَلَى ٱسْتِحْيَآءٍ قَالَتْ إِنَّ أَبِى يَدْعُوكَ لِيَجْزِيَكَ أَجْرَ مَا سَقَيْتَ لَنَا",
    translations: {
      en: "Then one of the two women came to him, walking bashfully. She said, \u201CMy father is inviting you so he may reward you for watering our animals.\u201D",
      en_sahih: "Then one of the two women came to him walking with shyness. She said, \u201CIndeed, my father invites you that he may reward you for having watered for us.\u201D",
      ur: "پھر ان دونوں میں سے ایک عورت شرماتی ہوئی ان کے پاس آئی اور کہنے لگی کہ میرے والد آپ کو بلاتے ہیں تاکہ آپ نے جو ہمارے جانوروں کو پانی پلایا ہے اس کی اجرت آپ کو دیں",
      fr: "Puis l'une des deux femmes vint à lui, d'une démarche timide, et lui dit : « Mon père t'appelle pour te rétribuer d'avoir abreuvé nos bêtes. »",
      es: "Entonces una de las dos mujeres vino a él caminando con pudor y dijo: «Mi padre te invita para recompensarte por haber dado de beber a nuestros rebaños.»",
    },
    tafsirTitle: "Tafsir Ibn Kathir · 28:25",
    tafsir:
      "The answer to Musa's prayer arrived swiftly and with grace. Umar ibn al-Khattab praised the dignified modesty described by 'walking with shyness.' Through this single invitation, Musa gained shelter, livelihood, a noble family, and ten years of quiet preparation before receiving prophethood.",
    context:
      "A direct continuation of 28:24 — illustrating how sincere service and humble supplication open unexpected doors.",
    words: [
      ["فَجَآءَتْهُ", "fajā'athu", "then she came", "VERB · FEM"],
      ["ٱسْتِحْيَآءٍ", "istiḥyā'in", "shyness / modesty", "NOUN · ROOT ح ي ي"],
      ["يَدْعُوكَ", "yadʿūka", "invites you", "VERB · ROOT د ع و"],
      ["أَجْرَ", "ajra", "reward", "NOUN · ROOT ا ج ر"],
    ],
  },
];

export function AtelierTranslationOnly() {
  const [lang, setLang] = useState<LangKey>("en");
  const [langOpen, setLangOpen] = useState(false);
  const [showArabic, setShowArabic] = useState(true); // Default: Arabic + Translation!
  const [page, setPage] = useState(388);
  const [spin, setSpin] = useState(0);
  const [saved, setSaved] = useState<number[]>([24]);
  const [highlighted, setHighlighted] = useState<number | null>(null);
  const [tafsirVerse, setTafsirVerse] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  const activeLang = LANGUAGES.find((l) => l.key === lang)!;
  const serif = { fontFamily: "'Instrument Serif', serif" };

  const toggleSave = (n: number) =>
    setSaved((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]));

  const handleVerseClick = (n: number) => {
    // Highlight the clicked verse immediately, then navigate to its Tafsir page
    setHighlighted(n);
    window.setTimeout(() => {
      setTafsirVerse(n);
    }, 260);
  };

  const activeTafsir = tafsirVerse ? VERSES.find((v) => v.n === tafsirVerse) ?? null : null;

  return (
    <div
      className="min-h-screen"
      style={{ background: C.bg, color: C.ink, fontFamily: "'Bricolage Grotesque', sans-serif" }}
    >
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Bricolage+Grotesque:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&family=Noto+Nastaliq+Urdu:wght@400;600&display=swap"
      />

      {/* Atelier Header */}
      <header
        className="flex flex-wrap items-center justify-between gap-4 px-6 md:px-10 py-5 border-b sticky top-0 z-30"
        style={{ borderColor: C.line, background: `${C.bg}EE`, backdropFilter: "blur(8px)" }}
      >
        <div className="flex items-baseline gap-2.5">
          <button
            type="button"
            onClick={() => setTafsirVerse(null)}
            className="text-4xl leading-none"
            style={serif}
          >
            Verses
          </button>
          <span
            className="text-[10px] uppercase tracking-[0.2em]"
            style={{ color: C.mute, fontFamily: "JetBrains Mono" }}
          >
            {activeTafsir ? `TAFSIR · 28:${activeTafsir.n}` : `ISSUE NO. ${page}`}
          </span>
        </div>

        <nav
          className="flex gap-1 p-1 rounded-full border"
          style={{ borderColor: C.line, background: C.paper }}
        >
          {[
            ["Mushaf", BookOpen],
            ["Surahs", List],
            ["Search", Search],
            ["Saved", Bookmark],
          ].map(([l, Icon]: any) => {
            const active = l === "Mushaf";
            return (
              <button
                key={l}
                type="button"
                onClick={() => setTafsirVerse(null)}
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition"
                style={active ? { background: C.ink, color: C.paper } : { color: C.ink }}
              >
                <Icon size={15} />
                {l}
                {l === "Saved" && (
                  <span
                    className="text-[10px] px-1.5 rounded-full"
                    style={{ background: C.tomato, color: C.paper }}
                  >
                    {saved.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => {
            setTafsirVerse(null);
            setHighlighted(null);
            setPage(1 + Math.floor(Math.random() * 604));
            setSpin((s) => s + 1);
          }}
          className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5"
          style={{ background: C.tomato, color: C.paper }}
        >
          <Shuffle size={15} style={{ transform: `rotate(${spin * 180}deg)`, transition: "transform .5s" }} />
          Random Page
        </button>
      </header>

      {/* VIEW 2: TAFSIR PAGE (navigated to when user clicks any verse) */}
      {activeTafsir ? (
        <main className="mx-auto max-w-4xl px-6 md:px-10 py-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <button
              type="button"
              onClick={() => setTafsirVerse(null)}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium border transition hover:-translate-y-0.5"
              style={{ borderColor: C.ink, background: C.paper, color: C.ink }}
            >
              <ArrowLeft size={14} /> Back to Translation Reading View (Page {page})
            </button>
            <span
              className="text-[11px] uppercase tracking-[0.18em] px-3 py-1 rounded-full"
              style={{ background: C.butter, color: C.ink, fontFamily: "JetBrains Mono" }}
            >
              Highlighted Verse 28:{activeTafsir.n}
            </span>
          </div>

          {/* Verse Hero */}
          <article
            className="rounded-3xl border p-7 md:p-9"
            style={{ background: C.paper, borderColor: C.ink }}
          >
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <div
                  className="text-[11px] uppercase tracking-[0.2em]"
                  style={{ color: C.tomato, fontFamily: "JetBrains Mono" }}
                >
                  Surah Al-Qasas · Verse 28:{activeTafsir.n}
                </div>
                <h1 className="text-4xl md:text-5xl mt-1" style={serif}>
                  Al-Qasas <span style={{ color: C.mute }}>28:{activeTafsir.n}</span>
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition"
                  style={{ background: playing ? C.tomato : C.ink, color: C.paper }}
                >
                  {playing ? <Pause size={13} /> : <Volume2 size={13} />}
                  {playing ? "Pause Ayah" : "Listen Ayah"}
                </button>
                <button
                  type="button"
                  onClick={() => toggleSave(activeTafsir.n)}
                  className="w-9 h-9 rounded-full border flex items-center justify-center"
                  style={{ borderColor: C.line, color: saved.includes(activeTafsir.n) ? C.tomato : C.ink }}
                >
                  {saved.includes(activeTafsir.n) ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                </button>
              </div>
            </div>

            <p
              dir={activeLang.dir}
              className="text-2xl md:text-[26px] leading-[1.65]"
              style={{
                color: C.ink,
                fontFamily: activeLang.key === "ur" ? "'Noto Nastaliq Urdu', serif" : undefined,
              }}
            >
              {activeTafsir.translations[lang]}
            </p>

            <div className="mt-5 pt-5 border-t" style={{ borderColor: C.line }}>
              <p
                dir="rtl"
                lang="ar"
                className="text-3xl md:text-[34px] text-right"
                style={{ fontFamily: "Amiri", lineHeight: 2.05, color: C.ink }}
              >
                {activeTafsir.ar}{" "}
                <span className="text-2xl" style={{ color: C.tomato }}>
                  ﴿{activeTafsir.n}﴾
                </span>
              </p>
            </div>
          </article>

          {/* Primary Tafsir */}
          <section
            className="mt-6 rounded-3xl border p-7"
            style={{ background: C.paper, borderColor: C.line }}
          >
            <div
              className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em]"
              style={{ color: C.tomato, fontFamily: "JetBrains Mono" }}
            >
              <BookText size={13} /> Classical Commentary
            </div>
            <h2 className="text-3xl mt-1" style={serif}>
              {activeTafsir.tafsirTitle}
            </h2>
            <p className="mt-3 text-[16px] leading-[1.8]" style={{ color: "#2D3637" }}>
              {activeTafsir.tafsir}
            </p>
          </section>

          {/* Historical Context + Word Morphology preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
            <section
              className="rounded-3xl border p-6"
              style={{ background: "#EFE7D6", borderColor: C.line }}
            >
              <div
                className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em]"
                style={{ color: C.ink, fontFamily: "JetBrains Mono" }}
              >
                <History size={13} /> Historical Context
              </div>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: "#2D3637" }}>
                {activeTafsir.context}
              </p>
            </section>

            <section
              className="rounded-3xl border p-6"
              style={{ background: C.paper, borderColor: C.line }}
            >
              <div
                className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] mb-3"
                style={{ color: C.ink, fontFamily: "JetBrains Mono" }}
              >
                <Layers size={13} /> Key Arabic Roots
              </div>
              <div className="space-y-2">
                {activeTafsir.words.map(([ar, tr, gloss, pos]) => (
                  <div
                    key={ar}
                    className="flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2"
                    style={{ borderColor: C.line, background: C.bg }}
                  >
                    <div>
                      <div className="text-xs font-semibold">{gloss}</div>
                      <div
                        className="text-[10px] uppercase tracking-wider"
                        style={{ color: C.tomato, fontFamily: "JetBrains Mono" }}
                      >
                        {tr} · {pos}
                      </div>
                    </div>
                    <div dir="rtl" lang="ar" className="text-xl" style={{ fontFamily: "Amiri" }}>
                      {ar}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      ) : (
        /* VIEW 1: DEFAULT TRANSLATION-ONLY READING INTERFACE */
        <div className="mx-auto max-w-[1040px] px-6 md:px-10 pt-7 pb-14">
          {/* Sage Surah Masthead */}
          <section className="pb-6 border-b" style={{ borderColor: C.line }}>
            <div
              className="rounded-3xl px-6 md:px-8 py-6 border flex flex-wrap items-center justify-between gap-6"
              style={{ background: C.sage, borderColor: C.ink }}
            >
              <div className="min-w-0">
                <div
                  className="text-[11px] uppercase tracking-[0.18em]"
                  style={{ fontFamily: "JetBrains Mono", color: C.ink }}
                >
                  Surah 28 · Makki · 88 verses · Reading View
                </div>
                <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <h1 className="text-5xl md:text-7xl leading-none" style={serif}>
                    Al-Qasas
                  </h1>
                  <span
                    className="text-2xl md:text-3xl italic"
                    style={{ ...serif, color: C.ink, opacity: 0.78 }}
                  >
                    {activeLang.surahMeaning}
                  </span>
                </div>

                {/* Language & Mode Controls */}
                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  {/* Language Selector */}
                  <div className="relative z-20 inline-block">
                    <button
                      type="button"
                      onClick={() => setLangOpen(!langOpen)}
                      className="flex items-center gap-2 text-xs font-medium border rounded-full px-4 py-2 transition hover:bg-black/5"
                      style={{ borderColor: C.ink, background: C.paper, color: C.ink }}
                    >
                      <Globe size={13} style={{ color: C.tomato }} />
                      {activeLang.label}
                      <ChevronDown size={13} style={{ color: C.mute }} />
                    </button>
                    {langOpen && (
                      <div
                        className="absolute left-0 mt-2 w-72 rounded-2xl border p-1.5 z-30 shadow-xl"
                        style={{ background: C.paper, borderColor: C.line }}
                      >
                        {LANGUAGES.map((l) => (
                          <button
                            key={l.key}
                            type="button"
                            onClick={() => {
                              setLang(l.key);
                              setLangOpen(false);
                            }}
                            className="flex items-center justify-between w-full text-left text-xs px-3 py-2 rounded-xl transition hover:bg-black/5"
                            style={lang === l.key ? { background: "#EFE7D6", fontWeight: 600 } : {}}
                          >
                            <span>{l.label}</span>
                            <span
                              className="text-[10px] uppercase"
                              style={{ color: C.mute, fontFamily: "JetBrains Mono" }}
                            >
                              {l.badge}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Reading Mode Toggle: Arabic + Translation (default, left) vs Translation Only (right) */}
                  <div
                    className="inline-flex items-center rounded-full p-0.5 border"
                    style={{ borderColor: C.ink, background: C.paper }}
                  >
                    <button
                      type="button"
                      onClick={() => setShowArabic(true)}
                      className="px-3.5 py-1.5 rounded-full text-xs font-medium transition flex items-center gap-1.5"
                      style={showArabic ? { background: C.ink, color: C.paper } : { color: C.ink }}
                    >
                      <Languages size={12} /> Arabic + Translation
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowArabic(false)}
                      className="px-3.5 py-1.5 rounded-full text-xs font-medium transition"
                      style={!showArabic ? { background: C.ink, color: C.paper } : { color: C.ink }}
                    >
                      Translation Only
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-5 ml-auto">
                <div className="h-12 w-px hidden sm:block" style={{ background: `${C.ink}33` }} />
                <div className="text-right">
                  <div
                    className="text-[10px] uppercase tracking-[0.18em]"
                    style={{ color: C.ink, opacity: 0.7, fontFamily: "JetBrains Mono" }}
                  >
                    Default View
                  </div>
                  <div className="text-2xl italic mt-0.5" style={serif}>
                    {showArabic ? "Bilingual Study" : `${activeLang.badge} Edition`}
                  </div>
                </div>
              </div>
            </div>

            {/* Quiet Folio Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 px-2 pt-4">
              <div className="flex flex-wrap items-center gap-x-7 gap-y-2">
                {[
                  ["JUZ", "20"],
                  ["PAGE", `${page} / 604`],
                  ["VERSES", "28:22 – 28:25"],
                ].map(([label, value]) => (
                  <span key={label} className="flex items-baseline gap-2">
                    <span
                      className="text-[10px] uppercase tracking-[0.18em]"
                      style={{ color: C.mute, fontFamily: "JetBrains Mono" }}
                    >
                      {label}
                    </span>
                    <span
                      className="text-sm tabular-nums"
                      style={{ color: C.ink, fontFamily: "JetBrains Mono" }}
                    >
                      {value}
                    </span>
                  </span>
                ))}
              </div>
              <span
                className="text-[11px] uppercase tracking-[0.16em]"
                style={{ color: C.tomato, fontFamily: "JetBrains Mono" }}
              >
                Click any verse to open Tafsir →
              </span>
            </div>
          </section>

          {/* Clean Translation-Only Reading Sheet */}
          <section
            className="mt-8 rounded-3xl border overflow-hidden"
            style={{ background: C.paper, borderColor: C.line }}
          >
            <div
              className="flex justify-between items-center px-7 md:px-10 py-4 border-b text-[11px] uppercase tracking-[0.2em]"
              style={{ borderColor: C.line, color: C.mute, fontFamily: "JetBrains Mono" }}
            >
              <span>Surah Al-Qasas · {activeLang.badge}</span>
              <span>Tap a verse to highlight &amp; view Tafsir</span>
            </div>

            <div>
              {VERSES.map((v) => {
                const isHl = highlighted === v.n;
                const isSaved = saved.includes(v.n);
                return (
                  <article
                    key={v.n}
                    onClick={() => handleVerseClick(v.n)}
                    className={`group relative grid grid-cols-12 border-b cursor-pointer transition-all hover:bg-[#EFE7D6]/60 ${
                      showArabic
                        ? "gap-4 md:gap-6 px-7 md:px-10 py-7"
                        : "gap-3 md:gap-4 px-6 md:px-8 py-3.5 items-start"
                    }`}
                    style={{
                      borderColor: C.line,
                      background: isHl ? "#EFE7D6" : undefined,
                    }}
                  >
                    {/* Active Highlight Accent Rail */}
                    <span
                      className="absolute left-0 top-0 bottom-0 w-1 transition-opacity"
                      style={{
                        background: C.tomato,
                        opacity: isHl ? 1 : 0,
                      }}
                    />

                    {/* Verse Number & Borderless Bookmark */}
                    <div
                      className={`col-span-2 sm:col-span-1 flex items-center ${
                        showArabic ? "flex-col gap-2 pt-0.5" : "gap-1.5 pt-0.5 justify-center"
                      }`}
                    >
                      <span
                        className={`leading-none transition-colors group-hover:text-[#E2553A] ${
                          showArabic ? "text-3xl md:text-4xl" : "text-2xl md:text-[26px]"
                        }`}
                        style={{ ...serif, color: isHl ? C.tomato : C.ink }}
                      >
                        {v.n}
                      </span>
                      <button
                        type="button"
                        aria-label={isSaved ? "Remove bookmark" : "Bookmark verse"}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSave(v.n);
                        }}
                        className="w-7 h-7 flex items-center justify-center transition hover:-translate-y-0.5"
                        style={{ color: isSaved ? C.tomato : C.mute }}
                      >
                        {isSaved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                      </button>
                    </div>

                    {/* Flowing Translated Text (with optional Arabic toggle) */}
                    <div className="col-span-10 sm:col-span-11">
                      {showArabic && (
                        <p
                          dir="rtl"
                          lang="ar"
                          className="text-[32px] md:text-[36px] text-right mb-3"
                          style={{ fontFamily: "Amiri", lineHeight: 2.1, color: C.ink }}
                        >
                          {v.ar}{" "}
                          <span className="text-2xl" style={{ color: C.tomato }}>
                            ﴿{v.n}﴾
                          </span>
                        </p>
                      )}

                      <div className={showArabic ? "" : "flex items-start justify-between gap-4"}>
                        <p
                          dir={activeLang.dir}
                          className={
                            activeLang.key === "ur"
                              ? showArabic
                                ? "text-2xl leading-[2.3]"
                                : "text-xl leading-[2.0]"
                              : showArabic
                                ? "text-[21px] md:text-[23px] leading-[1.72]"
                                : "text-[18px] md:text-[19px] leading-[1.52]"
                          }
                          style={{
                            color: C.ink,
                            fontFamily:
                              activeLang.key === "ur" ? "'Noto Nastaliq Urdu', serif" : undefined,
                          }}
                        >
                          {v.translations[lang]}
                        </p>

                        {!showArabic && (
                          <span
                            className="shrink-0 mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full transition-all opacity-0 group-hover:opacity-100"
                            style={{
                              background: isHl ? C.tomato : C.ink,
                              color: C.paper,
                              opacity: isHl ? 1 : undefined,
                            }}
                          >
                            <ScrollText size={11} />
                            {isHl ? "Opening…" : "Tafsir"}
                            <ArrowUpRight size={11} />
                          </span>
                        )}
                      </div>

                      {/* Quiet Hover / Highlight Tafsir Cue (Bilingual mode) */}
                      {showArabic && (
                        <div className="mt-3.5 flex items-center justify-between">
                          <span
                            className="text-[11px] uppercase tracking-[0.16em]"
                            style={{ color: C.mute, fontFamily: "JetBrains Mono" }}
                          >
                            Al-Qasas · 28:{v.n}
                          </span>
                          <span
                            className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1 rounded-full transition-all opacity-0 group-hover:opacity-100"
                            style={{
                              background: isHl ? C.tomato : C.ink,
                              color: C.paper,
                              opacity: isHl ? 1 : undefined,
                            }}
                          >
                            <ScrollText size={12} />
                            {isHl ? "Opening Tafsir…" : "Read Tafsir"}
                            <ArrowUpRight size={12} />
                          </span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default AtelierTranslationOnly;
