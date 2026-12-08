import { useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, List, Star, Search, Shuffle, ScrollText } from "lucide-react";
import { getRandomPage, getGetPageQueryKey, useListBookmarks } from "@workspace/api-client-react";
import { useEditionPref } from "@/lib/prefs";
import { RecitationBar, useRecitation } from "@/lib/recitation";
import { useToast } from "@/hooks/use-toast";

const nav = [
  { href: "/", label: "Mushaf", icon: BookOpen, match: (l: string) => l === "/" || l.startsWith("/page") },
  { href: "/surahs", label: "Surahs", icon: List, match: (l: string) => l.startsWith("/surahs") },
  { href: "/sunnah", label: "Sunnah", icon: ScrollText, match: (l: string) => l.startsWith("/sunnah") },
  { href: "/search", label: "Search", icon: Search, match: (l: string) => l.startsWith("/search") },
  { href: "/bookmarks", label: "Saved", icon: Star, match: (l: string) => l.startsWith("/bookmarks") },
];

export function Shell({ children }: { children: ReactNode }) {
  const [loc, navigate] = useLocation();
  const qc = useQueryClient();
  const [edition] = useEditionPref();
  const { toast } = useToast();
  const [flipping, setFlipping] = useState(false);
  const [spin, setSpin] = useState(0);
  const { data: bookmarksData } = useListBookmarks();
  const savedCount = bookmarksData?.length ?? 0;
  const { track } = useRecitation();

  const pageMatch = loc.match(/^\/page\/(\d+)/);

  const handleRandomPage = async () => {
    setFlipping(true);
    setSpin((s) => s + 1);
    try {
      const excludePage = pageMatch ? Number(pageMatch[1]) : loc === "/" ? 1 : undefined;
      const page = await getRandomPage({ edition, ...(excludePage ? { excludePage } : {}) });
      qc.setQueryData(getGetPageQueryKey({ pageNumber: page.pageNumber, edition }), page);
      navigate(`/page/${page.pageNumber}`);
    } catch {
      toast({ title: "Could not flip to a random page", variant: "destructive" });
    } finally {
      setFlipping(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F3EEE4] text-[#1E2A2B]">
      <header className="sticky top-0 z-40 bg-[#F3EEE4]/95 backdrop-blur-md border-b border-[#1E2A2B]/15">
        <div className="mx-auto max-w-[1360px] px-4 md:px-10 py-3 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0" data-testid="link-home">
            <img
              src={`${import.meta.env.BASE_URL}verses-logo.png`}
              alt="Verses pomegranate emblem"
              className="h-14 w-14 object-contain transition-transform duration-200 group-hover:scale-105"
            />
            <span
              className="font-display text-[32px] font-bold leading-none tracking-tight text-[#1E2A2B]"
              style={{ WebkitTextStroke: "0.45px currentColor" }}
            >
              Verses
            </span>
          </Link>

          <nav className="flex items-center gap-1 p-1 rounded-full border border-[#1E2A2B]/15 bg-[#FBF8F1]">
            {nav.map((n) => {
              const active = n.match(loc);
              const Icon = n.icon;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  data-testid={`link-nav-${n.label.toLowerCase()}`}
                  className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-sm font-medium transition-all ${
                    active
                      ? "bg-[#1E2A2B] text-[#FBF8F1]"
                      : "text-[#1E2A2B]/80 hover:text-[#1E2A2B] hover:bg-[#1E2A2B]/5"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden md:inline">{n.label}</span>
                  {n.label === "Saved" && savedCount > 0 && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#8F5A6E] text-[#FBF8F1] font-mono leading-none">
                      {savedCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleRandomPage}
            disabled={flipping}
            data-testid="button-header-random-page"
            title="Flip to a random Mushaf page"
            className="flex items-center gap-2 rounded-full px-4 sm:px-5 py-2.5 text-sm font-semibold bg-[#8F5A6E] text-[#FBF8F1] transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70"
          >
            <Shuffle
              className="h-4 w-4"
              style={{ transform: `rotate(${spin * 180}deg)`, transition: "transform 0.5s" }}
            />
            <span className="hidden sm:inline">Random Page</span>
          </button>
        </div>
      </header>

      <main className={`flex-1 ${track ? "pb-24" : ""}`}>{children}</main>

      <footer className={`py-8 text-center text-xs text-[#6B6A60] font-mono tracking-[0.2em] uppercase border-t border-[#1E2A2B]/10 ${track ? "pb-28" : ""}`}>
        Verses · Translations, Classical Tafsir &amp; Study
      </footer>

      <RecitationBar />
    </div>
  );
}

export function Ornament({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-[#8F5A6E]/70 ${className}`} aria-hidden>
      <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#1E2A2B]/20" />
      <span className="h-1.5 w-1.5 rounded-full bg-[#8F5A6E]/70" />
      <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#1E2A2B]/20" />
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="mx-auto max-w-md text-center py-20 px-6">
      <Ornament />
      <p className="font-display text-3xl mt-6">Something interrupted loading.</p>
      <p className="text-[#6B6A60] mt-2 text-sm">{message}</p>
      <button
        onClick={onRetry}
        data-testid="button-retry"
        className="mt-6 px-5 py-2 rounded-full bg-[#1E2A2B] text-[#FBF8F1] text-sm font-medium hover:opacity-90"
      >
        Try again
      </button>
    </div>
  );
}
