import { useMemo, useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Library,
  Pause,
  Repeat,
  ScrollText,
  Search,
  ShieldCheck,
  Volume2,
} from "lucide-react";
import { useRecitation } from "@/lib/recitation";
import { ErrorState } from "@/components/shell";
import { MangoldMasthead } from "@/components/mangold-masthead";

interface PropheticRecitation {
  id: string;
  title: string;
  arabicTitle: string;
  surahNumber: number;
  verseKey: string;
  mushafPage: number;
  timingCategory: string;
  whenToRecite: string;
  repetitions: string;
  summary: string;
  narrator: string;
  collection: string;
  reference: string;
  sunnahUrl: string;
  quranComUrl: string;
  grading: string;
  gradingAuthority: string;
  hadithEnglish: string;
  hadithArabic: string;
  isnadArabic: string;
  matnArabic: string;
}

interface PropheticRecitationsResponse {
  total: number;
  categories: string[];
  sources: { name: string; description: string; url: string }[];
  items: PropheticRecitation[];
}

function formatSalawat(text: string) {
  return text.replace(/\(\s*ﷺ\s*\)/g, "(peace and blessings be upon him)").replace(/ﷺ/g, "(peace and blessings be upon him)");
}

function RecitationCard({ item }: { item: PropheticRecitation }) {
  const [showChain, setShowChain] = useState(false);
  const [showFullHadith, setShowFullHadith] = useState(false);
  const recitation = useRecitation();

  const ayahNum = Number(item.verseKey.split(":")[1] || 1);
  const isPlayingThis =
    recitation.isPlaying &&
    recitation.track?.mode === "ayah" &&
    recitation.track.verseKey === item.verseKey;

  const isSahih = /sahih/i.test(item.grading);

  return (
    <article
      data-testid={`card-sunnah-${item.id}`}
      className="rounded-3xl border border-[#1E2A2B]/15 bg-[#FBF8F1] overflow-hidden page-shadow flex flex-col"
    >
      {/* Top Meta Bar */}
      <div className="px-6 py-3.5 border-b border-[#1E2A2B]/10 bg-[#F3EEE4]/65 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono uppercase tracking-wider bg-[#1E2A2B] text-[#FBF8F1]">
            <Clock className="h-3 w-3" /> {item.timingCategory}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[#F2D57E] text-[#1E2A2B] border border-[#1E2A2B]/15">
            <Repeat className="h-3 w-3" /> {item.repetitions}
          </span>
        </div>

        <span
          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono border"
          style={{
            background: isSahih ? "#B9C7A4" : "#CFC3E6",
            borderColor: "#1E2A2B26",
            color: "#1E2A2B",
          }}
        >
          <ShieldCheck className="h-3 w-3" /> {item.grading}
        </span>
      </div>

      {/* Main Content */}
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#8F5A6E]">
              Surah {item.surahNumber} · Verse {item.verseKey} · Page {item.mushafPage}
            </p>
            <h2 className="font-display text-3xl leading-tight text-[#1E2A2B] mt-1">
              {item.title}
            </h2>
          </div>
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic text-2xl md:text-[26px] leading-snug text-[#1E2A2B]/90 shrink-0"
          >
            {item.arabicTitle}
          </p>
        </div>

        {/* When & Frequency Summary */}
        <div className="mt-4 rounded-2xl bg-[#EFE7D6]/75 border border-[#1E2A2B]/10 px-4 py-3 text-sm text-[#1E2A2B]">
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs font-mono text-[#6B6A60] mb-1.5">
            <span>
              <strong className="text-[#1E2A2B]">When:</strong> {item.whenToRecite}
            </span>
            <span>
              <strong className="text-[#1E2A2B]">Count:</strong> {item.repetitions}
            </span>
          </div>
          <p className="leading-relaxed text-[#2D3637]">{formatSalawat(item.summary)}</p>
        </div>

        {/* Verbatim Hadith Excerpt + Expandable Full Text & Arabic Isnad */}
        <div className="mt-4 rounded-2xl border border-[#1E2A2B]/15 bg-[#FBF8F1] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-[#6B6A60]">
            <span>{item.reference}</span>
            <span>Narrator: {item.narrator}</span>
          </div>

          <blockquote className="mt-2.5 text-sm leading-relaxed text-[#1E2A2B] italic border-l-2 border-[#8F5A6E] pl-3.5">
            {(() => {
              const cleaned = formatSalawat(item.hadithEnglish);
              return showFullHadith || cleaned.length <= 290
                ? cleaned
                : `${cleaned.slice(0, 290).trim()}…`;
            })()}
          </blockquote>

          {item.hadithEnglish.length > 290 && (
            <button
              type="button"
              onClick={() => setShowFullHadith((s) => !s)}
              className="mt-2 text-xs font-mono text-[#8F5A6E] hover:underline"
            >
              {showFullHadith ? "Show less" : "Read full verbatim hadith"}
            </button>
          )}

          {/* Toggle Chain of Narration (Isnad) & Arabic Text */}
          <div className="mt-3 pt-3 border-t border-[#1E2A2B]/10">
            <button
              type="button"
              data-testid={`button-chain-${item.id}`}
              onClick={() => setShowChain((s) => !s)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E2A2B] hover:text-[#8F5A6E] transition-colors"
            >
              <ScrollText className="h-3.5 w-3.5 text-[#8F5A6E]" />
              {showChain ? "Hide Arabic Text & Chain of Narration (Isnad)" : "View Arabic Text & Chain of Narration (Isnad)"}
              {showChain ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>

            {showChain && (
              <div className="mt-3 space-y-3 rounded-2xl bg-[#F3EEE4]/80 border border-[#1E2A2B]/10 p-4">
                {item.isnadArabic && (
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#8F5A6E] mb-1">
                      Chain of Narration (Isnad — الإسناد)
                    </div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-xl leading-[2.0] text-[#1E2A2B]"
                    >
                      {item.isnadArabic}
                    </p>
                  </div>
                )}

                {item.matnArabic && (
                  <div className="pt-2.5 border-t border-[#1E2A2B]/10">
                    <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#6B6A60] mb-1">
                      Arabic Hadith Text (Matn — المتن)
                    </div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-xl leading-[2.0] text-[#1E2A2B]"
                    >
                      {item.matnArabic}
                    </p>
                  </div>
                )}

                <div className="pt-2.5 border-t border-[#1E2A2B]/10 text-xs text-[#6B6A60]">
                  <strong className="text-[#1E2A2B]">Scholarly Verification:</strong>{" "}
                  {item.gradingAuthority}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Links */}
        <div className="mt-5 pt-4 border-t border-[#1E2A2B]/10 flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid={`button-sunnah-listen-${item.id}`}
            onClick={() =>
              recitation.playAyah(
                {
                  verseKey: item.verseKey,
                  surahNumber: item.surahNumber,
                  ayahNumber: ayahNum,
                  surahName: item.title,
                },
                [
                  {
                    verseKey: item.verseKey,
                    surahNumber: item.surahNumber,
                    ayahNumber: ayahNum,
                    surahName: item.title,
                  },
                ],
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border transition hover:-translate-y-0.5"
            style={{
              background: isPlayingThis ? "#8F5A6E" : "#1E2A2B",
              borderColor: isPlayingThis ? "#8F5A6E" : "#1E2A2B",
              color: "#FBF8F1",
            }}
          >
            {isPlayingThis ? <Pause className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            {isPlayingThis ? "Pause" : "Listen"}
          </button>

          <Link
            href={`/page/${item.mushafPage}`}
            data-testid={`link-sunnah-mushaf-${item.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border border-[#1E2A2B]/20 bg-[#F3EEE4] text-[#1E2A2B] hover:bg-[#B9C7A4] transition-colors"
          >
            <BookOpen className="h-3.5 w-3.5" /> Read Mushaf p. {item.mushafPage}
          </Link>

          <Link
            href={`/verse/${item.verseKey}`}
            data-testid={`link-sunnah-tafsir-${item.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border border-[#1E2A2B]/20 bg-[#FBF8F1] text-[#1E2A2B] hover:bg-[#EFE7D6] transition-colors"
          >
            <Library className="h-3.5 w-3.5 text-[#8F5A6E]" /> Tafsir &amp; Qaf Library
          </Link>

          <div className="flex items-center gap-2 ml-auto">
            <a
              href={item.sunnahUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-mono text-[#6B6A60] hover:text-[#1E2A2B] underline-offset-2 hover:underline"
            >
              Sunnah.com <ExternalLink className="h-3 w-3" />
            </a>
            <span className="text-[#1E2A2B]/20">·</span>
            <a
              href={item.quranComUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-mono text-[#6B6A60] hover:text-[#1E2A2B] underline-offset-2 hover:underline"
            >
              Quran.com <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function SunnahPage() {
  const [selectedTiming, setSelectedTiming] = useState("All");
  const [query, setQuery] = useState("");

  const { data, isLoading, isError, refetch } = useQuery<PropheticRecitationsResponse>({
    queryKey: ["/api/prophetic-recitations"],
    queryFn: async () => {
      const base = import.meta.env.BASE_URL.replace(/\/$/, "");
      const res = await fetch(`${base}/api/prophetic-recitations`);
      if (!res.ok) throw new Error("Failed to load prophetic recitations");
      return res.json();
    },
  });

  const filtered = useMemo(() => {
    if (!data?.items) return [];
    const q = query.trim().toLowerCase();
    return data.items.filter((item) => {
      if (selectedTiming !== "All" && item.timingCategory !== selectedTiming) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.whenToRecite.toLowerCase().includes(q) ||
        item.narrator.toLowerCase().includes(q) ||
        item.collection.toLowerCase().includes(q) ||
        item.reference.toLowerCase().includes(q) ||
        item.verseKey.includes(q)
      );
    });
  }, [data?.items, selectedTiming, query]);

  const categories = ["All", ...(data?.categories ?? [])];

  return (
    <div className="mx-auto max-w-[1360px] px-4 md:px-10 pt-7 pb-14">
      {/* Robert Mangold Semi-Circle III Masthead */}
      <section className="pb-6 border-b border-[#1E2A2B]/15">
        <MangoldMasthead tone="burgundy" className="px-6 md:px-8 py-6">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-3xl">
              <div className="text-[11px] uppercase tracking-[0.18em] font-mono text-[#FBF8F1]/90">
                Scholar-Reviewed Hadith · Verified Chains of Narration (Isnad)
              </div>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h1
                  className="font-display text-5xl md:text-6xl leading-none text-[#FBF8F1]"
                  data-testid="heading-prophetic-recitations"
                >
                  Prophetic Recitations
                </h1>
                <span className="font-display text-2xl italic text-[#FBF8F1]/90">
                  Sunnah of the Prophet (peace be upon him)
                </span>
              </div>
              <p className="mt-3 text-sm md:text-[15px] leading-relaxed text-[#FBF8F1]/95">
                Authentic Surahs and verses recommended by Prophet Muhammad (peace and blessings of Allah be upon him) — when to recite them, how many times, and their verbatim narrations and chains from{" "}
                <strong>Sahih al-Bukhari</strong>, <strong>Sahih Muslim</strong>, and{" "}
                <strong>Sunan Abi Dawud</strong>, linked to <strong>Quran Foundation</strong> and the{" "}
                <strong>Qaf Classical Library</strong>.
              </p>
            </div>

            <div className="hidden lg:flex items-center gap-6 ml-auto">
              <div className="h-14 w-px bg-[#FBF8F1]/25" />
              <div className="text-right">
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#FBF8F1]/80">
                  Authentic Corpus
                </div>
                <div className="font-display text-4xl leading-none text-[#FBF8F1] mt-1">
                  {data?.total ?? 16} Narrations
                </div>
                <div className="text-[11px] font-mono text-[#FBF8F1]/85 mt-1">
                  Sahih &amp; Hasan only
                </div>
              </div>
            </div>
          </div>
        </MangoldMasthead>

        {/* Filter & Search Bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => {
              const active = selectedTiming === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  data-testid={`button-timing-${cat.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  onClick={() => setSelectedTiming(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    active
                      ? "bg-[#1E2A2B] text-[#FBF8F1] border-[#1E2A2B]"
                      : "bg-[#FBF8F1] text-[#1E2A2B] border-[#1E2A2B]/15 hover:bg-[#EFE7D6]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative min-w-[15rem] flex-1 sm:flex-none sm:w-72">
            <Search className="h-4 w-4 text-[#6B6A60] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by Surah, timing, narrator..."
              data-testid="input-sunnah-search"
              className="w-full bg-[#FBF8F1] border border-[#1E2A2B]/20 rounded-full pl-10 pr-4 py-1.5 text-sm text-[#1E2A2B] focus:outline-none focus:ring-2 focus:ring-[#8F5A6E]/35"
            />
          </div>
        </div>
      </section>

      {/* Cards Grid */}
      {isError ? (
        <ErrorState message="Could not load Prophetic recitations." onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6 animate-pulse">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-72 rounded-3xl bg-[#1E2A2B]/5" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 text-center py-16 rounded-3xl border border-dashed border-[#1E2A2B]/20 bg-[#FBF8F1]">
          <p className="font-display text-2xl text-[#1E2A2B]">No matching narrations found.</p>
          <p className="text-sm text-[#6B6A60] mt-1">Try another timing filter or clear your search.</p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((item) => (
            <RecitationCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {/* Credentialed Sources & Methodology Footer */}
      {data?.sources && (
        <section className="mt-12 rounded-3xl border border-[#1E2A2B]/15 bg-[#FBF8F1] p-6 md:p-7">
          <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#8F5A6E]">
            Verification &amp; Credentialed Sources
          </div>
          <h2 className="font-display text-2xl md:text-3xl text-[#1E2A2B] mt-1">
            Scholarly Methodology
          </h2>
          <p className="text-sm text-[#6B6A60] mt-1.5 max-w-3xl leading-relaxed">
            Only narrations graded <strong>Sahih</strong> (authentic) or <strong>Hasan</strong> (sound) from the primary canonical collections are included. Weak (<em>Da&apos;if</em>) or fabricated accounts are excluded. Every entry includes its verbatim Arabic chain of narration (<em>isnad</em>), exact book and hadith number, and direct links to verify the source.
          </p>
          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.sources.map((src) => (
              <a
                key={src.name}
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl border border-[#1E2A2B]/15 bg-[#F3EEE4]/60 p-4 hover:bg-[#EFE7D6] transition-colors"
              >
                <div className="flex items-center justify-between gap-2 font-semibold text-sm text-[#1E2A2B]">
                  <span>{src.name}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#8F5A6E]" />
                </div>
                <p className="text-xs text-[#6B6A60] mt-1.5 leading-relaxed">{src.description}</p>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
