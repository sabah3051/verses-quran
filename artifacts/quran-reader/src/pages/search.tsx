import { useState, type FormEvent } from "react";
import { Link } from "wouter";
import { Search as SearchIcon, ArrowUpRight, Sparkles } from "lucide-react";
import { useSearchQuranAi, getSearchQuranAiQueryKey } from "@workspace/api-client-react";
import { useEditionPref } from "@/lib/prefs";
import { EditionSelect } from "@/pages/reader";
import { ErrorState } from "@/components/shell";
import { MangoldMasthead } from "@/components/mangold-masthead";

const SUGGESTIONS = [
  "Patience in hardship",
  "Mercy and forgiveness",
  "Gratitude and remembrance",
  "Guidance and light",
  "Trust in God",
  "Kindness to parents",
];

export default function SearchPage() {
  const [edition, setEdition] = useEditionPref();
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("Patience in hardship");

  const params = { query, edition, limit: 10 };
  const { data, isLoading, isError, refetch } = useSearchQuranAi(params, {
    query: {
      enabled: query.trim().length >= 2,
      queryKey: getSearchQuranAiQueryKey(params),
      placeholderData: (p) => p,
    },
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (input.trim().length >= 2) {
      setQuery(input.trim());
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 md:px-8 py-8">
      <MangoldMasthead tone="burgundy" className="px-6 md:px-8 py-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FBF8F1]/90 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Semantic Search · Quran.ai
            </p>
            <h1 className="font-display text-4xl md:text-5xl leading-none mt-1.5 text-[#FBF8F1]">
              Search the Quran
            </h1>
            <p className="text-sm text-[#FBF8F1]/90 mt-2">
              Search by theme, question, or Arabic phrase across all 6,236 verses.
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
            placeholder="Ask a theme or phrase (e.g. patience in times of difficulty)..."
            data-testid="input-quran-search"
            className="w-full bg-card border border-input rounded-full pl-11 pr-4 py-2.5 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <button
          type="submit"
          data-testid="button-quran-search"
          className="px-6 py-2.5 rounded-full bg-accent text-accent-foreground text-sm font-medium hover:opacity-95 transition-opacity"
        >
          Search
        </button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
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

      <div className="mt-8">
        {isError ? (
          <ErrorState message="Could not complete the search right now." onRetry={() => refetch()} />
        ) : isLoading && !data ? (
          <div className="space-y-4 animate-pulse">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-36 rounded-2xl bg-muted" />
            ))}
          </div>
        ) : data && data.results.length === 0 ? (
          <div className="text-center py-16 rounded-2xl border border-dashed border-border bg-card/50">
            <p className="font-display text-xl">No matching verses found</p>
            <p className="text-sm text-muted-foreground mt-1">Try rephrasing your query or selecting a topic above.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {data?.results.map((hit) => (
              <Link
                key={hit.verseKey}
                href={`/verse/${hit.verseKey}`}
                data-testid={`card-search-hit-${hit.verseKey}`}
                className="group block rounded-2xl bg-card border border-card-border p-5 md:p-6 page-shadow hover:border-accent/50 transition-all"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-medium px-2.5 py-0.5 rounded-full bg-accent/10 text-accent">
                      {hit.verseKey}
                    </span>
                    <span className="text-sm font-semibold text-foreground">{hit.surahName}</span>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground flex items-center gap-1 group-hover:text-accent transition-colors">
                    Study verse <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
                <p dir="rtl" lang="ar" className="font-arabic text-2xl md:text-[1.75rem] text-right text-foreground">
                  {hit.arabicText}
                </p>
                {hit.translationText && (
                  <p className="mt-3 text-sm md:text-base text-muted-foreground leading-relaxed">
                    {hit.translationText}
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
