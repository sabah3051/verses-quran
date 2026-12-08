import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateBookmark,
  useDeleteBookmark,
  getListBookmarksQueryKey,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

const listeners = new Map<string, Set<(v: string) => void>>();

export function usePref(key: string, fallback: string): [string, (v: string) => void] {
  const [val, setVal] = useState<string>(() => {
    try {
      return localStorage.getItem(key) ?? fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    const set = listeners.get(key) ?? new Set();
    set.add(setVal);
    listeners.set(key, set);
    return () => {
      set.delete(setVal);
    };
  }, [key]);
  const update = (v: string) => {
    try {
      localStorage.setItem(key, v);
    } catch {
      /* ignore */
    }
    listeners.get(key)?.forEach((fn) => fn(v));
  };
  return [val, update];
}

export const useEditionPref = () => usePref("bayan.edition", "en.sahih");
export const useTafsirPref = () => usePref("bayan.tafsir", "");
export const useReadingModePref = () => usePref("bayan.readingMode", "bilingual");

export type AppTheme = "light" | "dark" | "celestial";

export function useThemePref(): [AppTheme, (t: AppTheme) => void] {
  const [raw, setRaw] = usePref("verses.theme", "light");
  const theme: AppTheme = raw === "dark" || raw === "celestial" ? raw : "light";

  useEffect(() => {
    try {
      const qp = new URLSearchParams(window.location.search).get("theme");
      if (qp === "light" || qp === "dark" || qp === "celestial") {
        setRaw(qp);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle("dark", theme === "dark" || theme === "celestial");
    root.classList.toggle("celestial", theme === "celestial");
  }, [theme]);

  return [theme, (t: AppTheme) => setRaw(t)];
}

export function isUrdu(lang?: string) {
  return !!lang && /urdu|^ur|persian|farsi|^fa/i.test(lang);
}

export interface BookmarkableVerse {
  verseKey: string;
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  page: number;
  arabicText: string;
  translationText: string;
  isBookmarked: boolean;
}

export function useToggleBookmark() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const create = useCreateBookmark();
  const del = useDeleteBookmark();
  const refresh = () => {
    qc.invalidateQueries({ queryKey: getListBookmarksQueryKey() });
    qc.invalidateQueries({ queryKey: ["/api/page"] });
    qc.invalidateQueries({ queryKey: ["/api/verse"] });
  };
  const toggle = (v: BookmarkableVerse, note?: string) => {
    if (v.isBookmarked) {
      del.mutate(
        { verseKey: v.verseKey },
        {
          onSuccess: () => {
            refresh();
            toast({ title: "Removed from saved verses", description: `${v.surahName} ${v.verseKey}` });
          },
          onError: () => toast({ title: "Could not remove bookmark", variant: "destructive" }),
        },
      );
    } else {
      create.mutate(
        {
          data: {
            verseKey: v.verseKey,
            surahNumber: v.surahNumber,
            surahName: v.surahName,
            ayahNumber: v.ayahNumber,
            page: v.page,
            arabicText: v.arabicText,
            translationText: v.translationText,
            ...(note ? { note } : {}),
          },
        },
        {
          onSuccess: () => {
            refresh();
            toast({ title: "Saved to your verses", description: `${v.surahName} ${v.verseKey}` });
          },
          onError: () => toast({ title: "Could not save bookmark", variant: "destructive" }),
        },
      );
    }
  };
  return { toggle, pending: create.isPending || del.isPending };
}
