import { useEffect, useRef, useState, type ReactNode } from "react";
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
  Sparkles,
  Pause,
  Play,
} from "lucide-react";
import { getRandomPage, getGetPageQueryKey, useListBookmarks } from "@workspace/api-client-react";
import { useEditionPref, useThemePref, type AppTheme } from "@/lib/prefs";
import { RecitationBar, useRecitation } from "@/lib/recitation";
import { CelestialBackdrop } from "@/components/celestial-backdrop";
import { useToast } from "@/hooks/use-toast";

const nav = [
  { href: "/", label: "Mushaf", icon: BookOpen, match: (l: string) => l === "/" || l.startsWith("/page") },
  { href: "/surahs", label: "Surahs", icon: List, match: (l: string) => l.startsWith("/surahs") },
  { href: "/sunnah", label: "Sunnah", icon: ScrollText, match: (l: string) => l.startsWith("/sunnah") },
  { href: "/seerah", label: "Seerah", icon: Compass, match: (l: string) => l.startsWith("/seerah") },
  { href: "/search", label: "Search", icon: Search, match: (l: string) => l.startsWith("/search") },
  { href: "/bookmarks", label: "Saved", icon: Star, match: (l: string) => l.startsWith("/bookmarks") },
];

const THEME_OPTIONS: Array<{ value: AppTheme; label: string; icon: typeof Sun }> = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "celestial", label: "Celestial", icon: Sparkles },
];

function FloatingThemeDock({
  theme,
  setTheme,
  celestialPaused,
  onToggleCelestialMotion,
  lifted,
}: {
  theme: AppTheme;
  setTheme: (t: AppTheme) => void;
  celestialPaused: boolean;
  onToggleCelestialMotion: () => void;
  lifted: boolean;
}) {
  const [open, setOpen] = useState(false);
  const dockRef = useRef<HTMLDivElement | null>(null);
  const isDarkLike = theme === "dark" || theme === "celestial";
  const ActiveIcon = THEME_OPTIONS.find((o) => o.value === theme)?.icon ?? Sun;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={dockRef}
      data-testid="theme-mode-switcher"
      className={`fixed right-4 z-50 flex flex-col items-end gap-2 transition-all duration-300 ${
        lifted ? "bottom-24" : "bottom-4"
      }`}
    >
      {open && (
        <div
          role="group"
          aria-label="Appearance mode"
          className={`flex flex-col gap-1 p-1.5 rounded-2xl border shadow-xl backdrop-blur-2xl transition-all ${
            isDarkLike
              ? "bg-[#0B0F1E]/90 border-[#FBF8F1]/18 text-[#FBF8F1]"
              : "bg-[#FBF8F1]/95 border-[#1E2A2B]/18 text-[#1E2A2B]"
          }`}
        >
          {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
            const selected = theme === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setTheme(value);
                  setOpen(false);
                }}
                data-testid={`button-theme-${value}`}
                aria-pressed={selected}
                className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                  selected
                    ? value === "celestial"
                      ? "bg-[#6B1826] text-[#FBF8F1]"
                      : isDarkLike
                        ? "bg-[#FBF8F1] text-[#111524]"
                        : "bg-[#1E2A2B] text-[#FBF8F1]"
                    : isDarkLike
                      ? "text-[#FBF8F1]/80 hover:text-[#FBF8F1] hover:bg-[#FBF8F1]/10"
                      : "text-[#1E2A2B]/80 hover:text-[#1E2A2B] hover:bg-[#1E2A2B]/5"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}

          {theme === "celestial" && (
            <button
              type="button"
              onClick={onToggleCelestialMotion}
              data-testid="button-celestial-motion-toggle"
              className="mt-0.5 pt-2 border-t border-[#FBF8F1]/12 flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-[11px] font-mono text-[#E2A9BE] hover:bg-[#FBF8F1]/10 transition-colors whitespace-nowrap"
            >
              {celestialPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
              <span>{celestialPaused ? "Resume motion" : "Pause motion"}</span>
            </button>
          )}
        </div>
      )}

      {/* Coalesced compact circular trigger button when not in use */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        data-testid="button-theme-dock-trigger"
        aria-expanded={open}
        aria-label={`Appearance mode: ${theme}. Click to switch between Light, Dark, and Celestial modes.`}
        title={`Theme: ${theme.charAt(0).toUpperCase() + theme.slice(1)} (click to change)`}
        className={`h-11 w-11 rounded-full border shadow-lg backdrop-blur-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 ${
          theme === "celestial"
            ? "bg-[#6B1826]/90 border-[#FBF8F1]/25 text-[#FBF8F1]"
            : theme === "dark"
              ? "bg-[#141926]/92 border-[#FBF8F1]/20 text-[#FBF8F1]"
              : "bg-[#FBF8F1]/95 border-[#1E2A2B]/20 text-[#1E2A2B]"
        }`}
      >
        <ActiveIcon className="h-4.5 w-4.5" />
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
  const [celestialPaused, setCelestialPaused] = useState<boolean>(() => {
    try {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return false;
    }
  });
  const { data: bookmarksData } = useListBookmarks();
  const savedCount = bookmarksData?.length ?? 0;
  const { track } = useRecitation();

  const isDarkLike = theme === "dark" || theme === "celestial";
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
        theme === "celestial"
          ? "bg-transparent text-[#FBF8F1]"
          : theme === "dark"
            ? "bg-[#0B0E16] text-[#FBF8F1]"
            : "bg-[#F3EEE4] text-[#1E2A2B]"
      }`}
    >
      {theme === "celestial" && <CelestialBackdrop paused={celestialPaused} />}

      <header
        className={`sticky top-0 z-40 backdrop-blur-xl transition-colors duration-300 ${
          theme === "celestial"
            ? "bg-[#070914]/55"
            : theme === "dark"
              ? "bg-[#0B0E16]/92"
              : "bg-[#F3EEE4]/95"
        }`}
      >
        {/* Top brand bar above the divider line */}
        <div
          className={`border-b ${
            theme === "celestial"
              ? "border-[#FBF8F1]/14"
              : theme === "dark"
                ? "border-[#FBF8F1]/12"
                : "border-[#1E2A2B]/15"
          }`}
        >
          <div className="mx-auto max-w-[1360px] px-4 md:px-10 py-3 flex items-center justify-between gap-3">
            {/* Larger pomegranate emblem with clear transparent surround + bolder, spaced-out Verses wordmark */}
            <Link href="/" className="flex items-center gap-3.5 group shrink-0" data-testid="link-home">
              <img
                src={`${import.meta.env.BASE_URL}verses-logo.png`}
                alt="Verses pomegranate emblem"
                className="h-[76px] w-[76px] md:h-[88px] md:w-[88px] object-contain bg-transparent transition-transform duration-200 group-hover:scale-105"
              />
              <span
                className={`font-display text-[40px] md:text-[44px] font-bold leading-none tracking-[0.06em] ${
                  isDarkLike ? "text-[#FBF8F1]" : "text-[#1E2A2B]"
                }`}
                style={{
                  WebkitTextStroke: "0.9px currentColor",
                  textShadow: "0 0 0.5px currentColor",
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
              className="flex items-center gap-2.5 rounded-full px-5 sm:px-7 py-3 sm:py-3.5 text-sm sm:text-base font-semibold bg-[#8F5A6E] text-[#FBF8F1] transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70"
            >
              <Shuffle
                className="h-[18px] w-[18px]"
                style={{ transform: `rotate(${spin * 180}deg)`, transition: "transform 0.5s" }}
              />
              <span className="hidden sm:inline">Random Page</span>
            </button>
          </div>
        </div>

        {/* Full-width navigation carousel below the divider line, elongated to page margins */}
        <div className="mx-auto max-w-[1360px] px-4 md:px-10 py-3">
          <nav
            aria-label="Primary navigation"
            className={`w-full grid grid-cols-6 items-center gap-1 p-1.5 rounded-full border transition-colors ${
              isDarkLike
                ? "border-[#FBF8F1]/15 bg-[#101524]/75 backdrop-blur-xl"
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
                  className={`flex items-center justify-center gap-2 px-2 sm:px-4 py-2.5 rounded-full text-sm sm:text-base font-medium text-center transition-all ${
                    active
                      ? isDarkLike
                        ? "bg-[#FBF8F1] text-[#111524]"
                        : "bg-[#1E2A2B] text-[#FBF8F1]"
                      : isDarkLike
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

      <main className={`relative z-10 flex-1 ${track ? "pb-24" : ""}`}>{children}</main>

      <footer
        className={`relative z-10 py-8 text-center text-xs font-mono tracking-[0.2em] uppercase border-t ${
          isDarkLike
            ? "text-[#FBF8F1]/55 border-[#FBF8F1]/10"
            : "text-[#6B6A60] border-[#1E2A2B]/10"
        } ${track ? "pb-28" : ""}`}
      >
        Verses · Translations, Classical Tafsir &amp; Study
      </footer>

      <FloatingThemeDock
        theme={theme}
        setTheme={setTheme}
        celestialPaused={celestialPaused}
        onToggleCelestialMotion={() => setCelestialPaused((p) => !p)}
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
