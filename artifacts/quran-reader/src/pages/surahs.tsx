import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Search } from "lucide-react";
import { useListSurahs } from "@workspace/api-client-react";
import { ErrorState } from "@/components/shell";
import { MangoldMasthead } from "@/components/mangold-masthead";

export default function Surahs() {
  const { data, isLoading, isError, refetch } = useListSurahs();
  const [q, setQ] = useState("");
  const [type, setType] = useState<"all" | "meccan" | "medinan">("all");
  const list = useMemo(
    () =>
      (data ?? []).filter((s) => {
        const t = q.trim().toLowerCase();
        const okQ =
          !t ||
          s.nameEnglish.toLowerCase().includes(t) ||
          s.englishTranslation.toLowerCase().includes(t) ||
          s.nameArabic.includes(q.trim()) ||
          String(s.number) === t;
        const okT = type === "all" || s.revelationType.toLowerCase().startsWith(type.slice(0, 4));
        return okQ && okT;
      }),
    [data, q, type],
  );

  return (
    <div className="mx-auto max-w-[1360px] px-4 md:px-10 py-6 md:py-8">
      <MangoldMasthead tone="burgundy" className="px-6 md:px-8 py-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FBF8F1]/90">
              The 114 chapters
            </p>
            <h1 className="font-display text-4xl md:text-6xl leading-none mt-1.5 text-[#FBF8F1]">
              Surah Directory
            </h1>
          </div>
          <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#FBF8F1]/85">
            114 Surahs · 604 Pages
          </div>
        </div>
      </MangoldMasthead>
      <div className="mt-6 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[14rem]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, meaning, or number"
            data-testid="input-search-surah"
            className="w-full bg-card border border-input rounded-full pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex rounded-full border border-input bg-card p-1">
          {(["all", "meccan", "medinan"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              data-testid={`button-filter-${t}`}
              className={`px-4 py-2 rounded-full text-sm capitalize transition-colors ${
                type === t ? "bg-primary text-primary-foreground" : "hover:bg-secondary"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {isError ? (
        <ErrorState message="The surah list could not be loaded." onRetry={() => refetch()} />
      ) : (
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading &&
            Array.from({ length: 12 }).map((_, i) => <div key={i} className="h-28 rounded-xl bg-muted animate-pulse" />)}
          {list.map((s) => (
            <Link
              key={s.number}
              href={`/page/${s.startPage}`}
              data-testid={`card-surah-${s.number}`}
              className="group flex items-center gap-4 rounded-xl bg-card border border-card-border p-4 hover:border-accent/60 hover:-translate-y-0.5 transition-all"
            >
              <span className="h-11 w-11 shrink-0 rotate-45 rounded-md border border-primary/30 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <span className="-rotate-45 font-mono text-sm">{s.number}</span>
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-display text-lg truncate">{s.nameEnglish}</p>
                <p className="text-sm text-muted-foreground truncate">{s.englishTranslation}</p>
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground mt-1">
                  {s.revelationType} · {s.ayahCount} ayat · p.{s.startPage}
                </p>
              </div>
              <span dir="rtl" className="font-arabic text-2xl text-primary" style={{ lineHeight: 1.4 }}>
                {s.nameArabic}
              </span>
            </Link>
          ))}
          {!isLoading && list.length === 0 && (
            <p className="col-span-full text-center text-muted-foreground py-16 font-display text-xl">
              No surah matches "{q}".
            </p>
          )}
        </div>
      )}
    </div>
  );
}
