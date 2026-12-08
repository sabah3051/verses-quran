import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useLocation, useParams } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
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
  Share2,
  X,
  Copy,
  ArrowUpRight,
  ExternalLink,
  Volume2,
  Pause,
  Languages,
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
  type PageVerse,
} from "@workspace/api-client-react";
import { useEditionPref, useReadingModePref, useToggleBookmark, isUrdu } from "@/lib/prefs";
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
}: {
  verse: PageVerse | null;
  surahName: string;
  edition: string;
  tab: StudyTabKey;
  onTabChange: (t: StudyTabKey) => void;
}) {
  const verseKey = verse?.verseKey ?? "";
  const detailParams = { verseKey, edition };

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

  const { data: videosData, isLoading: videosLoading } = useListVerseVideos(verseKey, {
    query: {
      enabled: !!verseKey,
      queryKey: getListVerseVideosQueryKey(verseKey),
    },
  });

  return (
    <aside
      className="lg:col-span-4 lg:sticky lg:top-24 self-start rounded-3xl border border-[#1E2A2B] bg-[#FBF8F1] overflow-hidden"
      data-testid="panel-study-drawer"
    >
      <div className="p-6 border-b border-[#1E2A2B]/15 bg-[#1E2A2B] text-[#FBF8F1] flex items-start justify-between gap-3">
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

      <div className="flex border-b border-[#1E2A2B]/15">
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

      <div className="p-5 space-y-3 min-h-[380px] max-h-[640px] overflow-y-auto">
        {!verse && (
          <p className="text-sm text-[#6B6A60] py-8 text-center">
            Tap any verse on the page to inspect its Arabic word roots, historical context, tafsir, and lectures.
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
            {detailLoading && (
              <div className="space-y-3 animate-pulse">
                <div className="h-6 w-36 rounded-full bg-[#1E2A2B]/10" />
                <div className="h-32 rounded-2xl bg-[#1E2A2B]/5" />
              </div>
            )}
            {!detailLoading && detail && (
              <div className="space-y-3">
                <span className="inline-block text-xs px-3 py-1 rounded-full bg-[#CFC3E6] text-[#1E2A2B] font-medium">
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

function VerseActionModal({
  verse,
  kind,
  pageNumber,
  edition,
  onClose,
}: {
  verse: PageVerse;
  kind: "reflect" | "share";
  pageNumber: number;
  edition: string;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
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
      enabled: kind === "reflect",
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

  const copyShareCard = async () => {
    const text = `${verse.arabicText}\n\n${verse.translationText}\n\nSurah ${verse.surahName} · ${verse.verseKey} — Verses`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({ title: "Verse copied to clipboard" });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast({ title: "Could not copy to clipboard", variant: "destructive" });
    }
  };

  const isReflect = kind === "reflect";
  const contextSnippet =
    detail?.historicalContext.exactMatch?.text.slice(0, 260) ||
    `Surah ${verse.surahName} (${verse.verseKey}) — pause with the wording of this verse and note what resonates with you today.`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(20, 29, 29, 0.48)", backdropFilter: "blur(5px)" }}
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="verse-action-title"
        className="w-full max-w-xl overflow-hidden rounded-[2rem] border border-[#1E2A2B] bg-[#FBF8F1] text-[#1E2A2B] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-start justify-between gap-4 p-6 border-b border-[#1E2A2B]/15"
          style={{ background: isReflect ? "#B9C7A4" : "#CFC3E6" }}
        >
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] font-mono">
              {isReflect ? "A moment to reflect" : "A shareable verse card"}
            </p>
            <h2 id="verse-action-title" className="font-display text-4xl mt-1 leading-none">
              {verse.surahName} · {verse.verseKey}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-[#1E2A2B] bg-[#FBF8F1] flex items-center justify-center hover:bg-[#1E2A2B] hover:text-[#FBF8F1] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 md:p-8 max-h-[75vh] overflow-y-auto">
          <p dir="rtl" lang="ar" className="text-3xl md:text-4xl text-right font-arabic leading-[1.95]">
            {verse.arabicText}
          </p>
          <p className="mt-4 text-lg leading-relaxed text-[#2D3637]">{verse.translationText}</p>

          {isReflect ? (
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
          ) : (
            <div className="mt-6 rounded-2xl border border-[#1E2A2B]/15 p-4 bg-[#F3EEE4] flex items-center justify-between gap-4">
              <span className="text-xs uppercase tracking-[0.16em] font-mono text-[#6B6A60]">
                Verses · Page {pageNumber}
              </span>
              <button
                type="button"
                onClick={() => void copyShareCard()}
                className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold bg-[#1E2A2B] text-[#FBF8F1] hover:opacity-90 transition-opacity"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? "Copied" : "Copy verse"}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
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
  const isTranslationOnly = readingMode === "translation";
  const [openingVerseKey, setOpeningVerseKey] = useState<string | null>(null);
  const { toggle, pending } = useToggleBookmark();
  const [dirSign, setDirSign] = useState(1);
  const [jump, setJump] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [studyTab, setStudyTab] = useState<StudyTabKey>("morph");
  const [activeAction, setActiveAction] = useState<{ kind: "reflect" | "share"; verse: PageVerse } | null>(null);
  const recitation = useRecitation();

  const q = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
  const raw = Number(params.pageNumber ?? q.get("page") ?? 1);
  const pageNumber = Math.min(604, Math.max(1, Number.isFinite(raw) ? Math.round(raw) : 1));
  const qp = { pageNumber, edition };

  const { data, isLoading, isError, refetch } = useGetPage(qp, {
    query: { enabled: !!pageNumber, queryKey: getGetPageQueryKey(qp), placeholderData: (p) => p },
  });
  const { data: surahsData } = useListSurahs();

  // Default selected verse to the first verse on the loaded page whenever page changes
  useEffect(() => {
    if (data?.verses && data.verses.length > 0) {
      const stillOnPage = selectedKey && data.verses.some((v) => v.verseKey === selectedKey);
      if (!stillOnPage) {
        setSelectedKey(data.verses[0].verseKey);
      }
    }
  }, [data?.pageNumber, data?.verses, selectedKey]);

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

  // Keep the Study Drawer synced to the actively reciting ayah on this page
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

  const handleVerseClick = (verseKey: string) => {
    setSelectedKey(verseKey);
    if (isTranslationOnly) {
      setOpeningVerseKey(verseKey);
      window.setTimeout(() => {
        setOpeningVerseKey(null);
        navigate(`/verse/${verseKey}`);
      }, 220);
    }
  };

  const go = (n: number, sign: number) => {
    if (n < 1 || n > 604) return;
    setDirSign(sign);
    navigate(`/page/${n}`);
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
      {/* Atelier Sage Surah Masthead + Typographic Folio Row */}
      <section className="pb-6 border-b border-[#1E2A2B]/15">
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
              className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium border border-[#1E2A2B] transition-all hover:-translate-y-0.5 active:translate-y-0"
              style={{
                background: isPrimarySurahPlaying ? "#8F5A6E" : "#1E2A2B",
                color: "#FBF8F1",
              }}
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
        <MangoldMasthead
          tone="burgundy"
          className="px-5 md:px-7 py-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
            <div className="min-w-0">
              <div className="text-[11px] uppercase tracking-[0.18em] font-mono text-[#FBF8F1]/90">
                {primarySurah
                  ? `Surah ${primarySurah.number} · ${revelationLabel} · ${primarySurah.ayahCount} verses`
                  : `Mushaf Page ${pageNumber} of 604`}
              </div>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h1
                  className="font-display text-5xl md:text-7xl leading-none text-[#FBF8F1]"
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

        <div className="flex flex-wrap items-center justify-between gap-4 px-2 pt-4">
          <div className="flex flex-wrap items-center gap-x-7 gap-y-2">
            {[
              ["JUZ", data?.juz ? String(data.juz) : "—"],
              ["PAGE", `${pageNumber} / 604`],
              ...(data?.verses ? [["VERSES", String(data.verses.length)]] : []),
            ].map(([label, value]) => (
              <span key={label} className="flex items-baseline gap-2">
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#6B6A60] font-mono">{label}</span>
                <span className="text-sm tabular-nums text-[#1E2A2B] font-mono">{value}</span>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => go(pageNumber - 1, -1)}
              disabled={pageNumber <= 1}
              data-testid="button-prev-page-top"
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#1E2A2B]/15 bg-[#FBF8F1] text-xs font-mono hover:bg-[#1E2A2B] hover:text-[#FBF8F1] transition-colors disabled:opacity-35"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <button
              type="button"
              onClick={() => go(pageNumber + 1, 1)}
              disabled={pageNumber >= 604}
              data-testid="button-next-page-top"
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#1E2A2B]/15 bg-[#FBF8F1] text-xs font-mono hover:bg-[#1E2A2B] hover:text-[#FBF8F1] transition-colors disabled:opacity-35"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Main Atelier Editorial Split (or compact centered reading sheet in Translation Only mode) */}
      <div className={isTranslationOnly ? "mx-auto max-w-4xl py-8" : "grid grid-cols-1 lg:grid-cols-12 gap-6 py-8"}>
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
                <div className="flex justify-between items-center px-6 md:px-8 py-4 border-b border-[#1E2A2B]/15 text-[11px] uppercase tracking-[0.2em] text-[#6B6A60] font-mono">
                  <span>{verseRangeLabel}</span>
                  <span className="hidden sm:inline" style={isTranslationOnly ? { color: "#8F5A6E" } : undefined}>
                    {isTranslationOnly ? "Click any verse to open Tafsir →" : "Tap a verse to study"}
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
                            data-testid={`card-verse-${v.verseKey}`}
                            className={`group relative grid grid-cols-12 border-b border-[#1E2A2B]/15 cursor-pointer transition-colors ${
                              isTranslationOnly
                                ? "gap-3 md:gap-4 px-5 md:px-8 py-3.5 items-start hover:bg-[#EFE7D6]/60"
                                : "gap-4 md:gap-6 px-5 md:px-8 py-7"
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
                              {!isTranslationOnly && (
                                <p
                                  dir="rtl"
                                  lang="ar"
                                  className="text-[32px] sm:text-[36px] md:text-[38px] text-right font-arabic text-[#1E2A2B]"
                                  style={{ lineHeight: 2.15 }}
                                >
                                  {v.arabicText}{" "}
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
                                        ? "font-urdu text-xl leading-[2.0]"
                                        : "text-[18px] md:text-[19px] leading-[1.52]"
                                      : isUrdu(data.language)
                                        ? "mt-3.5 max-w-2xl font-urdu text-xl leading-[2.2]"
                                        : "mt-3.5 max-w-2xl text-[18px] md:text-[20px] leading-[1.7]"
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

                              {!isTranslationOnly && (
                              <div className="flex flex-wrap items-center gap-1.5 mt-4">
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
                                      className="flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border transition hover:-translate-y-0.5"
                                      style={{
                                        borderColor: isVersePlaying
                                          ? "#8F5A6E"
                                          : isSelected
                                            ? "#1E2A2B"
                                            : "#1E2A2B22",
                                        background: isVersePlaying
                                          ? "#8F5A6E"
                                          : isSelected
                                            ? "#1E2A2B"
                                            : "transparent",
                                        color: isVersePlaying || isSelected ? "#FBF8F1" : "#6B6A60",
                                      }}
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
                                    setActiveAction({ kind: "reflect", verse: v });
                                  }}
                                  className="flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border transition hover:-translate-y-0.5"
                                  style={{
                                    borderColor: isSelected ? "#1E2A2B" : "#1E2A2B22",
                                    background: isSelected ? "#F2D57E" : "transparent",
                                    color: isSelected ? "#1E2A2B" : "#6B6A60",
                                  }}
                                >
                                  <Heart className="h-3 w-3" />
                                  Reflect
                                </button>
                                <button
                                  type="button"
                                  data-testid={`button-study-${v.verseKey}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedKey(v.verseKey);
                                    setStudyTab("morph");
                                  }}
                                  className="flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border transition hover:-translate-y-0.5"
                                  style={{
                                    borderColor: isSelected ? "#1E2A2B" : "#1E2A2B22",
                                    background: isSelected ? "#B9C7A4" : "transparent",
                                    color: isSelected ? "#1E2A2B" : "#6B6A60",
                                  }}
                                >
                                  <BookOpenCheck className="h-3 w-3" />
                                  Study
                                </button>
                                <button
                                  type="button"
                                  data-testid={`button-share-${v.verseKey}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedKey(v.verseKey);
                                    setActiveAction({ kind: "share", verse: v });
                                  }}
                                  className="flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border transition hover:-translate-y-0.5"
                                  style={{
                                    borderColor: isSelected ? "#1E2A2B" : "#1E2A2B22",
                                    background: isSelected ? "#CFC3E6" : "transparent",
                                    color: isSelected ? "#1E2A2B" : "#6B6A60",
                                  }}
                                >
                                  <Share2 className="h-3 w-3" />
                                  Share card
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
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#1E2A2B]/20 bg-[#FBF8F1] hover:bg-[#1E2A2B] hover:text-[#FBF8F1] disabled:opacity-40 text-xs font-mono transition-colors"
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
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#1E2A2B]/20 bg-[#FBF8F1] hover:bg-[#1E2A2B] hover:text-[#FBF8F1] disabled:opacity-40 text-xs font-mono transition-colors"
                  >
                    Page {Math.min(604, pageNumber + 1)} <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Sticky Live Study Drawer (shown in Arabic + Translation mode) */}
        {!isTranslationOnly && (
          <StudyDrawer
            verse={selectedVerse}
            surahName={primarySurah?.nameEnglish || data?.surahsOnPage[0] || ""}
            edition={edition}
            tab={studyTab}
            onTabChange={setStudyTab}
          />
        )}
      </div>

      {activeAction && (
        <VerseActionModal
          verse={activeAction.verse}
          kind={activeAction.kind}
          pageNumber={pageNumber}
          edition={edition}
          onClose={() => setActiveAction(null)}
        />
      )}
    </div>
  );
}
