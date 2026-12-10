import { useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  List,
  Star,
  Search,
  Shuffle,
  ScrollText,
  Compass,
  Sun,
  Moon,
} from "lucide-react";
import { getRandomPage, getGetPageQueryKey, useListBookmarks } from "@workspace/api-client-react";
import { useEditionPref, useThemePref, type AppTheme } from "@/lib/prefs";
import { RecitationBar, useRecitation } from "@/lib/recitation";
import { useToast } from "@/hooks/use-toast";

const nav = [
  { href: "/", label: "Mushaf", icon: BookOpen, match: (l: string) => l === "/" || l.startsWith("/page") },
  { href: "/surahs", label: "Surahs", icon: List, match: (l: string) => l.startsWith("/surahs") },
  { href: "/sunnah", label: "Sunnah", icon: ScrollText, match: (l: string) => l.startsWith("/sunnah") },
  { href: "/seerah", label: "Seerah", icon: Compass, match: (l: string) => l.startsWith("/seerah") },
  { href: "/search", label: "Search", icon: Search, match: (l: string) => l.startsWith("/search") },
  { href: "/bookmarks", label: "Saved", icon: Star, match: (l: string) => l.startsWith("/bookmarks") },
];

function FloatingThemeToggle({
  theme,
  setTheme,
  lifted,
}: {
  theme: AppTheme;
  setTheme: (t: AppTheme) => void;
  lifted: boolean;
}) {
  const isDark = theme === "dark";
  const nextTheme: AppTheme = isDark ? "light" : "dark";

  return (
    <div
      data-testid="theme-mode-switcher"
      className={`fixed right-4 z-50 transition-all duration-300 ${
        lifted ? "bottom-24" : "bottom-4"
      }`}
    >
      <button
        type="button"
        onClick={() => setTheme(nextTheme)}
        data-testid="button-theme-dock-trigger"
        aria-label={`Switch to ${nextTheme} mode`}
        title={`Switch to ${nextTheme === "dark" ? "Dark" : "Light"} mode`}
        className={`h-11 w-11 rounded-full border shadow-lg backdrop-blur-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 ${
          isDark
            ? "bg-[#141926]/92 border-[#FBF8F1]/22 text-[#FBF8F1]"
            : "bg-[#FBF8F1]/95 border-[#1E2A2B]/20 text-[#1E2A2B]"
        }`}
      >
        {isDark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
      </button>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [loc, navigate] = useLocation();
  const qc = useQueryClient();
  const [edition] = useEditionPref();
  const [theme, setTheme] = useThemePref();
  const { toast } = useToast();
  const [flipping, setFlipping] = useState(false);
  const [spin, setSpin] = useState(0);
  const { data: bookmarksData } = useListBookmarks();
  const savedCount = bookmarksData?.length ?? 0;
  const { track } = useRecitation();

  const isDark = theme === "dark";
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
    <div
      className={`relative min-h-[100dvh] flex flex-col transition-colors duration-300 ${
        isDark ? "bg-[#0B0E16] text-[#FBF8F1]" : "bg-[#F3EEE4] text-[#1E2A2B]"
      }`}
    >
      {/* Top Van Gogh Qur'anic fruits brand banner scrolls naturally out of view so reading space stays generous */}
      <div
        className={`relative w-full overflow-hidden border-b transition-colors duration-300 bg-[#0B171B] ${
          isDark ? "border-[#FBF8F1]/12" : "border-[#1E2A2B]/20"
        }`}
      >
        <div className="absolute inset-0 grid grid-cols-3 pointer-events-none select-none">
          <div
            className="h-full w-full bg-cover bg-center"
            style={{
              backgroundImage: `url(${import.meta.env.BASE_URL}quranic-fruits-vangogh.png)`,
              backgroundPosition: "center 22%",
            }}
          />
          <div
            className="h-full w-full bg-cover bg-center scale-x-[-1]"
            style={{
              backgroundImage: `url(${import.meta.env.BASE_URL}quranic-fruits-vangogh.png)`,
              backgroundPosition: "center 68%",
            }}
          />
          <div
            className="h-full w-full bg-cover bg-center"
            style={{
              backgroundImage: `url(${import.meta.env.BASE_URL}quranic-fruits-vangogh.png)`,
              backgroundPosition: "center 42%",
            }}
          />
        </div>

        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg, rgba(6,16,20,0.52) 0%, rgba(6,16,20,0.14) 36%, rgba(6,16,20,0.08) 72%, rgba(6,16,20,0.34) 100%)",
          }}
        />

        <div className="relative mx-auto max-w-[1360px] px-4 md:px-10 py-5 md:py-6 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 group shrink-0"
            data-testid="link-home"
          >
            <img
              src={`${import.meta.env.BASE_URL}verses-logo.png`}
              alt="Verses pomegranate emblem"
              className="h-[88px] w-[88px] md:h-[104px] md:w-[104px] object-contain bg-transparent drop-shadow-[0_4px_14px_rgba(0,0,0,0.65)] transition-transform duration-200 group-hover:scale-105 shrink-0"
            />
            <span
              className="font-display text-[44px] md:text-[52px] font-bold leading-none tracking-[0.06em] text-[#FBF8F1]"
              style={{
                WebkitTextStroke: "0.7px rgba(251,248,241,0.85)",
                textShadow: "0 3px 16px rgba(4,12,16,0.85), 0 1px 3px rgba(4,12,16,0.9)",
              }}
            >
              Verses
            </span>
          </Link>

          <button
            type="button"
            onClick={handleRandomPage}
            disabled={flipping}
            data-testid="button-header-random-page"
            title="Flip to a random Mushaf page"
            className="flex items-center gap-2.5 rounded-full px-5 sm:px-7 py-3 sm:py-3.5 text-sm sm:text-base font-semibold bg-[#1E2A2B] text-[#FBF8F1] border-0 shadow-[0_8px_24px_rgba(0,0,0,0.48)] transition-all hover:-translate-y-0.5 hover:opacity-95 active:translate-y-0 disabled:opacity-70 shrink-0"
          >
            <Shuffle
              className="h-[18px] w-[18px]"
              style={{ transform: `rotate(${spin * 180}deg)`, transition: "transform 0.5s" }}
            />
            <span className="hidden sm:inline">Random Page</span>
          </button>
        </div>
      </div>

      {/* Only the slim full-width navigation bar stays sticky on scroll */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-xl transition-colors duration-300 border-b ${
          isDark
            ? "bg-[#0B0E16]/92 border-[#FBF8F1]/10"
            : "bg-[#F3EEE4]/95 border-[#1E2A2B]/10"
        }`}
      >
        <div className="mx-auto max-w-[1360px] px-4 md:px-10 py-2.5">
          <nav
            aria-label="Primary navigation"
            className={`w-full grid grid-cols-6 items-center gap-1 p-1.5 rounded-full border transition-colors ${
              isDark
                ? "border-[#FBF8F1]/15 bg-[#101524]/85"
                : "border-[#1E2A2B]/15 bg-[#FBF8F1]"
            }`}
          >
            {nav.map((n) => {
              const active = n.match(loc);
              const Icon = n.icon;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  data-testid={`link-nav-${n.label.toLowerCase()}`}
                  className={`flex items-center justify-center gap-2 px-2 sm:px-4 py-2 rounded-full text-sm sm:text-base font-medium text-center transition-all ${
                    active
                      ? isDark
                        ? "bg-[#FBF8F1] text-[#111524]"
                        : "bg-[#1E2A2B] text-[#FBF8F1]"
                      : isDark
                        ? "text-[#FBF8F1]/80 hover:text-[#FBF8F1] hover:bg-[#FBF8F1]/10"
                        : "text-[#1E2A2B]/80 hover:text-[#1E2A2B] hover:bg-[#1E2A2B]/5"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span className="hidden sm:inline truncate">{n.label}</span>
                  {n.label === "Saved" && savedCount > 0 && (
                    <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-[#8F5A6E] text-[#FBF8F1] font-mono leading-none shrink-0">
                      {savedCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className={`flex-1 ${track ? "pb-24" : ""}`}>{children}</main>

      <footer
        className={`py-8 text-center text-xs font-mono tracking-[0.2em] uppercase border-t ${
          isDark
            ? "text-[#FBF8F1]/55 border-[#FBF8F1]/10"
            : "text-[#6B6A60] border-[#1E2A2B]/10"
        } ${track ? "pb-28" : ""}`}
      >
        Verses · Translations, Classical Tafsir &amp; Study
      </footer>

      <FloatingThemeToggle
        theme={theme}
        setTheme={setTheme}
        lifted={Boolean(track)}
      />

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
