import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  Compass,
  ExternalLink,
  Info,
  Languages,
  Library,
  ListVideo,
  Loader2,
  Play,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { ErrorState } from "@/components/shell";
import { MangoldMasthead } from "@/components/mangold-masthead";

type SeerahEra =
  | "Before Prophethood"
  | "Makkan Period"
  | "Hijrah & Madinah"
  | "Triumph & Completion";

interface SeerahChapterSummary {
  id: string;
  order: number;
  era: SeerahEra;
  title: string;
  arabicTitle: string;
  yearLabel: string;
  sealedNectarSection: string;
  relatedVerses: Array<{ verseKey: string; label: string }>;
  lectureCount: number;
}

interface SeerahChaptersResponse {
  sourceBook: {
    title: string;
    arabicTitle: string;
    author: string;
    qafBookId: string;
    provider: string;
  };
  eras: SeerahEra[];
  chapters: SeerahChapterSummary[];
}

interface QafSeerahPassage {
  id: string;
  title: string;
  url: string;
  turathUrl: string;
  text: string;
  englishText?: string | null;
  bookTitle: string;
  bookTitleArabic: string;
  authorName: string;
  authorNameArabic: string;
  citation: string;
}

interface RelatedVerse {
  verseKey: string;
  label: string;
  surahName: string;
  arabicText: string;
  englishText: string;
  edition: string;
}

interface SeerahLecture {
  id: string;
  videoId?: string;
  url: string;
  title: string;
  scholar: "Ustadh AbdelRahman Murphy" | "Shaykh Abdal Hakim Murad";
  series: string;
  institution: string;
  kind: "video" | "playlist" | "series";
  topicMatch?: string;
  chapterIds: string[];
}

interface SeerahChapterDetailResponse {
  chapter: SeerahChapterSummary;
  qafEnabled: boolean;
  sourceAttribution: {
    book: string;
    author: string;
    qafBookId: string;
  };
  passages: QafSeerahPassage[];
  verses: RelatedVerse[];
  lectures: SeerahLecture[];
}

interface SeerahLecturesResponse {
  total: number;
  scholars: Array<{ id: string; name: string; subtitle: string }>;
  items: SeerahLecture[];
}

function SealedNectarPassageCard({ passage }: { passage: QafSeerahPassage }) {
  const [englishText, setEnglishText] = useState<string | null>(passage.englishText ?? null);
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [showArabic, setShowArabic] = useState(!passage.englishText);

  const handleTranslate = async () => {
    if (englishText) {
      setShowArabic((prev) => !prev);
      return;
    }
    setTranslating(true);
    setTranslateError(null);
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/qaf/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passageId: passage.id,
          text: passage.text,
          bookTitle: passage.bookTitle,
          authorName: passage.authorName,
        }),
      });
      if (!res.ok) throw new Error("Translation failed");
      const json = (await res.json()) as { englishText?: string };
      if (!json.englishText) throw new Error("Empty translation");
      setEnglishText(json.englishText);
      setShowArabic(false);
    } catch {
      setTranslateError("Could not translate this passage right now.");
    } finally {
      setTranslating(false);
    }
  };

  return (
    <article
      data-testid={`card-sealed-nectar-${passage.id}`}
      className="rounded-2xl border border-[#1E2A2B]/15 bg-[#FBF8F1] p-5 md:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1E2A2B]/10">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#8F5A6E]">
            Selected Passage · {passage.bookTitle} · {passage.authorName}
          </p>
          {passage.citation && (
            <p className="text-xs font-mono text-[#6B6A60] mt-0.5">{passage.citation}</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTranslate}
            disabled={translating}
            data-testid={`button-translate-seerah-${passage.id}`}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium bg-[#1E2A2B] text-[#FBF8F1] hover:opacity-90 disabled:opacity-60 transition-opacity"
          >
            {translating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Languages className="h-3.5 w-3.5" />
            )}
            {englishText
              ? showArabic
                ? "Hide Arabic"
                : "Show Original Arabic"
              : translating
                ? "Rendering English…"
                : "Read in English"}
          </button>
          {passage.url && (
            <a
              href={passage.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-mono border border-[#1E2A2B]/20 text-[#1E2A2B] hover:border-[#8F5A6E]"
            >
              Read surrounding on Qaf <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {passage.turathUrl && (
            <a
              href={passage.turathUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-mono border border-[#1E2A2B]/20 text-[#1E2A2B] hover:border-[#8F5A6E]"
            >
              Turath <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>

      {englishText && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#8F5A6E]">
              AI-Assisted English Rendering · Verified Qaf Arabic Excerpt
            </p>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-[#8F5A6E]/35 text-[#8F5A6E]">
              Machine-assisted translation
            </span>
          </div>
          <p className="text-[15px] md:text-base leading-relaxed text-[#1E2A2B] whitespace-pre-line">
            {englishText}
          </p>
        </div>
      )}

      {translateError && <p className="text-xs text-[#6B1826] font-mono">{translateError}</p>}

      {showArabic && (
        <div className="pt-3 border-t border-[#1E2A2B]/10">
          <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#6B6A60] mb-1.5">
            Verbatim Classical Arabic · Ar-Raheeq Al-Makhtum (Qaf)
          </p>
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic text-xl md:text-[22px] leading-[2.15] text-[#1E2A2B] whitespace-pre-line"
          >
            {passage.text}
          </p>
        </div>
      )}
    </article>
  );
}

function LectureCard({
  lecture,
  onPlay,
}: {
  lecture: SeerahLecture;
  onPlay: (lecture: SeerahLecture) => void;
}) {
  const isMurphy = lecture.scholar === "Ustadh AbdelRahman Murphy";
  const thumb = lecture.videoId
    ? `https://i.ytimg.com/vi/${lecture.videoId}/hqdefault.jpg`
    : null;

  return (
    <article
      data-testid={`card-seerah-lecture-${lecture.id}`}
      className="rounded-2xl border border-[#1E2A2B]/15 bg-[#FBF8F1] overflow-hidden flex flex-col justify-between transition-all hover:border-[#8F5A6E]/60"
    >
      {thumb ? (
        <button
          type="button"
          onClick={() => onPlay(lecture)}
          className="relative aspect-video w-full overflow-hidden bg-[#111524] group text-left"
        >
          <img
            src={thumb}
            alt={lecture.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex items-center justify-center">
            <span className="h-12 w-12 rounded-full bg-[#6B1826]/90 text-[#FBF8F1] flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
              <Play className="h-5 w-5 fill-current ml-0.5" />
            </span>
          </div>
          <span className="absolute top-2.5 left-2.5 rounded-full bg-black/70 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider text-[#FBF8F1]">
            {lecture.institution}
          </span>
        </button>
      ) : (
        <div className="px-5 pt-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6B1826] text-[#FBF8F1] px-3 py-1 text-[10px] font-mono uppercase tracking-wider">
            <ListVideo className="h-3 w-3" /> {lecture.kind === "playlist" ? "Full YouTube Playlist" : "Course / Archive"}
          </span>
        </div>
      )}

      <div className="p-4 md:p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#8F5A6E]">
            {lecture.scholar}
          </p>
          <h3 className="font-display text-xl leading-snug text-[#1E2A2B] mt-1">
            {lecture.title}
          </h3>
          {lecture.topicMatch && (
            <p className="text-xs text-[#6B6A60] mt-1.5 leading-relaxed">{lecture.topicMatch}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#1E2A2B]/10">
          {lecture.videoId && (
            <button
              type="button"
              onClick={() => onPlay(lecture)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium bg-[#8F5A6E] text-[#FBF8F1] hover:opacity-90"
            >
              <PlayCircle className="h-3.5 w-3.5" /> Watch here
            </button>
          )}
          <a
            href={lecture.url}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${
              isMurphy
                ? "border-[#8F5A6E]/35 text-[#8F5A6E] hover:bg-[#8F5A6E] hover:text-[#FBF8F1]"
                : "border-[#1E2A2B]/20 text-[#1E2A2B] hover:border-[#8F5A6E]"
            }`}
          >
            Open on {lecture.url.includes("youtube.com") ? "YouTube" : "Source"}{" "}
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </article>
  );
}

export default function SeerahPage() {
  const [selectedEra, setSelectedEra] = useState<string>("All");
  const [activeTab, setActiveTab] = useState<"chapters" | "lectures">("chapters");
  const [scholarFilter, setScholarFilter] = useState<"all" | "murphy" | "murad">("all");
  const [selectedChapterId, setSelectedChapterId] = useState<string>(() => {
    try {
      return new URLSearchParams(window.location.search).get("chapter") || "first-revelation";
    } catch {
      return "first-revelation";
    }
  });
  const [playingLecture, setPlayingLecture] = useState<SeerahLecture | null>(null);

  useEffect(() => {
    try {
      const paramChapter = new URLSearchParams(window.location.search).get("chapter");
      if (paramChapter) {
        setSelectedChapterId(paramChapter);
        setSelectedEra("All");
        setActiveTab("chapters");
      }
    } catch {
      /* ignore */
    }
  }, []);

  const chaptersQuery = useQuery<SeerahChaptersResponse>({
    queryKey: ["seerah-chapters"],
    queryFn: async () => {
      const res = await fetch(`${import.meta.env.BASE_URL}api/seerah/chapters`);
      if (!res.ok) throw new Error("Failed to load Seerah chapters");
      return res.json();
    },
    staleTime: 1000 * 60 * 30,
  });

  const filteredChapters = useMemo(() => {
    const all = chaptersQuery.data?.chapters ?? [];
    if (selectedEra === "All") return all;
    return all.filter((c) => c.era === selectedEra);
  }, [chaptersQuery.data, selectedEra]);

  const activeChapterId = useMemo(() => {
    if (filteredChapters.some((c) => c.id === selectedChapterId)) return selectedChapterId;
    return filteredChapters[0]?.id ?? "first-revelation";
  }, [filteredChapters, selectedChapterId]);

  const chapterDetailQuery = useQuery<SeerahChapterDetailResponse>({
    queryKey: ["seerah-chapter-detail", activeChapterId],
    queryFn: async () => {
      const res = await fetch(
        `${import.meta.env.BASE_URL}api/seerah/chapter/${encodeURIComponent(activeChapterId)}/text`,
      );
      if (!res.ok) throw new Error("Failed to load chapter text from Qaf");
      return res.json();
    },
    enabled: Boolean(activeChapterId) && activeTab === "chapters",
    staleTime: 1000 * 60 * 30,
  });

  const lecturesQuery = useQuery<SeerahLecturesResponse>({
    queryKey: ["seerah-lectures", scholarFilter],
    queryFn: async () => {
      const qs = scholarFilter === "all" ? "" : `?scholar=${scholarFilter}`;
      const res = await fetch(`${import.meta.env.BASE_URL}api/seerah/lectures${qs}`);
      if (!res.ok) throw new Error("Failed to load Seerah lectures");
      return res.json();
    },
    staleTime: 1000 * 60 * 30,
  });

  if (chaptersQuery.isError) {
    return (
      <ErrorState
        message="We could not load the Seerah chapters right now."
        onRetry={() => chaptersQuery.refetch()}
      />
    );
  }

  return (
    <div className="mx-auto max-w-[1360px] px-4 md:px-10 py-6 md:py-8 space-y-6">
      <MangoldMasthead tone="burgundy" className="p-6 md:p-8 text-[#FBF8F1]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FBF8F1]/75">
              AR-RAHEEQ AL-MAKHTUM · THE SEALED NECTAR VIA QAF &amp; QURAN AI
            </p>
            <h1 className="font-display text-4xl md:text-5xl leading-none tracking-tight">
              Seerah of the Prophet{" "}
              <span className="italic text-2xl md:text-3xl text-[#FBF8F1]/85 font-normal">
                (peace and blessings of Allah be upon him)
              </span>
            </h1>
          </div>
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic text-3xl md:text-4xl text-[#FBF8F1]/95 shrink-0"
          >
            السِّيرَةُ النَّبَوِيَّة
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-full bg-[#FBF8F1] p-1 border border-[#1E2A2B]/15">
            <button
              type="button"
              onClick={() => setActiveTab("chapters")}
              data-testid="tab-seerah-chapters"
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                activeTab === "chapters"
                  ? "bg-[#1E2A2B] text-[#FBF8F1]"
                  : "text-[#1E2A2B] hover:bg-[#1E2A2B]/5"
              }`}
            >
              <Compass className="h-3.5 w-3.5" /> Events &amp; Passages
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("lectures")}
              data-testid="tab-seerah-lectures"
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                activeTab === "lectures"
                  ? "bg-[#1E2A2B] text-[#FBF8F1]"
                  : "text-[#1E2A2B] hover:bg-[#1E2A2B]/5"
              }`}
            >
              <PlayCircle className="h-3.5 w-3.5" /> Video Lectures (
              {lecturesQuery.data?.total ?? 26})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#FBF8F1]/85">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1 border border-[#FBF8F1]/20">
              <ShieldCheck className="h-3.5 w-3.5 text-[#F2D57E]" />
              Verified Qaf Arabic · Linked Revelations
            </span>
          </div>
        </div>
      </MangoldMasthead>

      {activeTab === "chapters" ? (
        <div className="space-y-5">
          {/* Era Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {["All", ...(chaptersQuery.data?.eras ?? [])].map((era) => {
              const active = selectedEra === era;
              return (
                <button
                  key={era}
                  type="button"
                  onClick={() => setSelectedEra(era)}
                  data-testid={`button-seerah-era-${era.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    active
                      ? "bg-[#8F5A6E] text-[#FBF8F1] border-[#8F5A6E]"
                      : "bg-[#FBF8F1] text-[#1E2A2B] border-[#1E2A2B]/15 hover:border-[#8F5A6E]"
                  }`}
                >
                  {era}
                </button>
              );
            })}
          </div>

          {/* Two-Column Chronological Reader */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Chronological Timeline of Chapters / Events */}
            <aside className="lg:col-span-4 rounded-3xl border border-[#1E2A2B]/15 bg-[#FBF8F1] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#1E2A2B]/10 bg-[#F3EEE4]/65 flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#6B6A60]">
                  Timeline · The Sealed Nectar
                </span>
                <span className="text-[11px] font-mono text-[#8F5A6E]">
                  {filteredChapters.length} events
                </span>
              </div>
              <div className="divide-y divide-[#1E2A2B]/10 max-h-[760px] overflow-y-auto">
                {chaptersQuery.isLoading ? (
                  <div className="p-8 text-center text-sm text-[#6B6A60]">Loading timeline…</div>
                ) : (
                  filteredChapters.map((ch) => {
                    const active = ch.id === activeChapterId;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setSelectedChapterId(ch.id)}
                        data-testid={`button-seerah-chapter-${ch.id}`}
                        className={`w-full text-left px-5 py-4 transition-colors flex items-start gap-4 ${
                          active
                            ? "bg-[#8F5A6E]/12 border-l-4 border-[#8F5A6E]"
                            : "hover:bg-[#F3EEE4]/55"
                        }`}
                      >
                        <span
                          className={`h-7 w-7 rounded-full flex items-center justify-center font-mono text-[11px] font-semibold shrink-0 mt-0.5 border ${
                            active
                              ? "bg-[#8F5A6E] text-[#FBF8F1] border-[#8F5A6E]"
                              : "bg-[#F3EEE4] text-[#8F5A6E] border-[#8F5A6E]/30"
                          }`}
                        >
                          {String(ch.order).padStart(2, "0")}
                        </span>
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#6B6A60]">
                            {ch.era} · {ch.yearLabel}
                          </p>
                          <p className="font-display text-xl leading-snug text-[#1E2A2B]">
                            {ch.title}
                          </p>
                          <p
                            dir="rtl"
                            lang="ar"
                            className="font-arabic text-base text-[#6B6A60]"
                          >
                            {ch.arabicTitle}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Right Column: Selected Passages from The Sealed Nectar (Qaf) + Quran AI Verses + Lectures */}
            <section className="lg:col-span-8 space-y-6">
              {chapterDetailQuery.isLoading ? (
                <div className="rounded-3xl border border-[#1E2A2B]/15 bg-[#FBF8F1] p-12 text-center space-y-3">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-[#8F5A6E]" />
                  <p className="text-sm text-[#6B6A60]">
                    Loading selected passages from Ar-Raheeq Al-Makhtum (The Sealed Nectar) via Qaf…
                  </p>
                </div>
              ) : chapterDetailQuery.data ? (
                <>
                  {/* Chapter Header Card */}
                  <div className="rounded-3xl border border-[#1E2A2B]/15 bg-[#FBF8F1] p-6 md:p-7 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8F5A6E]/15 text-[#8F5A6E] px-3 py-1 text-[11px] font-mono uppercase tracking-[0.16em]">
                        Event {chapterDetailQuery.data.chapter.order} ·{" "}
                        {chapterDetailQuery.data.chapter.era} ·{" "}
                        {chapterDetailQuery.data.chapter.yearLabel}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#6B6A60]">
                        <Library className="h-3.5 w-3.5 text-[#8F5A6E]" />
                        Shaykh Safiur-Rahman al-Mubarakpuri
                      </span>
                    </div>
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h2 className="font-display text-3xl md:text-4xl text-[#1E2A2B] leading-tight">
                          {chapterDetailQuery.data.chapter.title}
                        </h2>
                        <p className="text-xs font-mono text-[#6B6A60] mt-1.5">
                          The Sealed Nectar Section:{" "}
                          {chapterDetailQuery.data.chapter.sealedNectarSection}
                        </p>
                      </div>
                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-2xl md:text-3xl text-[#1E2A2B]/90"
                      >
                        {chapterDetailQuery.data.chapter.arabicTitle}
                      </p>
                    </div>
                  </div>

                  {/* Selected Passages from Ar-Raheeq Al-Makhtum (The Sealed Nectar) via Qaf */}
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-mono uppercase tracking-[0.18em] text-[#6B6A60] flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-[#8F5A6E]" />
                        Selected Passages from The Sealed Nectar (Qaf)
                      </h3>
                    </div>

                    {/* Explicit Scholarly Transparency Notice for AI-Assisted Translation */}
                    <div
                      data-testid="notice-seerah-ai-translation"
                      className="rounded-2xl border border-[#8F5A6E]/30 bg-[#8F5A6E]/8 px-4 py-3 flex items-start gap-3 text-xs leading-relaxed text-[#1E2A2B]"
                    >
                      <Info className="h-4 w-4 text-[#8F5A6E] shrink-0 mt-0.5" />
                      <p>
                        <strong>Scholarly Translation Note:</strong> Below are selected verbatim excerpts from the Arabic text of{" "}
                        <em>Ar-Raheeq Al-Makhtum (The Sealed Nectar)</em> by Shaykh Safiur-Rahman al-Mubarakpuri retrieved via Qaf — not the full continuous chapter. The English text is a{" "}
                        <strong>machine-assisted translation</strong> of the verified Qaf Arabic text; please consult the original Arabic toggle or the published Darussalam English edition for scholarly precision, and use the Qaf/Turath links to read surrounding pages.
                      </p>
                    </div>

                    {chapterDetailQuery.data.passages.length > 0 ? (
                      <div className="space-y-4">
                        {chapterDetailQuery.data.passages.map((p) => (
                          <SealedNectarPassageCard key={p.id} passage={p} />
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-[#1E2A2B]/15 bg-[#FBF8F1] p-6 text-sm text-[#6B6A60]">
                        No verbatim passage returned from Qaf for this section right now.
                      </div>
                    )}
                  </div>

                  {/* Related Quranic Revelations */}
                  {chapterDetailQuery.data.verses.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-mono uppercase tracking-[0.18em] text-[#6B6A60] flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-[#8F5A6E]" />
                        Quranic Revelations Connected to This Event (Asbab al-Nuzul)
                      </h3>
                      <div className="grid grid-cols-1 gap-3">
                        {chapterDetailQuery.data.verses.map((v) => (
                          <Link
                            key={v.verseKey}
                            href={`/verse/${v.verseKey}`}
                            className="block rounded-2xl border border-[#1E2A2B]/15 bg-[#FBF8F1] p-5 hover:border-[#8F5A6E] transition-colors"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-[0.15em] text-[#8F5A6E]">
                              <span>
                                {v.label} · {v.verseKey}
                              </span>
                              <span className="text-[#6B6A60]">Open Full Study →</span>
                            </div>
                            <p
                              dir="rtl"
                              lang="ar"
                              className="font-arabic text-2xl leading-[2.1] text-[#1E2A2B] mt-3 text-right"
                            >
                              {v.arabicText}
                            </p>
                            <p className="text-sm leading-relaxed text-[#6B6A60] mt-2">
                              {v.englishText}
                            </p>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Paired Scholarly Video Lectures Matched to Exact Chapter Topic */}
                  {chapterDetailQuery.data.lectures.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-mono uppercase tracking-[0.18em] text-[#6B6A60] flex items-center gap-2">
                          <PlayCircle className="h-4 w-4 text-[#8F5A6E]" />
                          Topic-Matched Lectures for This Chapter
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveTab("lectures")}
                          className="text-xs font-mono text-[#8F5A6E] hover:underline"
                        >
                          Browse all lectures →
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {chapterDetailQuery.data.lectures.map((lec) => (
                          <LectureCard
                            key={lec.id}
                            lecture={lec}
                            onPlay={(l) => setPlayingLecture(l)}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : null}
            </section>
          </div>
        </div>
      ) : (
        /* Dedicated Video Lectures Tab */
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "all" as const, label: "All Scholars" },
                { id: "murphy" as const, label: "Ustadh AbdelRahman Murphy (RootsDFW · The Messenger)" },
                { id: "murad" as const, label: "Shaykh Abdal Hakim Murad (Sira Series)" },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setScholarFilter(s.id)}
                  data-testid={`button-seerah-scholar-${s.id}`}
                  className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors ${
                    scholarFilter === s.id
                      ? "bg-[#8F5A6E] text-[#FBF8F1] border-[#8F5A6E]"
                      : "bg-[#FBF8F1] text-[#1E2A2B] border-[#1E2A2B]/15 hover:border-[#8F5A6E]"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <span className="text-xs font-mono text-[#6B6A60]">
              {lecturesQuery.data?.total ?? 0} verified lectures &amp; playlists
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {(lecturesQuery.data?.items ?? []).map((lec) => (
              <LectureCard key={lec.id} lecture={lec} onPlay={(l) => setPlayingLecture(l)} />
            ))}
          </div>
        </div>
      )}

      {/* Inline YouTube Player Modal */}
      {playingLecture?.videoId && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setPlayingLecture(null)}
        >
          <div
            className="w-full max-w-4xl rounded-3xl overflow-hidden border border-[#FBF8F1]/20 bg-[#0B0E16] text-[#FBF8F1] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[#FBF8F1]/12 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#E2A9BE] truncate">
                  {playingLecture.scholar} · {playingLecture.institution}
                </p>
                <h3 className="font-display text-xl truncate">{playingLecture.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setPlayingLecture(null)}
                aria-label="Close video player"
                className="h-9 w-9 rounded-full bg-[#FBF8F1]/10 hover:bg-[#FBF8F1]/20 flex items-center justify-center shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${playingLecture.videoId}?autoplay=1&rel=0`}
                title={playingLecture.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
