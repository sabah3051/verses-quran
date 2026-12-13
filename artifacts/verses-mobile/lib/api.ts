import { Platform } from "react-native";

export function getApiBaseUrl(): string {
  const envDomain = process.env.EXPO_PUBLIC_DOMAIN;
  if (envDomain && envDomain.trim().length > 0) {
    const clean = envDomain.trim().replace(/^https?:\/\//, "").replace(/\/$/, "");
    return `https://${clean}`;
  }
  if (Platform.OS === "web" && typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  return "https://versely.org";
}

export interface PropheticRecitation {
  id: string;
  title: string;
  arabicTitle: string;
  surahNumber: number;
  verseKey: string;
  mushafPage: number;
  timingCategory: string;
  timingCategories?: string[];
  whenToRecite: string;
  repetitions: string;
  summary: string;
  narrator: string;
  collection: string;
  reference: string;
  sunnahUrl: string;
  quranComUrl: string;
  grading: string;
  gradingAuthority: string;
  hadithEnglish: string;
  hadithArabic: string;
}

export interface PropheticRecitationsResponse {
  total: number;
  categories: string[];
  items: PropheticRecitation[];
}

export async function fetchPropheticRecitations(
  timing?: string,
  q?: string
): Promise<PropheticRecitationsResponse> {
  const params = new URLSearchParams();
  if (timing && timing !== "All") params.set("timing", timing);
  if (q && q.trim()) params.set("q", q.trim());
  const qs = params.toString();
  const res = await fetch(`${getApiBaseUrl()}/api/prophetic-recitations${qs ? `?${qs}` : ""}`);
  if (!res.ok) throw new Error(`Failed to load Sunnah recitations (${res.status})`);
  return (await res.json()) as PropheticRecitationsResponse;
}

export type SeerahEra =
  | "Before Prophethood"
  | "Makkan Period"
  | "Hijrah & Madinah"
  | "Triumph & Completion";

export interface SeerahChapter {
  id: string;
  order: number;
  era: SeerahEra;
  title: string;
  arabicTitle: string;
  yearLabel: string;
  sealedNectarSection: string;
  relatedVerses: Array<{ verseKey: string; label: string }>;
  lectureCount?: number;
}

export interface SeerahChaptersResponse {
  sourceBook: {
    title: string;
    arabicTitle: string;
    author: string;
  };
  eras: SeerahEra[];
  chapters: SeerahChapter[];
}

export async function fetchSeerahChapters(): Promise<SeerahChaptersResponse> {
  const res = await fetch(`${getApiBaseUrl()}/api/seerah/chapters`);
  if (!res.ok) throw new Error(`Failed to load Seerah chapters (${res.status})`);
  return (await res.json()) as SeerahChaptersResponse;
}

export interface SeerahChapterTextResponse {
  chapterId: string;
  englishSummary?: string;
  passages?: Array<{
    id: string;
    text: string;
    englishText?: string;
    citation?: string;
  }>;
}

export async function fetchSeerahChapterText(chapterId: string): Promise<SeerahChapterTextResponse> {
  const res = await fetch(`${getApiBaseUrl()}/api/seerah/chapter/${encodeURIComponent(chapterId)}/text`);
  if (!res.ok) throw new Error(`Failed to load chapter text (${res.status})`);
  return (await res.json()) as SeerahChapterTextResponse;
}

export interface UnifiedSearchResponse {
  query: string;
  sunnah: Array<{
    id: string;
    title: string;
    arabicTitle: string;
    verseKey: string;
    mushafPage: number;
    whenToRecite: string;
    grading: string;
    reference: string;
    summary: string;
  }>;
  seerah: Array<{
    id: string;
    order: number;
    era: SeerahEra;
    title: string;
    arabicTitle: string;
    yearLabel: string;
    relatedVerses: Array<{ verseKey: string; label: string }>;
  }>;
}

export async function fetchUnifiedSearch(query: string): Promise<UnifiedSearchResponse> {
  const res = await fetch(`${getApiBaseUrl()}/api/unified-search?q=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error(`Search failed (${res.status})`);
  return (await res.json()) as UnifiedSearchResponse;
}
