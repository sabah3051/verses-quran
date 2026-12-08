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

interface AdditionalNarration {
  reference: string;
  narrator: string;
  collection: string;
  sunnahUrl: string;
  grading: string;
  hadithEnglish: string;
  isnadArabic: string;
  matnArabic: string;
}

interface PropheticRecitation {
  id: string;
  title: string;
  arabicTitle: string;
  surahNumber: number;
  verseKey: string;
  mushafPage: number;
  timingCategory: string;
  timingCategories?: string[];
  whenToRecite: string;
  repetitions: string;
  summary: string;
  narrator: string;
  collection: string;
  reference: string;
  sunnahUrl: string;
  quranComUrl: string;
  grading: string;
  gradingTier?: string;
  gradingAuthority: string;
  hadithEnglish: string;
  hadithArabic: string;
  isnadArabic: string;
  matnArabic: string;
  additionalNarration?: AdditionalNarration;
}

interface PropheticRecitationsResponse {
  total: number;
  categories: string[];
  sources: { name: string; description: string; url: string }[];
  items: PropheticRecitation[];
}

const SALAWAT = "(peace and blessings of Allah be upon him)";

function formatSalawat(text: string) {
  return text
    .replace(/\(\s*ﷺ\s*\)/g, SALAWAT)
    .replace(/ﷺ/g, SALAWAT)
    .replace(/\(peace and blessings be upon him\)/gi, SALAWAT)
    .replace(/\(peace be upon him\)/gi, SALAWAT);
}

function getGradingStyle(tier?: string, grading?: string) {
  if (tier === "sahih-agreed") {
    return { bg: "#9FB889", color: "#1E2A2B", border: "#1E2A2B30" };
  }
  if (tier === "sahih-bukhari" || tier === "sahih-muslim" || tier === "sahih") {
    return { bg: "#C5D4B5", color: "#1E2A2B", border: "#1E2A2B26" };
  }
  if (tier === "sahih-li-ghayrihi") {
    return { bg: "#EAD8B1", color: "#1E2A2B", border: "#1E2A2B26" };
  }
  if (tier === "hasan" || /hasan/i.test(grading ?? "")) {
    return { bg: "#D7CEE8", color: "#1E2A2B", border: "#1E2A2B26" };
  }
  return { bg: "#C5D4B5", color: "#1E2A2B", border: "#1E2A2B26" };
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

  const timings = item.timingCategories?.length ? item.timingCategories : [item.timingCategory];
  const gradeStyle = getGradingStyle(item.gradingTier, item.grading);

  return (
    <article
      data-testid={`card-sunnah-${item.id}`}
      className="rounded-3xl border border-[#1E2A2B]/15 bg-[#FBF8F1] overflow-hidden page-shadow flex flex-col"
    >
      {/* Top Meta Bar */}
      <div className="px-6 py-3.5 border-b border-[#1E2A2B]/10 bg-[#F3EEE4]/65 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {timings.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono uppercase tracking-wider bg-[#1E2A2B] text-[#FBF8F1]"
            >
              <Clock className="h-3 w-3" /> {t}
            </span>
          ))}
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[#F2D57E]/75 text-[#1E2A2B] border border-[#1E2A2B]/15">
            <Repeat className="h-3 w-3" /> {item.repetitions}
          </span>
        </div>

        <span
          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono border"
          style={{
            background: gradeStyle.bg,
            borderColor: gradeStyle.border,
            color: gradeStyle.color,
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
        <div className="mt-4 rounded-2xl border border-[#1E2A2B]/15 bg-[#FBF8F1] p-4 space-y-3">
          <div>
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
          </div>

          {item.additionalNarration && (
            <div className="pt-3 border-t border-[#1E2A2B]/10">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider text-[#6B6A60]">
                <span>
                  Companion Narration · {item.additionalNarration.reference}
                </span>
                <span>{item.additionalNarration.grading}</span>
              </div>
              <blockquote className="mt-2 text-sm leading-relaxed text-[#1E2A2B] italic border-l-2 border-[#8F5A6E]/60 pl-3.5">
                {formatSalawat(item.additionalNarration.hadithEnglish)}
              </blockquote>
            </div>
          )}

          {/* Toggle Chain of Narration (Isnad) & Arabic Text */}
          <div className="pt-3 border-t border-[#1E2A2B]/10">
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
                      className="font-arabic text-xl leading-[2.05] text-[#1E2A2B]"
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
                      className="font-arabic text-xl leading-[2.05] text-[#1E2A2B]"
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
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border border-[#8F5A6E] bg-[#8F5A6E] text-[#FBF8F1] transition hover:opacity-90"
          >
            {isPlayingThis ? <Pause className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            {isPlayingThis ? "Pause" : "Listen"}
          </button>

          <Link
            href={`/page/${item.mushafPage}`}
            data-testid={`link-sunnah-mushaf-${item.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border border-[#1E2A2B]/20 bg-transparent text-[#1E2A2B] hover:bg-[#8F5A6E]/10 hover:border-[#8F5A6E]/50 transition-colors"
          >
            <BookOpen className="h-3.5 w-3.5" /> Read Mushaf p. {item.mushafPage}
          </Link>

          <Link
            href={`/verse/${item.verseKey}`}
            data-testid={`link-sunnah-tafsir-${item.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border border-[#1E2A2B]/20 bg-transparent text-[#1E2A2B] hover:bg-[#8F5A6E]/10 hover:border-[#8F5A6E]/50 transition-colors"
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
      const cats = item.timingCategories?.length ? item.timingCategories : [item.timingCategory];
      if (selectedTiming !== "All" && !cats.includes(selectedTiming)) return false;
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
    <div className="mx-auto max-w-[1360px] px-4 md:px-10 py-6 md:py-8">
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
                  Sunnah of the Prophet (peace and blessings of Allah be upon him)
                </span>
              </div>
              <p className="mt-3 text-sm md:text-[15px] leading-relaxed text-[#FBF8F1]/95">
                Authentic Surahs and verses recommended by Prophet Muhammad (peace and blessings of Allah be upon him) — when to recite them, how many times, and their verbatim narrations and chains from{" "}
                <strong>Sahih al-Bukhari</strong>, <strong>Sahih Muslim</strong>, and{" "}
                <strong>Sunan Abi Dawud</strong>, graded distinctly across <strong>Sahih</strong>,{" "}
                <strong>Sahih li-ghayrihi</strong>, and <strong>Hasan</strong>.
              </p>
            </div>

            <div className="hidden lg:flex items-center gap-6 ml-auto">
              <div className="h-14 w-px bg-[#FBF8F1]/25" />
              <div className="text-right text-[#FBF8F1]">
                <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#FBF8F1]/80">
                  Authentic Corpus
                </div>
                <div className="font-display text-4xl leading-none mt-1">
                  {data?.total ?? 15} Entries
                </div>
                <div className="text-xs font-mono text-[#FBF8F1]/80 mt-1">
                  Sahih · Sahih li-ghayrihi · Hasan
                </div>
              </div>
            </div>
          </div>
        </MangoldMasthead>

        {/* Filter Bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => {
              const active = selectedTiming === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedTiming(cat)}
                  data-testid={`button-timing-${cat.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors"
                  style={{
                    background: active ? "#1E2A2B" : "#FBF8F1",
                    color: active ? "#FBF8F1" : "#1E2A2B",
                    borderColor: active ? "#1E2A2B" : "#1E2A2B26",
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="h-3.5 w-3.5 text-[#6B6A60] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by Surah, timing, narrator…"
              data-testid="input-filter-sunnah"
              className="w-full rounded-full border border-[#1E2A2B]/20 bg-[#FBF8F1] pl-9 pr-4 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#8F5A6E]/40"
            />
          </div>
        </div>
      </section>

      {/* Cards */}
      <div className="mt-8">
        {isError ? (
          <ErrorState message="Could not load Prophetic recitations right now." onRetry={() => refetch()} />
        ) : isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-pulse">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-72 rounded-3xl bg-[#1E2A2B]/5" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 rounded-3xl border border-dashed border-[#1E2A2B]/20 bg-[#FBF8F1]/60">
            <p className="font-display text-2xl text-[#1E2A2B]">No matching narrations found</p>
            <p className="text-sm text-[#6B6A60] mt-1">Try clearing your search or choosing All timings.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filtered.map((item) => (
              <RecitationCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>

      {/* Scholarly Sources Footer */}
      {data?.sources && data.sources.length > 0 && (
        <section className="mt-12 rounded-3xl border border-[#1E2A2B]/15 bg-[#FBF8F1] p-6">
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#8F5A6E]">
            Verified Scholarly Sources
          </p>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-5">
            {data.sources.map((src) => (
              <a
                key={src.name}
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="group rounded-2xl border border-[#1E2A2B]/10 bg-[#F3EEE4]/60 p-4 hover:border-[#8F5A6E] transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-sm font-semibold text-[#1E2A2B] group-hover:text-[#8F5A6E]">
                  <span>{src.name}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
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
