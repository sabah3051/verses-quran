import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY_PAGE = "verses_mobile_page";
const STORAGE_KEY_EDITION = "verses_mobile_edition";
const STORAGE_KEY_MODE = "verses_mobile_display_mode";

export type DisplayMode = "both" | "arabic";

interface VersesContextValue {
  pageNumber: number;
  setPageNumber: (page: number) => void;
  edition: string;
  setEdition: (edition: string) => void;
  displayMode: DisplayMode;
  setDisplayMode: (mode: DisplayMode) => void;
  jumpToRandomPage: () => void;
}

const VersesContext = createContext<VersesContextValue | null>(null);

export function VersesProvider({ children }: { children: React.ReactNode }) {
  const [pageNumber, setPageState] = useState<number>(1);
  const [edition, setEditionState] = useState<string>("en.sahih");
  const [displayMode, setDisplayModeState] = useState<DisplayMode>("both");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [savedPage, savedEdition, savedMode] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY_PAGE),
          AsyncStorage.getItem(STORAGE_KEY_EDITION),
          AsyncStorage.getItem(STORAGE_KEY_MODE),
        ]);
        if (!active) return;
        if (savedPage) {
          const parsed = Number.parseInt(savedPage, 10);
          if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 604) {
            setPageState(parsed);
          }
        }
        if (savedEdition) setEditionState(savedEdition);
        if (savedMode === "both" || savedMode === "arabic") {
          setDisplayModeState(savedMode);
        }
      } catch {
        // Ignore storage read errors
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const setPageNumber = useCallback((page: number) => {
    const clamped = Math.max(1, Math.min(604, Math.floor(page)));
    setPageState(clamped);
    AsyncStorage.setItem(STORAGE_KEY_PAGE, String(clamped)).catch(() => {});
  }, []);

  const setEdition = useCallback((nextEdition: string) => {
    setEditionState(nextEdition);
    AsyncStorage.setItem(STORAGE_KEY_EDITION, nextEdition).catch(() => {});
  }, []);

  const setDisplayMode = useCallback((mode: DisplayMode) => {
    setDisplayModeState(mode);
    AsyncStorage.setItem(STORAGE_KEY_MODE, mode).catch(() => {});
  }, []);

  const jumpToRandomPage = useCallback(() => {
    setPageState((prev) => {
      let next = Math.floor(Math.random() * 604) + 1;
      if (next === prev) next = (next % 604) + 1;
      AsyncStorage.setItem(STORAGE_KEY_PAGE, String(next)).catch(() => {});
      return next;
    });
  }, []);

  return (
    <VersesContext.Provider
      value={{
        pageNumber,
        setPageNumber,
        edition,
        setEdition,
        displayMode,
        setDisplayMode,
        jumpToRandomPage,
      }}
    >
      {children}
    </VersesContext.Provider>
  );
}

export function useVerses() {
  const ctx = useContext(VersesContext);
  if (!ctx) {
    throw new Error("useVerses must be used inside VersesProvider");
  }
  return ctx;
}
