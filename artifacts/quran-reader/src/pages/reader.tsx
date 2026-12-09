import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useParams } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Layers,
  ScrollText,
  BookText,
  PlayCircle,
  Clock,
  Heart,
  BookOpenCheck,
  X,
  ArrowUpRight,
  ExternalLink,
  Volume2,
  Pause,
  Languages,
  Compass,
  Info,
  Loader2,
  Sparkles,
  Search,
  Keyboard,
} from "lucide-react";
import {
  useGetPage,
  getGetPageQueryKey,
  useListEditions,
  useListSurahs,
  useGetVerseDetail,
  getGetVerseDetailQueryKey,
  useGetVerseMorphology,
  getGetVerseMorphologyQueryKey,
  useListVerseVideos,
  getListVerseVideosQueryKey,
  useSearchQafTafsir,
  getSearchQafTafsirQueryKey,
  type PageVerse,
} from "@workspace/api-client-react";
import {
  useEditionPref,
  useReadingModePref,
  useTajweedPref,
  useToggleBookmark,
  isUrdu,
} from "@/lib/prefs";
import { renderTajweedText, TAJWEED_LEGEND, JUZ_START_PAGES } from "@/lib/tajweed";
import { ReciterSelect, useRecitation } from "@/lib/recitation";
import { ErrorState } from "@/components/shell";
import { MangoldMasthead } from "@/components/mangold-masthead";
import { TafsirVideoLinks } from "@/components/tafsir-video-links";
import { useToast } from "@/hooks/use-toast";

const STUDY_TABS = [
  { key: "morph", label: "Morphology", icon: Layers },
  { key: "ctx", label: "Context", icon: ScrollText },
  { key: "tafsir", label: "Tafsir", icon: BookText },
  { key: "video", label: "Videos", icon: PlayCircle },
] as const;

type StudyTabKey = (typeof STUDY_TABS)[number]["key"];

const CLASSICAL_MUFASSIRUN = [
  { id: "default", label: "Ibn Kathir", query: "", subtitle: "Tafsir al-Qur'an al-Azim" },
  { id: "tabari", label: "Al-Tabari", query: "Tabari", subtitle: "Jami' al-Bayan" },
  { id: "qurtubi", label: "Al-Qurtubi", query: "Qurtubi", subtitle: "Al-Jami' li-Ahkam al-Qur'an" },
  { id: "sadi", label: "Al-Sa'di", query: "Sa'di", subtitle: "Taysir al-Karim al-Rahman" },
] as const;

type MufassirId = (typeof CLASSICAL_MUFASSIRUN)[number]["id"];

interface SeerahVerseLink {
  chapterId: string;
  chapterOrder: number;
  chapterTitle: string;
  era: string;
  yearLabel: string;
  label: string;
}

export function EditionSelect({
  value,
  onChange,
  variant = "default",
}: {
  value: string;
  onChange: (v: string) => void;
  variant?: "default" | "masthead";
}) {
  const { data } = useListEditions();
  const groups = new Map<string, NonNullable<typeof data>["translations"]>();
  data?.translations.forEach((t) => {
    const g = groups.get(t.language) ?? [];
    g.push(t);
    groups.set(t.language, g);
  });

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      data-testid="select-edition"
      aria-label="Select Quran translation"
      className={
        variant === "masthead"
          ? "bg-[#FBF8F1] text-[#1E2A2B] border border-[#1E2A2B] rounded-full px-4 py-2 text-sm max-w-full sm:max-w-[22rem] focus:outline-none focus:ring-2 focus:ring-[#8F5A6E]/40 cursor-pointer"
          : "bg-card border border-input rounded-full px-4 py-2 text-sm max-w-[18rem] focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
      }
    >
      {!data && <option value={value}>Loading translations…</option>}
      {[...groups.entries()].map(([lang, items]) => (
        <optgroup key={lang} label={lang}>
          {items.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} — {t.translator}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

function StudyDrawer({
  verse,
  surahName,
  edition,
  tab,
  onTabChange,
  seerahLink,
}: {
  verse: PageVerse | null;
  surahName: string;
  edition: string;
  tab: StudyTabKey;
  onTabChange: (t: StudyTabKey) => void;
  seerahLink?: SeerahVerseLink;
}) {
  const verseKey = verse?.verseKey ?? "";
  const detailParams = { verseKey, edition };
  const [mufassir, setMufassir] = useState<MufassirId>("default");
  const [translatedPassages, setTranslatedPassages] = useState<Record<string, string>>({});
  const [translatingId, setTranslatingId] = useState<string | null>(null);

  const selectedScholar = CLASSICAL_MUFASSIRUN.find((m) => m.id === mufassir) ?? CLASSICAL_MUFASSIRUN[0];

  const { data: morph, isLoading: morphLoading } = useGetVerseMorphology(
    { verseKey },
    {
      query: {
        enabled: !!verseKey && tab === "morph",
        queryKey: getGetVerseMorphologyQueryKey({ verseKey }),
      },
    },
  );

  const { data: detail, isLoading: detailLoading } = useGetVerseDetail(detailParams, {
    query: {
      enabled: !!verseKey && (tab === "ctx" || tab === "tafsir"),
      queryKey: getGetVerseDetailQueryKey(detailParams),
    },
  });

  const qafCompareParams = { verseKey, bookQuery: selectedScholar.query, limit: 2 };
  const { data: qafCompare, isLoading: qafCompareLoading } = useSearchQafTafsir(qafCompareParams, {
    query: {
      enabled: !!verseKey && tab === "tafsir" && mufassir !== "default",
      queryKey: getSearchQafTafsirQueryKey(qafCompareParams),
    },
  });

  const { data: videosData, isLoading: videosLoading } = useListVerseVideos(verseKey, {
    query: {
      enabled: !!verseKey,
      queryKey: getListVerseVideosQueryKey(verseKey),
    },
  });

  const translateQafExcerpt = async (passageId: string, text: string, bookTitle: string, authorName: string) => {
    setTranslatingId(passageId);
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/qaf/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passageId, text, bookTitle, authorName, verseKey }),
      });
      if (!res.ok) return;
      const json = (await res.json()) as { englishText?: string };
      if (json.englishText) {
        setTranslatedPassages((prev) => ({ ...prev, [passageId]: json.englishText! }));
      }
    } finally {
      setTranslatingId(null);
    }
  };

  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [verseKey, tab]);

  return (
    <aside
      className="lg:col-span-4 lg:sticky lg:top-[5.25rem] self-start lg:max-h-[calc(100dvh-6.25rem)] flex flex-col rounded-3xl border border-[#1E2A2B] bg-[#FBF8F1] overflow-hidden"
      data-testid="panel-study-drawer"
    >
      <div className="shrink-0 p-6 border-b border-[#1E2A2B]/15 bg-[#1E2A2B] text-[#FBF8F1] flex items-start justify-between gap-3">
        <div>
          <div className="text-[10px] uppercase tracking-[0.2em] opacity-70 font-mono">Study drawer</div>
          <div className="font-display text-4xl mt-1 leading-none">
            {verse ? `Verse ${verse.verseKey}` : "Select a verse"}
          </div>
        </div>
        {verse && (
          <Link
            href={`/verse/${verse.verseKey}`}
            data-testid="link-full-verse-study"
            className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider px-3 py-1.5 rounded-full border border-[#FBF8F1]/25 text-[#FBF8F1]/90 hover:bg-[#FBF8F1] hover:text-[#1E2A2B] transition-colors shrink-0"
          >
            Full page <ArrowUpRight className="h-3 w-3" />
          </Link>
        )}
      </div>

      <div className="shrink-0 flex border-b border-[#1E2A2B]/15">
        {STUDY_TABS.map(({ key, label, icon: Icon }) => {
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onTabChange(key)}
              data-testid={`button-drawer-tab-${key}`}
              className="flex-1 flex flex-col items-center gap-1 py-3 text-[11px] font-medium transition-colors"
              style={{
                borderBottom: active ? "3px solid #8F5A6E" : "3px solid transparent",
                color: active ? "#1E2A2B" : "#6B6A60",
              }}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          );
        })}
      </div>

      <div ref={bodyRef} className="p-5 space-y-3 flex-1 min-h-0 overflow-y-auto">
        {!verse && (
          <p className="text-sm text-[#6B6A60] py-8 text-center">
            Tap any verse on the page to inspect its Arabic word roots, historical context, classical tafsir, and lectures.
          </p>
        )}

        {verse && tab === "morph" && (
          <>
            {morphLoading && (
              <div className="space-y-3 animate-pulse">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-20 rounded-2xl bg-[#1E2A2B]/5" />
                ))}
              </div>
            )}
            {!morphLoading && morph?.words && morph.words.length > 0 && (
              <div className="space-y-2.5">
                {morph.words.slice(0, 8).map((w) => (
                  <div
                    key={w.position}
                    className="rounded-2xl border border-[#1E2A2B]/15 p-3.5 flex justify-between items-center gap-3 bg-[#FBF8F1]"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#1E2A2B] truncate">
                        {w.translation || w.transliteration || `Word ${w.position}`}
                      </div>
                      {w.transliteration && (
                        <div className="text-xs italic text-[#6B6A60] truncate">{w.transliteration}</div>
                      )}
                      <div className="text-[10px] mt-1 uppercase tracking-wider font-mono text-[#8F5A6E] truncate">
                        {[w.partOfSpeech, w.root ? `root ${w.root}` : null].filter(Boolean).join(" · ") || "Arabic word"}
                      </div>
                    </div>
                    <div dir="rtl" lang="ar" className="text-2xl md:text-3xl font-arabic shrink-0 text-[#1E2A2B]">
                      {w.textUthmani}
                    </div>
                  </div>
                ))}
                {morph.words.length > 8 && (
                  <Link
                    href={`/verse/${verse.verseKey}`}
                    className="block text-center text-xs font-mono uppercase tracking-wider text-[#8F5A6E] pt-2 hover:underline"
                  >
                    View all {morph.words.length} words on full study page →
                  </Link>
                )}
              </div>
            )}
            {!morphLoading && (!morph?.words || morph.words.length === 0) && (
              <p className="text-sm text-[#6B6A60] py-6">
                Word-by-word morphology is loading or unavailable for this verse.{" "}
                <Link href={`/verse/${verse.verseKey}`} className="text-[#8F5A6E] underline">
                  Open full study page
                </Link>
              </p>
            )}
            <TafsirVideoLinks
              verseKey={verse.verseKey}
              surahName={surahName}
              topic="morphology"
              verifiedVideos={videosData?.videos}
              compact
            />
          </>
        )}

        {verse && tab === "ctx" && (
          <>
            {seerahLink && (
              <Link
                href={`/seerah?chapter=${seerahLink.chapterId}`}
                data-testid={`link-drawer-seerah-${seerahLink.chapterId}`}
                className="block rounded-2xl border border-[#8F5A6E]/35 bg-[#8F5A6E]/10 p-3.5 hover:bg-[#8F5A6E]/15 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.16em] text-[#8F5A6E]">
                  <span className="inline-flex items-center gap-1.5">
                    <Compass className="h-3.5 w-3.5" /> Connected Seerah Event
                  </span>
                  <span>Open Chapter →</span>
                </div>
                <p className="font-display text-lg text-[#1E2A2B] mt-1 leading-snug">
                  Event {String(seerahLink.chapterOrder).padStart(2, "0")}: {seerahLink.chapterTitle}
                </p>
                <p className="text-[11px] font-mono text-[#6B6A60] mt-0.5">
                  {seerahLink.era} · {seerahLink.yearLabel}
                </p>
              </Link>
            )}

            {detailLoading && (
              <div className="space-y-3 animate-pulse">
                <div className="h-6 w-40 rounded-full bg-[#1E2A2B]/10" />
                <div className="h-28 rounded-2xl bg-[#1E2A2B]/5" />
              </div>
            )}
            {!detailLoading && detail && (
              <div className="space-y-3">
                <span className="inline-block text-xs px-3 py-1 rounded-full bg-[#B9C7A4] text-[#1E2A2B] font-medium">
                  Asbab al-Nuzul · {detail.historicalContext.revelationPeriod}
                </span>
                {detail.historicalContext.exactMatch ? (
                  <p className="text-sm leading-relaxed text-[#1E2A2B] whitespace-pre-line">
                    {detail.historicalContext.exactMatch.text.slice(0, 620)}
                    {detail.historicalContext.exactMatch.text.length > 620 ? "…" : ""}
                  </p>
                ) : (
                  <>
                    <p className="text-sm leading-relaxed text-[#6B6A60]">
                      Imam al-Wahidi&apos;s <span className="italic">Asbab al-Nuzul</span> does not record a standalone
                      occasion for {verse.verseKey}; it was revealed as general guidance in Surah {detail.surahName}.
                    </p>
                    {detail.historicalContext.surahOccasions.slice(0, 1).map((occ) => (
                      <div key={occ.verseKey} className="rounded-2xl border border-[#1E2A2B]/15 p-3.5 bg-[#F3EEE4]/60">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-[#8F5A6E]">
                          Surah Occasion · {occ.verseKey}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#1E2A2B] line-clamp-5">{occ.text}</p>
                      </div>
                    ))}
                  </>
                )}
                <Link
                  href={`/verse/${verse.verseKey}`}
                  className="inline-flex items-center gap-1 text-xs font-mono uppercase tracking-wider text-[#8F5A6E] hover:underline pt-1"
                >
                  Read full historical context <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            )}
            <TafsirVideoLinks
              verseKey={verse.verseKey}
              surahName={detail?.surahName || surahName}
              topic="context"
              verifiedVideos={videosData?.videos}
              compact
            />
          </>
        )}

        {verse && tab === "tafsir" && (
          <>
            {/* Multiple Classical Tafsir Comparison Switcher */}
            <div className="space-y-2" data-testid="panel-tafsir-comparison">
              <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#6B6A60]">
                Compare Classical Mufassirun
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CLASSICAL_MUFASSIRUN.map((m) => {
                  const active = mufassir === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMufassir(m.id)}
                      data-testid={`button-compare-tafsir-${m.id}`}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                        active
                          ? "bg-[#8F5A6E] text-[#FBF8F1] border-[#8F5A6E]"
                          : "bg-transparent text-[#6B6A60] border-[#1E2A2B]/20 hover:border-[#8F5A6E] hover:text-[#1E2A2B]"
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {mufassir === "default" ? (
              <>
                {detailLoading && (
                  <div className="space-y-3 animate-pulse">
                    <div className="h-6 w-36 rounded-full bg-[#1E2A2B]/10" />
                    <div className="h-32 rounded-2xl bg-[#1E2A2B]/5" />
                  </div>
                )}
                {!detailLoading && detail && (
                  <div className="space-y-3">
                    <span className="inline-block text-xs px-3 py-1 rounded-full border border-[#8F5A6E]/35 bg-[#8F5A6E]/10 text-[#1E2A2B] font-medium">
                      {detail.tafsir.tafsirName}
                    </span>
                    <p className="text-sm leading-relaxed text-[#1E2A2B] whitespace-pre-line">
                      {detail.tafsir.text.slice(0, 680)}
                      {detail.tafsir.text.length > 680 ? "…" : ""}
                    </p>
                    <Link
                      href={`/verse/${verse.verseKey}`}
                      className="inline-flex items-center gap-1 text-xs font-mono uppercase tracking-wider text-[#8F5A6E] hover:underline pt-1"
                    >
                      Open full tafsir &amp; Qaf library <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl border border-[#8F5A6E]/25 bg-[#8F5A6E]/8 p-2.5 flex items-start gap-2 text-[11px] leading-snug text-[#1E2A2B]">
                  <Info className="h-3.5 w-3.5 text-[#8F5A6E] shrink-0 mt-0.5" />
                  <span>
                    Verbatim classical Arabic from <strong>{selectedScholar.label}</strong> ({selectedScholar.subtitle}) via Qaf. English renderings are machine-assisted — consult the Arabic text for precision.
                  </span>
                </div>

                {qafCompareLoading ? (
                  <div className="py-8 text-center text-xs text-[#6B6A60] flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-[#8F5A6E]" />
                    Searching {selectedScholar.label} in Qaf…
                  </div>
                ) : qafCompare?.passages && qafCompare.passages.length > 0 ? (
                  <div className="space-y-3">
                    {qafCompare.passages.slice(0, 2).map((p) => {
                      const eng = translatedPassages[p.id];
                      const isTranslating = translatingId === p.id;
                      return (
                        <div
                          key={p.id}
                          className="rounded-2xl border border-[#1E2A2B]/15 bg-[#F3EEE4]/65 p-3.5 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-[#8F5A6E]">
                            <span className="truncate">{p.bookTitle}</span>
                            {p.citation && <span className="shrink-0 text-[#6B6A60]">{p.citation}</span>}
                          </div>

                          {eng ? (
                            <div className="space-y-1">
                              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8F5A6E]">
                                AI-Assisted English Rendering
                              </p>
                              <p className="text-xs leading-relaxed text-[#1E2A2B] whitespace-pre-line">
                                {eng.slice(0, 520)}
                                {eng.length > 520 ? "…" : ""}
                              </p>
                            </div>
                          ) : (
                            <p
                              dir="rtl"
                              lang="ar"
                              className="font-arabic text-lg leading-[2.0] text-[#1E2A2B] line-clamp-5"
                            >
                              {p.text}
                            </p>
                          )}

                          <div className="flex items-center justify-between gap-2 pt-1">
                            {!eng && (
                              <button
                                type="button"
                                disabled={isTranslating}
                                onClick={() =>
                                  void translateQafExcerpt(p.id, p.text, p.bookTitle, p.authorName)
                                }
                                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium bg-[#1E2A2B] text-[#FBF8F1] hover:opacity-90 disabled:opacity-60"
                              >
                                {isTranslating ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Languages className="h-3 w-3" />
                                )}
                                {isTranslating ? "Translating…" : "AI-Assisted English"}
                              </button>
                            )}
                            {p.url && (
                              <a
                                href={p.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] font-mono text-[#6B6A60] hover:text-[#8F5A6E] ml-auto"
                              >
                                Qaf <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    <Link
                      href={`/verse/${verse.verseKey}`}
                      className="inline-flex items-center gap-1 text-xs font-mono uppercase tracking-wider text-[#8F5A6E] hover:underline"
                    >
                      Open full multi-tafsir view <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                ) : (
                  <p className="text-xs text-[#6B6A60] py-4">
                    No direct passage from {selectedScholar.label} returned for {verse.verseKey}.{" "}
                    <Link href={`/verse/${verse.verseKey}`} className="text-[#8F5A6E] underline">
                      Explore full Qaf library
                    </Link>
                  </p>
                )}
              </div>
            )}

            <TafsirVideoLinks
              verseKey={verse.verseKey}
              surahName={detail?.surahName || surahName}
              topic="tafsir"
              verifiedVideos={videosData?.videos}
              compact
            />
          </>
        )}

        {verse && tab === "video" && (
          <>
            {videosLoading && (
              <div className="space-y-3 animate-pulse">
                {[0, 1].map((i) => (
                  <div key={i} className="h-20 rounded-2xl bg-[#1E2A2B]/5" />
                ))}
              </div>
            )}
            {!videosLoading && videosData && (
              <div className="space-y-2.5">
                {videosData.videos.length > 0 ? (
                  videosData.videos.slice(0, 4).map((vid, idx) => (
                    <a
                      key={vid.id}
                      href={`https://www.youtube.com/watch?v=${vid.youtubeId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex gap-3 items-center rounded-2xl border border-[#1E2A2B]/15 p-3 hover:bg-[#F3EEE4]/70 transition-colors"
                    >
                      <div
                        className="w-16 h-12 rounded-xl flex items-center justify-center shrink-0 text-[#FBF8F1]"
                        style={{ background: ["#6B1826", "#8F5A6E", "#1E2A2B", "#6B1826"][idx % 4] }}
                      >
                        <PlayCircle className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#1E2A2B] line-clamp-2 leading-snug">{vid.title}</div>
                        <div className="text-xs text-[#6B6A60] flex items-center gap-1 mt-0.5">
                          <Clock className="h-3 w-3" /> {vid.channelName || "Study lecture"}
                        </div>
                      </div>
                    </a>
                  ))
                ) : (
                  <p className="text-sm text-[#6B6A60] py-2">Watch tafsir lectures for this Surah from the scholars below:</p>
                )}
                <TafsirVideoLinks
                  verseKey={verse.verseKey}
                  surahName={surahName}
                  topic="videos"
                  verifiedVideos={videosData.videos}
                  compact
                />
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                  <a
                    href={videosData.searchUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono uppercase tracking-wider text-[#1E2A2B] hover:text-[#8F5A6E]"
                  >
                    Search YouTube <ExternalLink className="h-3 w-3" />
                  </a>
                  <Link
                    href={`/verse/${verse.verseKey}`}
                    className="inline-flex items-center gap-1 text-xs font-mono uppercase tracking-wider text-[#8F5A6E] hover:underline"
                  >
                    Add video <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}

function ReflectModal({
  verse,
  edition,
  onClose,
}: {
  verse: PageVerse;
  edition: string;
  onClose: () => void;
}) {
  const storageKey = `verses-reflection:${verse.verseKey}`;
  const [reflection, setReflection] = useState(() => {
    try {
      return localStorage.getItem(storageKey) ?? "";
    } catch {
      return "";
    }
  });

  const detailParams = { verseKey: verse.verseKey, edition };
  const { data: detail } = useGetVerseDetail(detailParams, {
    query: {
      queryKey: getGetVerseDetailQueryKey(detailParams),
    },
  });

  const saveReflection = (val: string) => {
    setReflection(val);
    try {
      localStorage.setItem(storageKey, val);
    } catch {
      // ignore storage errors
    }
  };

  const contextSnippet =
    detail?.historicalContext.exactMatch?.text.slice(0, 260) ||
    `Surah ${verse.surahName} (${verse.verseKey}) — pause with the wording of this verse and note what resonates with you today.`;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: "rgba(20, 29, 29, 0.48)", backdropFilter: "blur(5px)" }}
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="verse-reflect-title"
        className="w-full max-w-xl overflow-hidden rounded-[2rem] border border-[#1E2A2B] bg-[#FBF8F1] text-[#1E2A2B] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 p-6 border-b border-[#1E2A2B]/15 bg-[#6B1826] text-[#FBF8F1]">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] font-mono text-[#FBF8F1]/80">
              A moment to reflect
            </p>
            <h2 id="verse-reflect-title" className="font-display text-4xl mt-1 leading-none">
              {verse.surahName} · {verse.verseKey}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-[#FBF8F1]/30 bg-black/20 text-[#FBF8F1] flex items-center justify-center hover:bg-[#FBF8F1] hover:text-[#1E2A2B] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 md:p-8 max-h-[75vh] overflow-y-auto">
          <p dir="rtl" lang="ar" className="text-3xl md:text-4xl text-right font-arabic leading-[2.1]">
            {verse.arabicText}
          </p>
          <p className="mt-4 text-lg leading-relaxed text-[#2D3637]">{verse.translationText}</p>

          <div className="mt-6 rounded-2xl border border-[#1E2A2B]/15 p-5 bg-[#F3EEE4]">
            <p className="text-xs uppercase tracking-[0.16em] font-mono text-[#8F5A6E]">Take this with you</p>
            <p className="mt-2 font-display text-xl leading-snug text-[#1E2A2B]">{contextSnippet}</p>
            <label className="block mt-5 text-sm font-semibold" htmlFor="reflection-note">
              Your reflection
            </label>
            <textarea
              id="reflection-note"
              rows={3}
              value={reflection}
              onChange={(e) => saveReflection(e.target.value)}
              placeholder="What stands out to you in this verse?"
              className="mt-2 w-full resize-y rounded-xl border border-[#1E2A2B]/20 bg-[#FBF8F1] p-3 text-sm outline-none focus:ring-2 focus:ring-[#8F5A6E]/40"
            />
            <p className="mt-1.5 text-[11px] text-[#6B6A60]">Saved automatically on this device.</p>
          </div>
        </div>
      </section>
    </div>,
    document.body,
  );
}

function QuickJumpModal({
  currentPage,
  surahs,
  onJumpPage,
  onJumpVerse,
  onClose,
}: {
  currentPage: number;
  surahs: Array<{ number: number; nameEnglish: string; nameArabic: string; startPage: number }>;
  onJumpPage: (page: number) => void;
  onJumpVerse: (verseKey: string) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<"page" | "juz" | "surah">("page");
  const [pageInput, setPageInput] = useState(String(currentPage));
  const [surahQuery, setSurahQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleQuickSubmit = (e: FormEvent) => {
    e.preventDefault();
    const raw = pageInput.trim();
    if (/^\d{1,3}:\d{1,3}$/.test(raw)) {
      onJumpVerse(raw);
      onClose();
      return;
    }
    const num = Number(raw);
    if (Number.isFinite(num) && num >= 1 && num <= 604) {
      onJumpPage(Math.round(num));
      onClose();
    }
  };

  const filteredSurahs = useMemo(() => {
    const q = surahQuery.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        s.nameEnglish.toLowerCase().includes(q) ||
        s.nameArabic.includes(surahQuery.trim()) ||
        String(s.number) === q,
    );
  }, [surahs, surahQuery]);

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Jump to Page, Juz, Surah, or Verse"
        data-testid="modal-quick-jump"
        className="w-full max-w-xl rounded-3xl border border-[#1E2A2B]/20 bg-[#FBF8F1] text-[#1E2A2B] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#1E2A2B]/15 bg-[#1E2A2B] text-[#FBF8F1] flex items-center justify-between">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#FBF8F1]/75">
              Keyboard &amp; Quick Jump · Press / or ⌘K anytime
            </p>
            <h2 className="font-display text-3xl leading-none mt-1">Jump in the Mushaf</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close jump modal"
            className="h-8 w-8 rounded-full border border-[#FBF8F1]/25 flex items-center justify-center hover:bg-[#FBF8F1] hover:text-[#1E2A2B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 pt-4 flex items-center gap-2">
          {(
            [
              { id: "page", label: "Page / Verse" },
              { id: "juz", label: "Juz 1–30" },
              { id: "surah", label: "Surahs (114)" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              data-testid={`button-jump-tab-${t.id}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-mono border transition-colors ${
                tab === t.id
                  ? "bg-[#8F5A6E] text-[#FBF8F1] border-[#8F5A6E]"
                  : "border-[#1E2A2B]/20 text-[#6B6A60] hover:text-[#1E2A2B]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {tab === "page" && (
            <form onSubmit={handleQuickSubmit} className="space-y-4">
              <label className="block text-xs font-mono uppercase tracking-wider text-[#6B6A60]">
                Enter a Mushaf Page (1–604) or Verse Key (e.g. 2:255)
              </label>
              <div className="flex gap-2">
                <input
                  autoFocus
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  placeholder="e.g. 42 or 2:255"
                  data-testid="input-modal-jump"
                  className="flex-1 rounded-full border border-[#1E2A2B]/25 bg-[#F3EEE4]/60 px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#8F5A6E]/40"
                />
                <button
                  type="submit"
                  data-testid="button-modal-jump-go"
                  className="px-6 py-2.5 rounded-full bg-[#8F5A6E] text-[#FBF8F1] text-sm font-medium hover:opacity-90"
                >
                  Go
                </button>
              </div>
              <p className="text-xs text-[#6B6A60]">
                Tip: Use <kbd className="px-1.5 py-0.5 rounded border border-[#1E2A2B]/20 font-mono text-[11px]">←</kbd> and{" "}
                <kbd className="px-1.5 py-0.5 rounded border border-[#1E2A2B]/20 font-mono text-[11px]">→</kbd> arrow keys on the Mushaf to turn pages.
              </p>
            </form>
          )}

          {tab === "juz" && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {JUZ_START_PAGES.map((j) => (
                <button
                  key={j.juz}
                  type="button"
                  onClick={() => {
                    onJumpPage(j.page);
                    onClose();
                  }}
                  data-testid={`button-jump-juz-${j.juz}`}
                  className="text-left rounded-xl border border-[#1E2A2B]/15 bg-[#F3EEE4]/55 px-3 py-2.5 hover:border-[#8F5A6E] hover:bg-[#8F5A6E]/10 transition-colors"
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-semibold text-[#1E2A2B]">Juz {j.juz}</span>
                    <span className="text-[#8F5A6E]">p. {j.page}</span>
                  </div>
                  <p className="text-[11px] text-[#6B6A60] truncate mt-0.5">{j.label}</p>
                </button>
              ))}
            </div>
          )}

          {tab === "surah" && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="h-4 w-4 text-[#6B6A60] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  autoFocus
                  value={surahQuery}
                  onChange={(e) => setSurahQuery(e.target.value)}
                  placeholder="Filter Surah by name or number…"
                  className="w-full rounded-full border border-[#1E2A2B]/20 bg-[#F3EEE4]/60 pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#8F5A6E]/40"
                />
              </div>
              <div className="divide-y divide-[#1E2A2B]/10 max-h-72 overflow-y-auto rounded-2xl border border-[#1E2A2B]/15">
                {filteredSurahs.map((s) => (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => {
                      onJumpPage(s.startPage);
                      onClose();
                    }}
                    className="w-full px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-[#8F5A6E]/10 text-left transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs text-[#8F5A6E] w-7">{s.number}.</span>
                      <span className="font-display text-lg text-[#1E2A2B] truncate">{s.nameEnglish}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span dir="rtl" lang="ar" className="font-arabic text-lg text-[#6B6A60]">
                        {s.nameArabic}
                      </span>
                      <span className="font-mono text-[11px] text-[#6B6A60]">p. {s.startPage}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function PageSkeleton() {
  return (
    <div className="space-y-8 py-8 px-6 animate-pulse">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="space-y-3">
          <div className="h-8 bg-[#1E2A2B]/10 rounded ml-auto w-[85%]" />
          <div className="h-8 bg-[#1E2A2B]/10 rounded ml-auto w-[62%]" />
          <div className="h-5 bg-[#1E2A2B]/5 rounded w-[78%]" />
        </div>
      ))}
    </div>
  );
}

export default function Reader() {
  const params = useParams<{ pageNumber?: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [edition, setEdition] = useEditionPref();
  const [readingMode, setReadingMode] = useReadingModePref();
  const [tajweedPref, setTajweedPref] = useTajweedPref();
  const tajweedEnabled = tajweedPref === "on";
  const isTranslationOnly = readingMode === "translation";
  const [openingVerseKey, setOpeningVerseKey] = useState<string | null>(null);
  const { toggle, pending } = useToggleBookmark();
  const [dirSign, setDirSign] = useState(1);
  const [jump, setJump] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [studyTab, setStudyTab] = useState<StudyTabKey>("morph");
  const [reflectVerse, setReflectVerse] = useState<PageVerse | null>(null);
  const [jumpOpen, setJumpOpen] = useState(false);
  const manualSelectUntilRef = useRef<number>(0);
  const navigatingVerseRef = useRef<string | null>(null);
  const recitation = useRecitation();

  const q = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
  const raw = Number(params.pageNumber ?? q.get("page") ?? 1);
  const pageNumber = Math.min(604, Math.max(1, Number.isFinite(raw) ? Math.round(raw) : 1));
  const qp = { pageNumber, edition };

  const { data, isLoading, isError, refetch } = useGetPage(qp, {
    query: { enabled: !!pageNumber, queryKey: getGetPageQueryKey(qp), placeholderData: (p) => p },
  });
  const { data: surahsData } = useListSurahs();

  // Fetch Asbab al-Nuzul -> Seerah cross-links map
  const { data: seerahLinksData } = useQuery<{ links: Record<string, SeerahVerseLink> }>({
    queryKey: ["seerah-verse-links"],
    queryFn: async () => {
      const res = await fetch(`${import.meta.env.BASE_URL}api/seerah/verse-links`);
      if (!res.ok) return { links: {} };
      return res.json();
    },
    staleTime: 1000 * 60 * 30,
  });
  const seerahLinks = seerahLinksData?.links ?? {};

  useEffect(() => {
    if (data?.verses && data.verses.length > 0) {
      const stillOnPage = selectedKey && data.verses.some((v) => v.verseKey === selectedKey);
      if (!stillOnPage) {
        setSelectedKey(data.verses[0].verseKey);
      }
    }
  }, [data?.pageNumber, data?.verses, selectedKey]);

  const go = (n: number, sign: number) => {
    if (n < 1 || n > 604) return;
    setDirSign(sign);
    navigate(`/page/${n}`);
  };

  // Keyboard navigation: ArrowLeft / ArrowRight to turn pages, / or Cmd+K or g to open Quick Jump
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setJumpOpen(true);
        return;
      }
      if (isTyping || jumpOpen || reflectVerse) return;

      if (e.key === "/" || e.key.toLowerCase() === "g") {
        e.preventDefault();
        setJumpOpen(true);
      } else if (e.key === "ArrowLeft" && pageNumber > 1) {
        e.preventDefault();
        go(pageNumber - 1, -1);
      } else if (e.key === "ArrowRight" && pageNumber < 604) {
        e.preventDefault();
        go(pageNumber + 1, 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pageNumber, jumpOpen, reflectVerse]);

  const selectedVerse = useMemo(() => {
    if (!data?.verses || data.verses.length === 0) return null;
    return data.verses.find((v) => v.verseKey === selectedKey) ?? data.verses[0];
  }, [data?.verses, selectedKey]);

  const primarySurah = useMemo(() => {
    const firstVerse = data?.verses?.[0];
    if (!firstVerse || !surahsData) return null;
    return surahsData.find((s) => s.number === firstVerse.surahNumber) ?? null;
  }, [data?.verses, surahsData]);

  const pageQueue = useMemo(
    () =>
      (data?.verses ?? []).map((v) => ({
        verseKey: v.verseKey,
        surahNumber: v.surahNumber,
        ayahNumber: v.ayahNumber,
        surahName: v.surahName,
      })),
    [data?.verses],
  );

  useEffect(() => {
    if (
      recitation.track?.mode === "ayah" &&
      recitation.track.verseKey &&
      data?.verses?.some((v) => v.verseKey === recitation.track?.verseKey)
    ) {
      setSelectedKey(recitation.track.verseKey);
    }
  }, [recitation.track?.mode, recitation.track?.verseKey, data?.verses]);

  const isPrimarySurahPlaying =
    !!primarySurah &&
    recitation.isPlaying &&
    recitation.track?.mode === "surah" &&
    recitation.track.surahNumber === primarySurah.number;

  // Scroll-sync: as the user scrolls down the Mushaf page, update the Study Drawer to the verse in view
  useEffect(() => {
    if (isTranslationOnly || !data?.verses || data.verses.length <= 1) return;
    let rafId = 0;

    const pickVisibleVerse = () => {
      rafId = 0;
      if (Date.now() < manualSelectUntilRef.current) return;
      if (recitation.isPlaying && recitation.track?.mode === "ayah") return;

      const cards = document.querySelectorAll<HTMLElement>("[data-verse-key]");
      if (cards.length === 0) return;

      // Target reading line ~28% down the viewport (just beneath the sticky nav bar)
      const anchorY = Math.max(140, window.innerHeight * 0.28);
      let bestKey: string | null = null;
      let bestDist = Infinity;

      cards.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 80 || rect.top > window.innerHeight) return;
        const dist = Math.abs(rect.top - anchorY);
        if (dist < bestDist) {
          bestDist = dist;
          bestKey = el.dataset.verseKey ?? null;
        }
      });

      if (bestKey) {
        setSelectedKey((prev) => (prev === bestKey ? prev : bestKey));
      }
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(pickVisibleVerse);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isTranslationOnly, data?.pageNumber, data?.verses, recitation.isPlaying, recitation.track?.mode]);

  const openVerseStudy = (verseKey: string) => {
    if (navigatingVerseRef.current === verseKey) return;
    navigatingVerseRef.current = verseKey;
    manualSelectUntilRef.current = Date.now() + 1400;
    setSelectedKey(verseKey);
    setOpeningVerseKey(verseKey);
    window.setTimeout(() => {
      setOpeningVerseKey(null);
      navigatingVerseRef.current = null;
      navigate(`/verse/${verseKey}`);
    }, 120);
  };

  const handleVerseClick = (verseKey: string) => {
    openVerseStudy(verseKey);
  };

  const handleVerseHighlight = (verseKey: string) => {
    const sel = window.getSelection?.();
    if (sel && sel.toString().trim().length > 0) {
      openVerseStudy(verseKey);
    }
  };

  const onJump = (e: FormEvent) => {
    e.preventDefault();
    const n = Number(jump);
    if (n >= 1 && n <= 604) {
      go(n, n > pageNumber ? 1 : -1);
      setJump("");
    } else {
      toast({ title: "Pages run from 1 to 604" });
    }
  };

  const verseRangeLabel =
    data?.verses && data.verses.length > 0
      ? `${data.verses[0].verseKey} — ${data.verses[data.verses.length - 1].verseKey}`
      : `Page ${pageNumber}`;

  const revelationLabel = primarySurah
    ? primarySurah.revelationType.toLowerCase() === "medinan"
      ? "Madani"
      : "Makki"
    : "";

  return (
    <div className="mx-auto max-w-[1360px] px-4 md:px-10 pt-5 md:pt-6 pb-12">
      {/* Burgundy Masthead + Interactive Folio Bar */}
      <section className="pb-5 border-b border-[#1E2A2B]/15">
        {primarySurah && (
          <div className="mb-3 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              data-testid="button-listen-surah"
              onClick={() =>
                recitation.playSurah(
                  primarySurah.number,
                  primarySurah.nameEnglish,
                  pageQueue[0],
                )
              }
              title={`Listen to full Surah recitation by ${recitation.reciter.name}`}
              className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium border border-[#8F5A6E] bg-[#8F5A6E] text-[#FBF8F1] transition-all hover:opacity-90"
            >
              {isPrimarySurahPlaying ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
              <span>{isPrimarySurahPlaying ? "Pause Surah" : "Listen to Surah"}</span>
            </button>
            <ReciterSelect variant="masthead" />
          </div>
        )}

        <MangoldMasthead tone="burgundy" className="px-5 md:px-7 py-5">
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
            <div className="min-w-0">
              <div className="text-[11px] uppercase tracking-[0.18em] font-mono text-[#FBF8F1]/90">
                {primarySurah
                  ? `Surah ${primarySurah.number} · ${revelationLabel} · ${primarySurah.ayahCount} verses · Uthmani Madani Script`
                  : `Mushaf Page ${pageNumber} of 604 · Uthmani Madani Script`}
              </div>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h1
                  className="font-display text-5xl md:text-6xl leading-none text-[#FBF8F1]"
                  data-testid="text-surahs-on-page"
                >
                  {primarySurah?.nameEnglish || data?.surahsOnPage[0] || "Opening the Mushaf"}
                </h1>
                {primarySurah?.englishTranslation && (
                  <span className="font-display text-2xl md:text-3xl italic text-[#FBF8F1]/85">
                    {primarySurah.englishTranslation}
                  </span>
                )}
              </div>
              {data && data.surahsOnPage.length > 1 && (
                <p className="mt-1.5 text-xs font-mono text-[#FBF8F1]/80">
                  Also on this page: {data.surahsOnPage.slice(1).join(" · ")}
                </p>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <EditionSelect value={edition} onChange={setEdition} variant="masthead" />
                <div
                  className="inline-flex items-center rounded-full p-0.5 border border-[#1E2A2B] bg-[#FBF8F1]"
                  role="group"
                  aria-label="Reading mode"
                >
                  <button
                    type="button"
                    data-testid="button-mode-bilingual"
                    onClick={() => setReadingMode("bilingual")}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors"
                    style={
                      !isTranslationOnly
                        ? { background: "#1E2A2B", color: "#FBF8F1" }
                        : { color: "#1E2A2B" }
                    }
                  >
                    <Languages className="h-3.5 w-3.5" /> Arabic + Translation
                  </button>
                  <button
                    type="button"
                    data-testid="button-mode-translation-only"
                    onClick={() => setReadingMode("translation")}
                    className="px-3 py-1 rounded-full text-xs font-medium transition-colors"
                    style={
                      isTranslationOnly
                        ? { background: "#1E2A2B", color: "#FBF8F1" }
                        : { color: "#1E2A2B" }
                    }
                  >
                    Translation Only
                  </button>
                </div>

                {!isTranslationOnly && (
                  <button
                    type="button"
                    data-testid="button-toggle-tajweed"
                    onClick={() => setTajweedPref(tajweedEnabled ? "off" : "on")}
                    aria-pressed={tajweedEnabled}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                      tajweedEnabled
                        ? "bg-[#FBF8F1] text-[#6B1826] border-[#FBF8F1]"
                        : "bg-black/20 text-[#FBF8F1] border-[#FBF8F1]/30 hover:bg-black/35"
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Tajweed Colors: {tajweedEnabled ? "On" : "Off"}
                  </button>
                )}
              </div>
            </div>

            {primarySurah?.nameArabic && (
              <div className="flex items-center gap-5 md:gap-7 ml-auto">
                <div className="h-12 w-px hidden sm:block bg-[#FBF8F1]/25" />
                <div
                  dir="rtl"
                  lang="ar"
                  className="text-4xl md:text-6xl leading-none font-arabic text-[#FBF8F1]"
                >
                  {primarySurah.nameArabic}
                </div>
              </div>
            )}
          </div>
        </MangoldMasthead>

        {/* Interactive Folio Bar: JUZ, clickable PAGE 1 / 604 pill, VERSES, and clear Prev/Next */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-1 pt-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => setJumpOpen(true)}
              data-testid="button-interactive-page-pill"
              title="Click or press / to jump to any Page, Juz, Surah, or Verse"
              className="inline-flex items-center gap-2 rounded-full border border-[#8F5A6E]/40 bg-[#FBF8F1] px-3.5 py-1 text-xs font-mono text-[#1E2A2B] hover:border-[#8F5A6E] hover:bg-[#8F5A6E]/10 transition-colors"
            >
              <span className="text-[10px] uppercase tracking-[0.16em] text-[#8F5A6E]">PAGE</span>
              <span className="font-semibold tabular-nums">{pageNumber} / 604</span>
              <Keyboard className="h-3 w-3 text-[#6B6A60]" />
            </button>

            <span className="flex items-baseline gap-2">
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#6B6A60] font-mono">JUZ</span>
              <span className="text-sm tabular-nums text-[#1E2A2B] font-mono">{data?.juz ? String(data.juz) : "—"}</span>
            </span>

            {data?.verses && (
              <span className="flex items-baseline gap-2">
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#6B6A60] font-mono">VERSES</span>
                <span className="text-sm tabular-nums text-[#1E2A2B] font-mono">{String(data.verses.length)}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => go(pageNumber - 1, -1)}
              disabled={pageNumber <= 1}
              data-testid="button-prev-page-top"
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-[#1E2A2B]/25 bg-[#FBF8F1] text-xs font-mono text-[#1E2A2B] hover:bg-[#1E2A2B] hover:text-[#FBF8F1] transition-colors disabled:bg-transparent disabled:border-[#1E2A2B]/22 disabled:text-[#6B6A60]/60 disabled:hover:bg-transparent disabled:hover:text-[#6B6A60]/60 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <button
              type="button"
              onClick={() => go(pageNumber + 1, 1)}
              disabled={pageNumber >= 604}
              data-testid="button-next-page-top"
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-[#1E2A2B]/25 bg-[#FBF8F1] text-xs font-mono text-[#1E2A2B] hover:bg-[#1E2A2B] hover:text-[#FBF8F1] transition-colors disabled:bg-transparent disabled:border-[#1E2A2B]/22 disabled:text-[#6B6A60]/60 disabled:hover:bg-transparent disabled:hover:text-[#6B6A60]/60 disabled:cursor-not-allowed"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Tajweed Color Legend when enabled */}
        {tajweedEnabled && !isTranslationOnly && (
          <div
            data-testid="bar-tajweed-legend"
            className="mt-3 rounded-2xl border border-[#1E2A2B]/12 bg-[#FBF8F1] px-4 py-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] font-mono"
          >
            <span className="uppercase tracking-[0.16em] text-[#6B6A60]">Tajweed Guide:</span>
            {TAJWEED_LEGEND.map((item) => (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                <span className={`font-bold text-sm ${item.className}`}>●</span>
                <span className="text-[#1E2A2B]">{item.label}</span>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Main Split */}
      <div className={isTranslationOnly ? "mx-auto max-w-4xl py-6" : "grid grid-cols-1 lg:grid-cols-12 gap-6 py-6 items-start"}>
        <div className={isTranslationOnly ? "" : "lg:col-span-8"}>
          <div style={{ perspective: 2000 }} className="relative">
            <AnimatePresence mode="wait" initial={false} custom={dirSign}>
              <motion.div
                key={pageNumber}
                custom={dirSign}
                variants={{
                  enter: (s: number) => ({ opacity: 0, x: s > 0 ? -24 : 24 }),
                  center: { opacity: 1, x: 0 },
                  exit: (s: number) => ({ opacity: 0, x: s > 0 ? 24 : -24 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.28, ease: [0.3, 0.7, 0.2, 1] }}
                className="rounded-3xl border border-[#1E2A2B]/15 bg-[#FBF8F1] overflow-hidden page-shadow"
              >
                <div className="flex justify-between items-center px-6 md:px-8 py-3.5 border-b border-[#1E2A2B]/15 text-[11px] uppercase tracking-[0.2em] text-[#6B6A60] font-mono">
                  <span>{verseRangeLabel} · Uthmani Script</span>
                  <span className="hidden sm:inline" style={isTranslationOnly ? { color: "#8F5A6E" } : undefined}>
                    {isTranslationOnly
                      ? "Click any verse to open Tafsir →"
                      : "Click, tap, or highlight any verse for full study · ← / → pages"}
                  </span>
                </div>

                {isLoading && !data ? (
                  <PageSkeleton />
                ) : isError && !data ? (
                  <ErrorState message="Check your connection and try again." onRetry={() => refetch()} />
                ) : data && data.verses.length === 0 ? (
                  <p className="text-center text-[#6B6A60] py-16">This page holds no verses in this edition.</p>
                ) : (
                  <div>
                    {data?.verses.map((v, idx) => {
                      const isSelected = isTranslationOnly
                        ? openingVerseKey === v.verseKey
                        : selectedVerse?.verseKey === v.verseKey;
                      const showSurahBanner = idx > 0 && data.verses[idx - 1].surahNumber !== v.surahNumber;
                      const seerahLink = seerahLinks[v.verseKey];
                      return (
                        <div key={v.verseKey}>
                          {showSurahBanner && (
                            <div className="px-6 md:px-8 py-3 bg-[#B9C7A4]/35 border-b border-[#1E2A2B]/15 flex items-center justify-between">
                              <span className="font-display text-2xl text-[#1E2A2B]">Surah {v.surahName}</span>
                              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#6B6A60]">
                                Surah {v.surahNumber}
                              </span>
                            </div>
                          )}
                          <article
                            onClick={() => handleVerseClick(v.verseKey)}
                            onMouseUp={() => handleVerseHighlight(v.verseKey)}
                            onTouchEnd={() => handleVerseHighlight(v.verseKey)}
                            data-verse-key={v.verseKey}
                            data-testid={`card-verse-${v.verseKey}`}
                            className={`group relative grid grid-cols-12 border-b border-[#1E2A2B]/15 cursor-pointer transition-colors ${
                              isTranslationOnly
                                ? "gap-3 md:gap-4 px-5 md:px-8 py-3.5 items-start hover:bg-[#EFE7D6]/60"
                                : "gap-4 md:gap-6 px-5 md:px-8 py-6 hover:bg-[#EFE7D6]/55"
                            }`}
                            style={{ background: isSelected ? "#EFE7D6" : undefined }}
                          >
                            {isTranslationOnly && (
                              <span
                                className="absolute left-0 top-0 bottom-0 w-1 transition-opacity"
                                style={{ background: "#8F5A6E", opacity: isSelected ? 1 : 0 }}
                              />
                            )}
                            <div
                              className={`col-span-2 sm:col-span-1 flex items-center ${
                                isTranslationOnly
                                  ? "gap-1 pt-0.5 justify-center"
                                  : "flex-col gap-2.5 pt-1"
                              }`}
                            >
                              <span
                                className={`font-display leading-none transition-colors ${
                                  isTranslationOnly
                                    ? "text-2xl md:text-[26px] group-hover:text-[#8F5A6E]"
                                    : "text-3xl md:text-4xl"
                                }`}
                                style={{ color: isSelected ? "#8F5A6E" : "#1E2A2B" }}
                              >
                                {v.ayahNumber}
                              </span>
                              <button
                                type="button"
                                disabled={pending}
                                aria-label={
                                  v.isBookmarked
                                    ? `Remove verse ${v.verseKey} from saved`
                                    : `Save verse ${v.verseKey}`
                                }
                                data-testid={`button-bookmark-${v.verseKey}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggle(v);
                                }}
                                className={`${isTranslationOnly ? "w-7 h-7" : "w-8 h-8"} flex items-center justify-center transition-transform hover:-translate-y-0.5 active:scale-90 disabled:opacity-50`}
                                style={{ color: v.isBookmarked ? "#8F5A6E" : isTranslationOnly ? "#6B6A60" : "#1E2A2B" }}
                              >
                                {v.isBookmarked ? (
                                  <Star
                                    className={isTranslationOnly ? "h-3.5 w-3.5" : "h-4 w-4"}
                                    fill="currentColor"
                                  />
                                ) : (
                                  <Star className={isTranslationOnly ? "h-3.5 w-3.5" : "h-4 w-4"} />
                                )}
                              </button>
                            </div>

                            <div className="col-span-10 sm:col-span-11">
                              {/* Asbab al-Nuzul -> Seerah Cross-Link Badge */}
                              {seerahLink && (
                                <div className="mb-2.5">
                                  <Link
                                    href={`/seerah?chapter=${seerahLink.chapterId}`}
                                    onClick={(e) => e.stopPropagation()}
                                    data-testid={`badge-seerah-link-${v.verseKey}`}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-[#8F5A6E]/35 bg-[#8F5A6E]/10 px-3 py-1 text-[11px] font-mono text-[#8F5A6E] hover:bg-[#8F5A6E] hover:text-[#FBF8F1] transition-colors"
                                  >
                                    <Compass className="h-3 w-3 shrink-0" />
                                    <span>
                                      Asbab al-Nuzul · Seerah Event {String(seerahLink.chapterOrder).padStart(2, "0")}:{" "}
                                      {seerahLink.chapterTitle}
                                    </span>
                                    <ArrowUpRight className="h-3 w-3 shrink-0" />
                                  </Link>
                                </div>
                              )}

                              {!isTranslationOnly && (
                                <p
                                  dir="rtl"
                                  lang="ar"
                                  className="text-[32px] sm:text-[36px] md:text-[38px] text-right font-arabic text-[#1E2A2B] py-1"
                                  style={{ lineHeight: 2.3 }}
                                >
                                  {renderTajweedText(v.arabicText, tajweedEnabled)}{" "}
                                  <span className="text-2xl" style={{ color: "#8F5A6E" }}>
                                    ﴿{v.ayahNumber}﴾
                                  </span>
                                </p>
                              )}

                              <div className={isTranslationOnly ? "flex items-start justify-between gap-4" : ""}>
                                <p
                                  dir={data.direction}
                                  data-testid={`text-translation-${v.verseKey}`}
                                  className={`text-[#2D3637] ${
                                    isTranslationOnly
                                      ? isUrdu(data.language)
                                        ? "font-urdu text-xl leading-[2.05]"
                                        : "text-[18px] md:text-[19px] leading-[1.52]"
                                      : isUrdu(data.language)
                                        ? "mt-3 max-w-2xl font-urdu text-xl leading-[2.25]"
                                        : "mt-3 max-w-2xl text-[18px] md:text-[20px] leading-[1.7]"
                                  }`}
                                >
                                  {v.translationText}
                                </p>

                                {isTranslationOnly && (
                                  <span
                                    className="shrink-0 mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full transition-opacity opacity-0 group-hover:opacity-100"
                                    style={{
                                      background: isSelected ? "#8F5A6E" : "#1E2A2B",
                                      color: "#FBF8F1",
                                      opacity: isSelected ? 1 : undefined,
                                    }}
                                  >
                                    <ScrollText className="h-3 w-3" />
                                    {isSelected ? "Opening…" : "Tafsir"}
                                    <ArrowUpRight className="h-3 w-3" />
                                  </span>
                                )}
                              </div>

                              {/* Refined Action Pills: Listen = Mauve, Reflect & Study = Quiet Ghost Pills */}
                              {!isTranslationOnly && (
                                <div className="flex flex-wrap items-center gap-2 mt-4">
                                  {(() => {
                                    const isVersePlaying =
                                      recitation.isPlaying &&
                                      recitation.track?.mode === "ayah" &&
                                      recitation.track.verseKey === v.verseKey;
                                    return (
                                      <button
                                        type="button"
                                        data-testid={`button-listen-${v.verseKey}`}
                                        title={`Listen to ayah recitation by ${recitation.reciter.name}`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedKey(v.verseKey);
                                          recitation.playAyah(
                                            {
                                              verseKey: v.verseKey,
                                              surahNumber: v.surahNumber,
                                              ayahNumber: v.ayahNumber,
                                              surahName: v.surahName,
                                            },
                                            pageQueue,
                                          );
                                        }}
                                        className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1 rounded-full border border-[#8F5A6E] bg-[#8F5A6E] text-[#FBF8F1] transition hover:opacity-90"
                                      >
                                        {isVersePlaying ? (
                                          <Pause className="h-3 w-3" />
                                        ) : (
                                          <Volume2 className="h-3 w-3" />
                                        )}
                                        {isVersePlaying ? "Playing" : "Listen"}
                                      </button>
                                    );
                                  })()}
                                  <button
                                    type="button"
                                    data-testid={`button-reflect-${v.verseKey}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedKey(v.verseKey);
                                      setReflectVerse(v);
                                    }}
                                    className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1 rounded-full border border-[#1E2A2B]/20 bg-transparent text-[#6B6A60] hover:bg-[#8F5A6E]/12 hover:border-[#8F5A6E]/45 hover:text-[#1E2A2B] transition-colors"
                                  >
                                    <Heart className="h-3 w-3" />
                                    Reflect
                                  </button>
                                  <button
                                    type="button"
                                    data-testid={`button-study-${v.verseKey}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openVerseStudy(v.verseKey);
                                    }}
                                    className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1 rounded-full border border-[#1E2A2B]/20 bg-transparent text-[#6B6A60] hover:bg-[#8F5A6E]/12 hover:border-[#8F5A6E]/45 hover:text-[#1E2A2B] transition-colors"
                                  >
                                    <BookOpenCheck className="h-3 w-3" />
                                    Study
                                  </button>
                                </div>
                              )}
                            </div>
                          </article>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="px-6 md:px-8 py-4 flex flex-wrap items-center justify-between gap-4 bg-[#F3EEE4]/45">
                  <button
                    type="button"
                    onClick={() => go(pageNumber - 1, -1)}
                    disabled={pageNumber <= 1}
                    data-testid="button-prev-page"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#1E2A2B]/25 bg-[#FBF8F1] text-[#1E2A2B] hover:bg-[#1E2A2B] hover:text-[#FBF8F1] disabled:bg-transparent disabled:border-[#1E2A2B]/22 disabled:text-[#6B6A60]/60 disabled:hover:bg-transparent disabled:hover:text-[#6B6A60]/60 disabled:cursor-not-allowed text-xs font-mono transition-colors"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Page {Math.max(1, pageNumber - 1)}
                  </button>
                  <form onSubmit={onJump} className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={604}
                      value={jump}
                      onChange={(e) => setJump(e.target.value)}
                      placeholder={`Page ${pageNumber}`}
                      data-testid="input-jump-page"
                      className="w-28 bg-[#FBF8F1] border border-[#1E2A2B]/20 rounded-full px-3.5 py-1.5 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#8F5A6E]/40"
                    />
                    <button
                      type="submit"
                      data-testid="button-jump-page"
                      className="px-4 py-1.5 rounded-full bg-[#1E2A2B] text-[#FBF8F1] text-xs font-mono uppercase tracking-wider hover:opacity-90"
                    >
                      Go
                    </button>
                  </form>
                  <button
                    type="button"
                    onClick={() => go(pageNumber + 1, 1)}
                    disabled={pageNumber >= 604}
                    data-testid="button-next-page"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#1E2A2B]/25 bg-[#FBF8F1] text-[#1E2A2B] hover:bg-[#1E2A2B] hover:text-[#FBF8F1] disabled:bg-transparent disabled:border-[#1E2A2B]/22 disabled:text-[#6B6A60]/60 disabled:hover:bg-transparent disabled:hover:text-[#6B6A60]/60 disabled:cursor-not-allowed text-xs font-mono transition-colors"
                  >
                    Page {Math.min(604, pageNumber + 1)} <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Sticky Live Study Drawer */}
        {!isTranslationOnly && (
          <StudyDrawer
            verse={selectedVerse}
            surahName={primarySurah?.nameEnglish || data?.surahsOnPage[0] || ""}
            edition={edition}
            tab={studyTab}
            onTabChange={setStudyTab}
            seerahLink={selectedVerse ? seerahLinks[selectedVerse.verseKey] : undefined}
          />
        )}
      </div>

      {reflectVerse && (
        <ReflectModal
          verse={reflectVerse}
          edition={edition}
          onClose={() => setReflectVerse(null)}
        />
      )}

      {jumpOpen && (
        <QuickJumpModal
          currentPage={pageNumber}
          surahs={surahsData ?? []}
          onJumpPage={(p) => go(p, p > pageNumber ? 1 : -1)}
          onJumpVerse={(vk) => navigate(`/verse/${vk}`)}
          onClose={() => setJumpOpen(false)}
        />
      )}
    </div>
  );
}
