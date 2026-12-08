import { useState, type FormEvent } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Search as SearchIcon, ArrowUpRight, Sparkles, BookOpen, ScrollText, Compass } from "lucide-react";
import { useSearchQuranAi, getSearchQuranAiQueryKey } from "@workspace/api-client-react";
import { useEditionPref } from "@/lib/prefs";
import { EditionSelect } from "@/pages/reader";
import { ErrorState } from "@/components/shell";
import { MangoldMasthead } from "@/components/mangold-masthead";

const SUGGESTIONS = [
  "Patience in hardship",
  "Before sleep protection",
  "Cave Hira revelation",
  "Battle of Badr",
  "Mercy and forgiveness",
  "Ayat al-Kursi",
];

interface UnifiedSearchResponse {
  query: string;
  sunnah: Array<{
    id: string;
    title: string;
    arabicTitle: string;
    verseKey: string;
    mushafPage: number;
    timingCategories: string[];
    whenToRecite: string;
    grading: string;
    reference: string;
    summary: string;
  }>;
  seerah: Array<{
    id: string;
    order: number;
    era: string;
    title: string;
    arabicTitle: string;
    yearLabel: string;
    sealedNectarSection: string;
    relatedVerses: Array<{ verseKey: string; label: string }>;
  }>;
}

type SearchScope = "all" | "quran" | "sunnah" | "seerah";

export default function SearchPage() {
  const [edition, setEdition] = useEditionPref();
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("Patience in hardship");
  const [scope, setScope] = useState<SearchScope>("all");

  const params = { query, edition, limit: 10 };
  const { data, isLoading, isError, refetch } = useSearchQuranAi(params, {
    query: {
      enabled: query.trim().length >= 2,
      queryKey: getSearchQuranAiQueryKey(params),
      placeholderData: (p) => p,
    },
  });

  const unifiedQuery = useQuery<UnifiedSearchResponse>({
    queryKey: ["unified-search", query],
    queryFn: async () => {
      const base = import.meta.env.BASE_URL.replace(/\/$/, "");
      const res = await fetch(`${base}/api/unified-search?q=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error("Unified search failed");
      return res.json();
    },
    enabled: query.trim().length >= 2,
    placeholderData: (p) => p,
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (input.trim().length >= 2) {
      setQuery(input.trim());
    }
  };

  const quranHits = data?.results ?? [];
  const sunnahHits = unifiedQuery.data?.sunnah ?? [];
  const seerahHits = unifiedQuery.data?.seerah ?? [];
  const totalAll = quranHits.length + sunnahHits.length + seerahHits.length;

  const showQuran = scope === "all" || scope === "quran";
  const showSunnah = scope === "all" || scope === "sunnah";
  const showSeerah = scope === "all" || scope === "seerah";

  return (
    <div className="mx-auto max-w-[1360px] px-4 md:px-10 py-6 md:py-8">
      <MangoldMasthead tone="burgundy" className="px-6 md:px-8 py-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FBF8F1]/90 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Unified Search · Qur&apos;an · Sunnah · Seerah
            </p>
            <h1 className="font-display text-4xl md:text-5xl leading-none mt-1.5 text-[#FBF8F1]">
              Search Verses
            </h1>
            <p className="text-sm text-[#FBF8F1]/90 mt-2">
              Search by theme, event, narration, or Arabic phrase across all 6,236 Qur&apos;anic verses, Prophetic recitations, and Seerah chapters.
            </p>
          </div>
          <EditionSelect value={edition} onChange={setEdition} variant="masthead" />
        </div>
      </MangoldMasthead>

      <form onSubmit={onSubmit} className="mt-6 flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[16rem]">
          <SearchIcon className="h-4 w-4 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search Qur'an verses, Prophetic recitations, or Seerah events (e.g. Cave Hira, Badr, patience)…"
            data-testid="input-quran-search"
            className="w-full bg-card border border-input rounded-full pl-11 pr-4 py-2.5 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <button
          type="submit"
          data-testid="button-quran-search"
          className="px-6 py-2.5 rounded-full bg-[#8F5A6E] text-[#FBF8F1] text-sm font-medium hover:opacity-95 transition-opacity"
        >
          Search
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((topic) => {
            const active = query.toLowerCase() === topic.toLowerCase();
            return (
              <button
                key={topic}
                type="button"
                onClick={() => {
                  setInput(topic);
                  setQuery(topic);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                  active
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:text-foreground hover:bg-secondary"
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>

        {/* Scope filter tabs */}
        <div className="inline-flex items-center rounded-full border border-[#1E2A2B]/15 bg-[#FBF8F1] p-1">
          {(
            [
              { id: "all", label: `All (${totalAll})` },
              { id: "quran", label: `Qur'an (${quranHits.length})` },
              { id: "sunnah", label: `Sunnah (${sunnahHits.length})` },
              { id: "seerah", label: `Seerah (${seerahHits.length})` },
            ] as Array<{ id: SearchScope; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setScope(tab.id)}
              data-testid={`button-search-scope-${tab.id}`}
              className={`px-3 py-1 rounded-full text-xs font-mono transition-colors ${
                scope === tab.id
                  ? "bg-[#1E2A2B] text-[#FBF8F1]"
                  : "text-[#6B6A60] hover:text-[#1E2A2B]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 space-y-8">
        {/* Seerah Matches */}
        {showSeerah && seerahHits.length > 0 && (
          <section className="space-y-3" data-testid="section-search-seerah">
            <h2 className="text-xs font-mono uppercase tracking-[0.18em] text-[#8F5A6E] flex items-center gap-2">
              <Compass className="h-4 w-4" /> Seerah Chapters ({seerahHits.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {seerahHits.map((ch) => (
                <Link
                  key={ch.id}
                  href={`/seerah?chapter=${ch.id}`}
                  data-testid={`card-search-seerah-${ch.id}`}
                  className="group rounded-2xl bg-[#FBF8F1] border border-[#1E2A2B]/15 p-5 hover:border-[#8F5A6E] transition-all flex flex-col justify-between gap-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#8F5A6E]">
                        Event {String(ch.order).padStart(2, "0")} · {ch.era} · {ch.yearLabel}
                      </p>
                      <h3 className="font-display text-2xl text-[#1E2A2B] mt-1 group-hover:text-[#8F5A6E] transition-colors">
                        {ch.title}
                      </h3>
                    </div>
                    <p dir="rtl" lang="ar" className="font-arabic text-xl text-[#6B6A60] shrink-0">
                      {ch.arabicTitle}
                    </p>
                  </div>
                  <p className="text-xs text-[#6B6A60]">{ch.sealedNectarSection}</p>
                  <span className="text-xs font-mono text-[#8F5A6E] inline-flex items-center gap-1 pt-1">
                    Read in Seerah <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Sunnah Matches */}
        {showSunnah && sunnahHits.length > 0 && (
          <section className="space-y-3" data-testid="section-search-sunnah">
            <h2 className="text-xs font-mono uppercase tracking-[0.18em] text-[#8F5A6E] flex items-center gap-2">
              <ScrollText className="h-4 w-4" /> Prophetic Recitations · Sunnah ({sunnahHits.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sunnahHits.map((item) => (
                <Link
                  key={item.id}
                  href={`/page/${item.mushafPage}`}
                  data-testid={`card-search-sunnah-${item.id}`}
                  className="group rounded-2xl bg-[#FBF8F1] border border-[#1E2A2B]/15 p-5 hover:border-[#8F5A6E] transition-all flex flex-col justify-between gap-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#8F5A6E]">
                        {item.timingCategories.join(" · ")} · {item.grading}
                      </p>
                      <h3 className="font-display text-2xl text-[#1E2A2B] mt-1 group-hover:text-[#8F5A6E] transition-colors">
                        {item.title}
                      </h3>
                    </div>
                    <p dir="rtl" lang="ar" className="font-arabic text-xl text-[#6B6A60] shrink-0">
                      {item.arabicTitle}
                    </p>
                  </div>
                  <p className="text-xs text-[#6B6A60] leading-relaxed">{item.summary}</p>
                  <div className="flex items-center justify-between pt-1 text-xs font-mono text-[#6B6A60]">
                    <span>{item.reference}</span>
                    <span className="text-[#8F5A6E] inline-flex items-center gap-1">
                      Mushaf p. {item.mushafPage} <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Qur'an Semantic Matches */}
        {showQuran && (
          <section className="space-y-3" data-testid="section-search-quran">
            <h2 className="text-xs font-mono uppercase tracking-[0.18em] text-[#8F5A6E] flex items-center gap-2">
              <BookOpen className="h-4 w-4" /> Qur&apos;an Verses ({quranHits.length})
            </h2>
            {isError ? (
              <ErrorState message="Could not complete the Qur'an search right now." onRetry={() => refetch()} />
            ) : isLoading && !data ? (
              <div className="space-y-4 animate-pulse">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-36 rounded-2xl bg-muted" />
                ))}
              </div>
            ) : quranHits.length === 0 ? (
              <div className="text-center py-12 rounded-2xl border border-dashed border-border bg-card/50">
                <p className="font-display text-xl">No matching Qur&apos;an verses found</p>
                <p className="text-sm text-muted-foreground mt-1">Try rephrasing your query or selecting a topic above.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {quranHits.map((hit) => (
                  <Link
                    key={hit.verseKey}
                    href={`/verse/${hit.verseKey}`}
                    data-testid={`card-search-hit-${hit.verseKey}`}
                    className="group block rounded-2xl bg-[#FBF8F1] border border-[#1E2A2B]/15 p-5 md:p-6 page-shadow hover:border-[#8F5A6E] transition-all"
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#8F5A6E]/12 text-[#8F5A6E]">
                          {hit.verseKey}
                        </span>
                        <span className="text-sm font-semibold text-[#1E2A2B]">{hit.surahName}</span>
                      </div>
                      <span className="text-xs font-mono text-[#6B6A60] flex items-center gap-1 group-hover:text-[#8F5A6E] transition-colors">
                        Study verse <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <p dir="rtl" lang="ar" className="font-arabic text-2xl md:text-[1.75rem] text-right text-[#1E2A2B]">
                      {hit.arabicText}
                    </p>
                    {hit.translationText && (
                      <p className="mt-3 text-sm md:text-base text-[#6B6A60] leading-relaxed">
                        {hit.translationText}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
