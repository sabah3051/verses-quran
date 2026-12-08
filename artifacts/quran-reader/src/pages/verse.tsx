import { useState, type FormEvent } from "react";
import { Link, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, BookOpen, Star, Youtube, Trash2, ExternalLink, Play, Pause, Volume2, Library, Search, ChevronDown, ChevronUp, Languages, History } from "lucide-react";
import {
  useGetVerseDetail,
  getGetVerseDetailQueryKey,
  useListEditions,
  useListVerseVideos,
  getListVerseVideosQueryKey,
  useAddVerseVideo,
  useDeleteVerseVideo,
  useSearchQafTafsir,
  getSearchQafTafsirQueryKey,
  useGetQafPassage,
  getGetQafPassageQueryKey,
  useTranslateQafPassage,
  useGetVerseMorphology,
  getGetVerseMorphologyQueryKey,
  type StudyVideo,
  type QafPassage,
  type MorphologyWord,
  type HistoricalContext,
} from "@workspace/api-client-react";
import { useEditionPref, useTafsirPref, useToggleBookmark, isUrdu } from "@/lib/prefs";
import { ReciterSelect, useRecitation } from "@/lib/recitation";
import { EditionSelect } from "@/pages/reader";
import { Ornament, ErrorState } from "@/components/shell";
import { TafsirVideoLinks } from "@/components/tafsir-video-links";
import { useToast } from "@/hooks/use-toast";

function WordMorphologySection({ verseKey }: { verseKey: string }) {
  const [selectedPos, setSelectedPos] = useState<number | null>(null);
  const params = { verseKey };
  const { data, isLoading, isError } = useGetVerseMorphology(params, {
    query: {
      enabled: !!verseKey,
      queryKey: getGetVerseMorphologyQueryKey(params),
    },
  });

  if (isError) return null;

  const words = data?.words ?? [];
  const activeWord: MorphologyWord | undefined =
    words.find((w) => w.position === selectedPos) ?? words[0];

  return (
    <section className="mt-12" data-testid="section-word-morphology">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent flex items-center gap-1.5">
            <Languages className="h-3.5 w-3.5" /> Word Analysis · Quran.ai
          </p>
          <h2 className="font-display text-2xl md:text-3xl mt-1">Arabic Word Morphology</h2>
        </div>
        <p className="text-xs text-muted-foreground">Select any word to inspect its root &amp; grammar</p>
      </div>

      {isLoading && words.length === 0 ? (
        <div className="mt-4 h-28 rounded-2xl bg-muted animate-pulse" />
      ) : words.length > 0 ? (
        <div className="mt-4 rounded-2xl bg-card border border-card-border p-5 md:p-6 page-shadow">
          <div dir="rtl" lang="ar" className="flex flex-wrap gap-2.5">
            {words.map((w) => {
              const active = activeWord?.position === w.position;
              return (
                <button
                  key={w.position}
                  type="button"
                  onClick={() => setSelectedPos(w.position)}
                  data-testid={`button-word-${w.position}`}
                  className={`group flex flex-col items-center px-3.5 py-2 rounded-xl border transition-all ${
                    active
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-secondary/50 text-foreground border-border hover:border-accent/60 hover:bg-secondary"
                  }`}
                >
                  <span className="font-arabic text-2xl leading-relaxed">{w.textUthmani}</span>
                  <span
                    dir="ltr"
                    className={`text-[11px] font-medium mt-0.5 ${
                      active ? "text-primary-foreground/85" : "text-muted-foreground"
                    }`}
                  >
                    {w.translation || w.transliteration}
                  </span>
                </button>
              );
            })}
          </div>

          {activeWord && (
            <div className="mt-5 pt-5 border-t border-border/70 grid gap-4 md:grid-cols-[auto_1fr] items-start">
              <div className="flex flex-wrap gap-2">
                {activeWord.transliteration && (
                  <span className="px-3 py-1 rounded-full bg-secondary text-xs font-mono text-foreground">
                    {activeWord.transliteration}
                  </span>
                )}
                {activeWord.partOfSpeech && (
                  <span className="px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-mono uppercase tracking-wider">
                    {activeWord.partOfSpeech}
                  </span>
                )}
                {activeWord.root && (
                  <span className="px-3 py-1 rounded-full bg-secondary text-xs font-medium text-foreground">
                    Root: <span className="font-arabic text-base mx-1">{activeWord.root}</span>
                    {activeWord.rootVerseCount ? `(${activeWord.rootVerseCount} verses)` : ""}
                  </span>
                )}
                {activeWord.lemma && (
                  <span className="px-3 py-1 rounded-full bg-secondary text-xs font-medium text-foreground">
                    Lemma: <span className="font-arabic text-base mx-1">{activeWord.lemma}</span>
                  </span>
                )}
              </div>
              {activeWord.description && (
                <p className="text-sm text-muted-foreground leading-relaxed md:col-span-2">
                  {activeWord.description}
                </p>
              )}
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}

function HistoricalContextSection({
  ctx,
  surahName,
  verseKey,
}: {
  ctx: HistoricalContext;
  surahName: string;
  verseKey: string;
}) {
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  return (
    <section className="mt-14" data-testid="section-historical-context">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent flex items-center gap-1.5">
            <History className="h-3.5 w-3.5" /> Historical Context · Asbab al-Nuzul
          </p>
          <h2 className="font-display text-2xl md:text-3xl mt-1">Occasion of Revelation</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {ctx.author} · Translated by {ctx.translator}
          </p>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-wider px-3 py-1 rounded-full bg-secondary text-secondary-foreground border border-border">
          {ctx.revelationPeriod}
        </span>
      </div>

      <div className="mt-4 rounded-2xl bg-card border border-card-border p-5 md:p-7 page-shadow">
        {ctx.exactMatch ? (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="font-mono text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-accent/10 text-accent font-medium">
                Recorded Occasion · {ctx.exactMatch.verseKey}
              </span>
            </div>
            <div
              className="text-[1.02rem] leading-[1.85] text-foreground whitespace-pre-line"
              data-testid="text-asbab-exact"
            >
              {ctx.exactMatch.text}
            </div>
          </div>
        ) : (
          <div>
            <p className="text-sm md:text-[0.98rem] text-muted-foreground leading-relaxed" data-testid="text-asbab-none">
              Classical scholarship in Imam al-Wahidi&apos;s <span className="italic">Asbab al-Nuzul</span> does not
              record a standalone historical occasion for verse {verseKey}. Like most verses of the Qur&apos;an, it was
              revealed as general guidance within Surah {surahName} during the {ctx.revelationPeriod}.
            </p>
          </div>
        )}

        {ctx.surahOccasions.length > 0 && (
          <div className={ctx.exactMatch ? "mt-6 pt-5 border-t border-border/70" : "mt-5 pt-5 border-t border-border/70"}>
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground mb-3">
              Recorded Historical Occasions in Surah {surahName}
            </p>
            <div className="space-y-3">
              {ctx.surahOccasions.map((item) => {
                const isOpen = expandedKey === item.verseKey || (!ctx.exactMatch && ctx.surahOccasions.length === 1);
                return (
                  <div
                    key={item.verseKey}
                    className="rounded-xl bg-secondary/40 border border-border/80 p-4"
                    data-testid={`card-asbab-related-${item.verseKey}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        href={`/verse/${item.verseKey}`}
                        className="font-mono text-xs font-medium text-accent hover:underline"
                      >
                        Verse {item.verseKey}
                      </Link>
                      {!(!ctx.exactMatch && ctx.surahOccasions.length === 1) && (
                        <button
                          type="button"
                          onClick={() => setExpandedKey(isOpen ? null : item.verseKey)}
                          className="text-xs text-primary hover:underline flex items-center gap-1"
                        >
                          {isOpen ? (
                            <>
                              Hide <ChevronUp className="h-3.5 w-3.5" />
                            </>
                          ) : (
                            <>
                              Read occasion <ChevronDown className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      )}
                    </div>
                    <p
                      className={`mt-2 text-sm leading-relaxed text-foreground/90 whitespace-pre-line ${
                        isOpen ? "" : "line-clamp-3"
                      }`}
                    >
                      {item.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

const QAF_SCHOLARS = [
  { label: "All Tafsir Works", query: "" },
  { label: "Al-Qurtubi", query: "Qurtubi" },
  { label: "Al-Tabari", query: "Tabari" },
  { label: "Al-Razi", query: "Fakhr al-Din al-Razi" },
  { label: "Ibn Ashur", query: "Ibn Ashur" },
  { label: "Al-Baghawi", query: "Baghawi" },
];

function QafPassageCard({ passage, verseKey }: { passage: QafPassage; verseKey: string }) {
  const [expanded, setExpanded] = useState(false);
  const [englishText, setEnglishText] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"both" | "en" | "ar">("both");
  const { toast } = useToast();
  const translate = useTranslateQafPassage();

  const ctxParams = { id: passage.id, radius: 1 };
  const { data: ctx, isLoading: ctxLoading } = useGetQafPassage(ctxParams, {
    query: {
      enabled: expanded,
      queryKey: getGetQafPassageQueryKey(ctxParams),
    },
  });

  const handleTranslate = () => {
    const sourceText = ctx?.text ?? passage.text;
    translate.mutate(
      {
        data: {
          passageId: passage.id,
          text: sourceText,
          bookTitle: passage.bookTitle,
          authorName: passage.authorName,
          verseKey,
        },
      },
      {
        onSuccess: (res) => {
          setEnglishText(res.englishText);
          setViewMode("both");
        },
        onError: () => {
          toast({ title: "Could not translate this passage right now", variant: "destructive" });
        },
      },
    );
  };

  return (
    <article
      className="rounded-2xl bg-card border border-card-border p-5 md:p-6 page-shadow transition-colors hover:border-accent/40"
      data-testid={`card-qaf-passage-${passage.id}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl leading-snug text-foreground">
            {passage.bookTitle}
          </h3>
          <p className="text-sm text-muted-foreground mt-0.5">
            {passage.authorName}
            {passage.citation ? ` · ${passage.citation}` : ""}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="text-right" dir="rtl" lang="ar">
            <p className="font-arabic text-base text-primary leading-snug">{passage.bookTitleArabic}</p>
            <p className="font-arabic text-xs text-muted-foreground">{passage.authorNameArabic}</p>
          </div>
          {!englishText ? (
            <button
              type="button"
              onClick={handleTranslate}
              disabled={translate.isPending}
              data-testid={`button-translate-qaf-${passage.id}`}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-accent/10 text-accent hover:bg-accent hover:text-accent-foreground transition-colors disabled:opacity-60"
            >
              <Languages className="h-3.5 w-3.5" />
              {translate.isPending ? "Translating to English…" : "Translate to English"}
            </button>
          ) : (
            <div className="inline-flex rounded-full bg-secondary p-0.5 text-[11px] font-medium">
              {(["both", "en", "ar"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={`px-2.5 py-1 rounded-full transition-colors ${
                    viewMode === mode
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {mode === "both" ? "Both" : mode === "en" ? "English" : "Arabic"}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {englishText && (viewMode === "en" || viewMode === "both") && (
        <div
          className="mt-4 pt-4 border-t border-border/70 bg-secondary/35 rounded-xl p-4 md:p-5"
          data-testid={`text-qaf-english-${passage.id}`}
        >
          <p className="font-mono text-[10px] uppercase tracking-widest text-accent mb-2">
            AI-Assisted English Rendering · Consult Original Arabic Below for Scholarly Precision
          </p>
          <div className="text-[0.98rem] leading-[1.85] text-foreground whitespace-pre-line">
            {englishText}
          </div>
        </div>
      )}

      {(viewMode === "ar" || viewMode === "both") && (
        <>
          {expanded && ctx?.beforeText && ctx.beforeText.length > 0 && (
            <div
              dir="rtl"
              lang="ar"
              className="mt-4 pt-4 border-t border-dashed border-border/80 font-arabic text-lg leading-[2.2] text-muted-foreground whitespace-pre-line"
            >
              {ctx.beforeText.join("\n\n")}
            </div>
          )}

          <div
            dir="rtl"
            lang="ar"
            className="mt-4 pt-4 border-t border-border/70 font-arabic text-xl leading-[2.3] text-foreground whitespace-pre-line"
          >
            {ctx?.text ?? passage.text}
          </div>

          {expanded && ctx?.afterText && ctx.afterText.length > 0 && (
            <div
              dir="rtl"
              lang="ar"
              className="mt-4 pt-4 border-t border-dashed border-border/80 font-arabic text-lg leading-[2.2] text-muted-foreground whitespace-pre-line"
            >
              {ctx.afterText.join("\n\n")}
            </div>
          )}
        </>
      )}

      <div className="mt-4 pt-3 border-t border-border/50 flex flex-wrap items-center justify-between gap-3 text-xs">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          data-testid={`button-qaf-context-${passage.id}`}
          className="flex items-center gap-1.5 text-primary hover:underline font-medium"
        >
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          {ctxLoading ? "Loading surrounding pages…" : expanded ? "Hide surrounding pages" : "Read surrounding pages"}
        </button>

        <div className="flex items-center gap-4 font-mono uppercase tracking-wider text-[11px]">
          <a
            href={passage.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-muted-foreground hover:text-primary"
          >
            Qaf <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href={passage.turathUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-muted-foreground hover:text-primary"
          >
            Turath Print <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </article>
  );
}

function QafLibrary({ verseKey }: { verseKey: string }) {
  const [activeFilter, setActiveFilter] = useState("");
  const [inputVal, setInputVal] = useState("");
  const params = {
    verseKey,
    ...(activeFilter ? { bookQuery: activeFilter } : {}),
    limit: 5,
  };
  const { data, isLoading, isError, refetch } = useSearchQafTafsir(params, {
    query: {
      enabled: !!verseKey,
      queryKey: getSearchQafTafsirQueryKey(params),
      placeholderData: (p) => p,
    },
  });

  const handleFilterSubmit = (e: FormEvent) => {
    e.preventDefault();
    setActiveFilter(inputVal.trim());
  };

  return (
    <section className="mt-16" data-testid="section-qaf-library">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent flex items-center gap-1.5">
            <Library className="h-3.5 w-3.5" /> Classical Library · Qaf
          </p>
          <h2 className="font-display text-3xl mt-1">Qaf Tafsir Library</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Classical Arabic Qur&apos;an commentaries with printed volume citations and surrounding context.
          </p>
        </div>
        {data?.filterLabel && (
          <span className="font-mono text-[11px] uppercase tracking-wider px-3 py-1 rounded-full bg-secondary text-secondary-foreground">
            Filtered: {data.filterLabel}
          </span>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {QAF_SCHOLARS.map((chip) => {
          const isSelected = activeFilter.toLowerCase() === chip.query.toLowerCase();
          return (
            <button
              key={chip.label}
              type="button"
              onClick={() => {
                setActiveFilter(chip.query);
                setInputVal(chip.query);
              }}
              data-testid={`button-qaf-chip-${chip.label.toLowerCase().replace(/\s+/g, "-")}`}
              className={`px-3.5 py-1.5 rounded-full text-xs transition-colors border ${
                isSelected
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground border-input hover:bg-secondary"
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleFilterSubmit} className="mt-3 flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[14rem]">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Filter by classical exegete or tafsir title (e.g. Al-Zamakhshari, Ibn Kathir)..."
            data-testid="input-qaf-filter"
            className="w-full bg-card border border-input rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <button
          type="submit"
          data-testid="button-qaf-search"
          className="px-5 py-2 rounded-full bg-primary text-primary-foreground text-sm"
        >
          Search Qaf
        </button>
        {activeFilter && (
          <button
            type="button"
            onClick={() => {
              setActiveFilter("");
              setInputVal("");
            }}
            className="px-4 py-2 rounded-full border border-input text-sm hover:bg-secondary"
          >
            Reset
          </button>
        )}
      </form>

      {isError ? (
        <ErrorState message="Could not reach the Qaf tafsir library right now." onRetry={() => refetch()} />
      ) : isLoading && !data ? (
        <div className="mt-6 space-y-4 animate-pulse">
          <div className="h-44 rounded-xl bg-muted" />
          <div className="h-44 rounded-xl bg-muted" />
        </div>
      ) : data && !data.qafEnabled ? (
        <div className="mt-6 text-center py-10 px-6 rounded-xl border border-dashed border-input bg-card/40">
          <p className="font-display text-xl">Qaf API key not configured</p>
          <p className="text-sm text-muted-foreground mt-1">
            Add QAF_API_KEY in Secrets to enable live search across Qaf&apos;s classical tafsir library.
          </p>
        </div>
      ) : data && data.passages.length === 0 ? (
        <div className="mt-6 text-center py-10 px-6 rounded-xl border border-dashed border-input bg-card/40">
          <p className="font-display text-xl">No matching Qaf passages found</p>
          <p className="text-sm text-muted-foreground mt-1">
            Try resetting the scholar filter to search across all classical Qur&apos;an commentaries.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {data?.passages.map((p) => (
            <QafPassageCard key={p.id} passage={p} verseKey={verseKey} />
          ))}
        </div>
      )}
    </section>
  );
}

function VideoCard({ v, onDelete }: { v: StudyVideo; onDelete?: () => void }) {
  const [play, setPlay] = useState(false);
  return (
    <div className="rounded-xl overflow-hidden bg-card border border-card-border" data-testid={`card-video-${v.id}`}>
      <div className="aspect-video bg-primary relative">
        {play ? (
          <iframe
            className="absolute inset-0 w-full h-full"
            src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}?autoplay=1`}
            title={v.title}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button onClick={() => setPlay(true)} className="group absolute inset-0" data-testid={`button-play-${v.id}`}>
            <img src={v.thumbnailUrl} alt="" className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="h-14 w-14 rounded-full bg-accent text-accent-foreground flex items-center justify-center group-hover:scale-110 transition-transform">
                <Play className="h-6 w-6 fill-current" />
              </span>
            </span>
          </button>
        )}
      </div>
      <div className="p-4">
        <div className="flex gap-2 flex-wrap mb-2">
          <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-secondary">{v.source.replace("_", " ")}</span>
          {v.isExactVerseMatch && <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-accent/15 text-accent">This verse</span>}
        </div>
        <p className="font-display text-lg leading-snug">{v.title}</p>
        <p className="text-sm text-muted-foreground mt-1">{v.channelName}</p>
        {v.description && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{v.description}</p>}
        {onDelete && (
          <button onClick={onDelete} data-testid={`button-delete-video-${v.id}`} className="mt-3 flex items-center gap-1 text-xs text-destructive hover:underline">
            <Trash2 className="h-3 w-3" /> Remove reference
          </button>
        )}
      </div>
    </div>
  );
}

function Videos({ verseKey, surahName }: { verseKey: string; surahName: string }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data, isLoading, isError, refetch } = useListVerseVideos(verseKey, {
    query: { enabled: !!verseKey, queryKey: getListVerseVideosQueryKey(verseKey) },
  });
  const add = useAddVerseVideo();
  const del = useDeleteVerseVideo();
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const refresh = () => qc.invalidateQueries({ queryKey: getListVerseVideosQueryKey(verseKey) });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (url.trim().length < 5) { toast({ title: "Paste a YouTube link first" }); return; }
    add.mutate(
      { verseKey, data: { youtubeUrl: url.trim(), ...(title.trim() ? { title: title.trim() } : {}) } },
      {
        onSuccess: () => {
          setUrl("");
          setTitle("");
          refresh();
          toast({ title: "Video reference added" });
        },
        onError: () => toast({ title: "That link could not be added", variant: "destructive" }),
      },
    );
  };

  return (
    <section className="mt-16">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">Lectures</p>
          <h2 className="font-display text-3xl">Study Videos</h2>
        </div>
        {data && (
          <a href={data.searchUrl} target="_blank" rel="noreferrer" data-testid="link-youtube-search" className="flex items-center gap-2 text-sm text-primary hover:underline">
            <Youtube className="h-4 w-4" /> Search YouTube for "{data.searchQuery}" <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
      <form onSubmit={submit} className="mt-5 flex flex-wrap gap-2 p-3 rounded-xl bg-secondary/60 border border-border">
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://youtube.com/watch?v=..." data-testid="input-video-url" className="flex-[2] min-w-[12rem] bg-card border border-input rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title (optional)" data-testid="input-video-title" className="flex-1 min-w-[10rem] bg-card border border-input rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        <button type="submit" disabled={add.isPending} data-testid="button-add-video" className="px-5 py-2 rounded-full bg-primary text-primary-foreground text-sm disabled:opacity-60">
          {add.isPending ? "Adding…" : "Add reference"}
        </button>
      </form>
      {isError ? (
        <ErrorState message="Videos could not be loaded." onRetry={() => refetch()} />
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {isLoading && [0, 1].map((i) => <div key={i} className="aspect-video rounded-xl bg-muted animate-pulse" />)}
          {data?.videos.map((v) => (
            <VideoCard
              key={v.id}
              v={v}
              onDelete={
                v.source === "community"
                  ? () => del.mutate({ id: v.id }, { onSuccess: () => { refresh(); toast({ title: "Reference removed" }); } })
                  : undefined
              }
            />
          ))}
          {data && data.videos.length === 0 && (
            <div className="col-span-full text-center py-8 rounded-xl border border-dashed border-input">
              <p className="font-display text-xl">Explore scholar lectures below</p>
              <p className="text-sm text-muted-foreground mt-1">Or paste any YouTube lecture URL above to pin it to this verse.</p>
            </div>
          )}
        </div>
      )}
      <TafsirVideoLinks
        verseKey={verseKey}
        surahName={surahName}
        topic="videos"
        verifiedVideos={data?.videos}
      />
    </section>
  );
}

export default function Verse() {
  const { verseKey = "" } = useParams<{ verseKey: string }>();
  const [edition, setEdition] = useEditionPref();
  const [tafsir, setTafsir] = useTafsirPref();
  const { data: eds } = useListEditions();
  const params = { verseKey, edition, ...(tafsir ? { tafsir } : {}) };
  const { data: v, isLoading, isError, refetch } = useGetVerseDetail(params, {
    query: { enabled: !!verseKey, queryKey: getGetVerseDetailQueryKey(params), placeholderData: (p) => p },
  });
  const { data: verseVideos } = useListVerseVideos(verseKey, {
    query: { enabled: !!verseKey, queryKey: getListVerseVideosQueryKey(verseKey) },
  });
  const { toggle, pending } = useToggleBookmark();
  const recitation = useRecitation();
  const [note, setNote] = useState("");

  if (isError && !v) return <ErrorState message="This verse could not be found." onRetry={() => refetch()} />;
  if (isLoading || !v)
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 space-y-4 animate-pulse">
        <div className="h-8 w-48 bg-muted rounded" />
        <div className="h-40 bg-muted rounded-xl" />
        <div className="h-64 bg-muted rounded-xl" />
      </div>
    );

  return (
    <div className="mx-auto max-w-[1360px] px-4 md:px-10 py-6 md:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/page/${v.page}`} data-testid="link-mushaf-page" className="flex items-center gap-2 text-sm text-primary hover:underline">
          <BookOpen className="h-4 w-4" /> Mushaf page {v.page} · Juz {v.juz}
        </Link>
        <div className="flex gap-2">
          {v.prevVerseKey && (
            <Link href={`/verse/${v.prevVerseKey}`} data-testid="link-prev-verse" className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-input text-sm hover:bg-secondary">
              <ChevronLeft className="h-4 w-4" /> {v.prevVerseKey}
            </Link>
          )}
          {v.nextVerseKey && (
            <Link href={`/verse/${v.nextVerseKey}`} data-testid="link-next-verse" className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-input text-sm hover:bg-secondary">
              {v.nextVerseKey} <ChevronRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>

      <header className="mt-8 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
          {v.revelationType} · Ayah {v.ayahNumber} of {v.totalAyahsInSurah}
        </p>
        <h1 className="font-display text-4xl md:text-5xl mt-2" data-testid="text-verse-title">
          {v.surahName} <span className="text-muted-foreground font-light">{v.verseKey}</span>
        </h1>
        <p className="text-muted-foreground italic font-display mt-1">{v.surahEnglishTranslation}</p>
      </header>

      <article className="page-shadow mt-8 bg-card border border-card-border rounded-2xl p-6 md:p-10 relative">
        <p dir="rtl" lang="ar" className="font-arabic text-[2.1rem] md:text-[2.6rem] text-center relative" data-testid="text-arabic">
          {v.arabicText}
          <span className="ayah-marker">{v.ayahNumber}</span>
        </p>
        <Ornament className="my-5" />
        <p dir={v.direction} className={`relative text-center ${isUrdu(v.language) ? "font-urdu text-xl" : "text-lg leading-relaxed"}`} data-testid="text-translation">
          {v.translationText}
        </p>
        <p className="text-center font-mono text-[11px] uppercase tracking-wider text-muted-foreground mt-3">{v.editionName}</p>
      </article>

      <div className="mt-6 flex flex-wrap items-center gap-3 justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <EditionSelect value={edition} onChange={setEdition} />
          {(() => {
            const ayahPlaying =
              recitation.isPlaying &&
              recitation.track?.mode === "ayah" &&
              recitation.track.verseKey === v.verseKey;
            const surahPlaying =
              recitation.isPlaying &&
              recitation.track?.mode === "surah" &&
              recitation.track.surahNumber === v.surahNumber;
            const ayahItem = {
              verseKey: v.verseKey,
              surahNumber: v.surahNumber,
              ayahNumber: v.ayahNumber,
              surahName: v.surahName,
            };
            return (
              <>
                <button
                  type="button"
                  data-testid="button-verse-listen-ayah"
                  title={`Listen to this ayah recited by ${recitation.reciter.name}`}
                  onClick={() => recitation.playAyah(ayahItem, [ayahItem])}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium border transition ${
                    ayahPlaying
                      ? "bg-[#8F5A6E] text-[#FBF8F1] border-[#8F5A6E]"
                      : "bg-[#1E2A2B] text-[#FBF8F1] border-[#1E2A2B] hover:opacity-90"
                  }`}
                >
                  {ayahPlaying ? <Pause className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  {ayahPlaying ? "Pause Ayah" : "Listen Ayah"}
                </button>
                <button
                  type="button"
                  data-testid="button-verse-listen-surah"
                  title={`Listen to full Surah recited by ${recitation.reciter.name}`}
                  onClick={() => recitation.playSurah(v.surahNumber, v.surahName, ayahItem)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium border transition ${
                    surahPlaying
                      ? "bg-[#8F5A6E] text-[#FBF8F1] border-[#8F5A6E]"
                      : "bg-[#B9C7A4] text-[#1E2A2B] border-[#1E2A2B]/30 hover:opacity-90"
                  }`}
                >
                  {surahPlaying ? <Pause className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  {surahPlaying ? "Pause Surah" : "Listen Surah"}
                </button>
                <ReciterSelect variant="verse" />
              </>
            );
          })()}
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          {!v.isBookmarked && (
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="A note for yourself (optional)" data-testid="input-bookmark-note" className="bg-card border border-input rounded-full px-4 py-2 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-ring" />
          )}
          <button
            disabled={pending}
            onClick={() => {
              toggle(v, note.trim() || undefined);
              setNote("");
            }}
            data-testid="button-bookmark-verse"
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm transition-all active:scale-95 ${
              v.isBookmarked ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground"
            }`}
          >
            {v.isBookmarked ? <Star className="h-4 w-4" fill="currentColor" /> : <Star className="h-4 w-4" />}
            {v.isBookmarked ? "Saved — remove" : "Save verse"}
          </button>
        </div>
      </div>

      <WordMorphologySection verseKey={v.verseKey} />
      <TafsirVideoLinks
        verseKey={v.verseKey}
        surahName={v.surahName}
        topic="morphology"
        verifiedVideos={verseVideos?.videos}
      />

      <HistoricalContextSection
        ctx={v.historicalContext}
        surahName={v.surahName}
        verseKey={v.verseKey}
      />
      <TafsirVideoLinks
        verseKey={v.verseKey}
        surahName={v.surahName}
        topic="context"
        verifiedVideos={verseVideos?.videos}
      />

      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">Commentary</p>
            <h2 className="font-display text-3xl">{v.tafsir.tafsirName}</h2>
            <p className="text-sm text-muted-foreground">{v.tafsir.author}</p>
          </div>
          <select
            value={tafsir || v.tafsir.tafsirId}
            onChange={(e) => setTafsir(e.target.value)}
            data-testid="select-tafsir"
            className="bg-card border border-input rounded-full px-4 py-2 text-sm max-w-[18rem] focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {(eds?.tafsirs ?? [{ id: v.tafsir.tafsirId, name: v.tafsir.tafsirName, author: v.tafsir.author, language: v.tafsir.language }]).map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.language})
              </option>
            ))}
          </select>
        </div>
        <div
          dir={v.tafsir.direction}
          className={`tafsir-prose mt-6 bg-card/70 border-s-4 border-primary rounded-e-xl p-6 md:p-8 whitespace-pre-line ${
            v.tafsir.direction === "rtl" ? "font-arabic text-xl" : "text-[1.05rem] leading-[1.85]"
          }`}
          data-testid="text-tafsir"
        >
          {v.tafsir.text || "No commentary is available for this verse in this edition."}
        </div>
        <TafsirVideoLinks
          verseKey={v.verseKey}
          surahName={v.surahName}
          topic="tafsir"
          verifiedVideos={verseVideos?.videos}
        />
      </section>

      <Videos verseKey={v.verseKey} surahName={v.surahName} />

      <QafLibrary verseKey={v.verseKey} />
    </div>
  );
}
