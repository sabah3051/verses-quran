import { logger } from "./logger";

export interface TranslationEditionInfo {
  id: string;
  name: string;
  translator: string;
  language: string;
  languageCode: string;
  direction: "ltr" | "rtl";
}

export interface TafsirEditionInfo {
  id: string;
  name: string;
  author: string;
  language: string;
  direction: "ltr" | "rtl";
}

export const TRANSLATION_EDITIONS: TranslationEditionInfo[] = [
  {
    id: "en.sahih",
    name: "Sahih International",
    translator: "Saheeh International",
    language: "English",
    languageCode: "en",
    direction: "ltr",
  },
  {
    id: "en.khattab",
    name: "The Clear Quran",
    translator: "Dr. Mustafa Khattab",
    language: "English",
    languageCode: "en",
    direction: "ltr",
  },
  {
    id: "en.yusufali",
    name: "Yusuf Ali",
    translator: "Abdullah Yusuf Ali",
    language: "English",
    languageCode: "en",
    direction: "ltr",
  },
  {
    id: "ur.jalandhry",
    name: "Fateh Muhammad Jalandhry",
    translator: "Fateh Muhammad Jalandhry",
    language: "Urdu",
    languageCode: "ur",
    direction: "rtl",
  },
  {
    id: "fr.hamidullah",
    name: "Muhammad Hamidullah",
    translator: "Muhammad Hamidullah",
    language: "French",
    languageCode: "fr",
    direction: "ltr",
  },
  {
    id: "es.cortes",
    name: "Julio Cortes",
    translator: "Julio Cortes",
    language: "Spanish",
    languageCode: "es",
    direction: "ltr",
  },
  {
    id: "id.indonesian",
    name: "Bahasa Indonesia",
    translator: "Indonesian Ministry of Religious Affairs",
    language: "Indonesian",
    languageCode: "id",
    direction: "ltr",
  },
  {
    id: "tr.diyanet",
    name: "Diyanet Isleri",
    translator: "Diyanet Isleri Baskanligi",
    language: "Turkish",
    languageCode: "tr",
    direction: "ltr",
  },
  {
    id: "bn.bengali",
    name: "Muhiuddin Khan",
    translator: "Muhiuddin Khan",
    language: "Bengali",
    languageCode: "bn",
    direction: "ltr",
  },
  {
    id: "de.bubenheim",
    name: "Bubenheim & Elyas",
    translator: "A. S. F. Bubenheim & N. Elyas",
    language: "German",
    languageCode: "de",
    direction: "ltr",
  },
  {
    id: "ru.kuliev",
    name: "Elmir Kuliev",
    translator: "Elmir Kuliev",
    language: "Russian",
    languageCode: "ru",
    direction: "ltr",
  },
  {
    id: "ms.basmeih",
    name: "Abdullah Muhammad Basmeih",
    translator: "Abdullah Muhammad Basmeih",
    language: "Malay",
    languageCode: "ms",
    direction: "ltr",
  },
];

export const TAFSIR_EDITIONS: TafsirEditionInfo[] = [
  {
    id: "en-tafisr-ibn-kathir",
    name: "Tafsir Ibn Kathir",
    author: "Imam Ismail ibn Kathir",
    language: "English",
    direction: "ltr",
  },
  {
    id: "en-al-jalalayn",
    name: "Tafsir al-Jalalayn",
    author: "Jalal al-Din al-Mahalli & al-Suyuti",
    language: "English",
    direction: "ltr",
  },
  {
    id: "en-tafsir-maarif-ul-quran",
    name: "Ma'arif al-Qur'an",
    author: "Mufti Muhammad Shafi",
    language: "English",
    direction: "ltr",
  },
  {
    id: "ar-tafsir-ibn-kathir",
    name: "تفسير ابن كثير",
    author: "الإمام إسماعيل بن كثير",
    language: "Arabic",
    direction: "rtl",
  },
  {
    id: "ar-tafsir-al-tabari",
    name: "تفسير الطبري",
    author: "الإمام محمد بن جرير الطبري",
    language: "Arabic",
    direction: "rtl",
  },
  {
    id: "ur-tafseer-ibn-e-kaseer",
    name: "تفسیر ابن کثیر (اردو)",
    author: "امام اسماعیل بن کثیر",
    language: "Urdu",
    direction: "rtl",
  },
  {
    id: "ru-tafseer-al-saddi",
    name: "Тафсир ас-Саади",
    author: "Абдуррахман ас-Саади",
    language: "Russian",
    direction: "ltr",
  },
];

// Exact Madani Mushaf starting page (1-604) for each Surah (index 0 = Surah 1)
export const SURAH_START_PAGES: number[] = [
  1, 2, 50, 77, 106, 128, 151, 177, 187, 208,
  221, 235, 249, 255, 262, 267, 282, 293, 305, 312,
  322, 332, 342, 350, 359, 367, 377, 385, 396, 404,
  411, 415, 418, 428, 434, 440, 446, 453, 458, 467,
  477, 483, 489, 496, 499, 502, 507, 511, 515, 518,
  520, 523, 526, 528, 531, 534, 537, 542, 545, 549,
  551, 553, 554, 556, 558, 560, 562, 564, 566, 568,
  570, 572, 574, 575, 577, 578, 580, 582, 583, 585,
  586, 587, 587, 589, 590, 591, 591, 592, 593, 594,
  595, 595, 596, 596, 597, 597, 598, 598, 599, 599,
  600, 600, 601, 601, 601, 602, 602, 602, 603, 603,
  603, 604, 604, 604,
];

// Ayah counts for all 114 Surahs (index 0 = Surah 1)
export const SURAH_AYAH_COUNTS: number[] = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109,
  123, 111, 43, 52, 99, 128, 111, 110, 98, 135,
  112, 78, 118, 64, 77, 227, 93, 88, 69, 60,
  34, 30, 73, 54, 45, 83, 182, 88, 75, 85,
  54, 53, 89, 59, 37, 35, 38, 29, 18, 45,
  60, 49, 62, 55, 78, 96, 29, 22, 24, 13,
  14, 11, 11, 18, 12, 12, 30, 52, 52, 44,
  28, 28, 20, 56, 40, 31, 50, 40, 46, 42,
  29, 19, 36, 25, 22, 17, 19, 26, 30, 20,
  15, 21, 11, 8, 8, 19, 5, 8, 8, 11,
  11, 8, 3, 9, 5, 4, 7, 3, 6, 3,
  5, 4, 5, 6,
];

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

export function getCached<T>(key: string): T | null {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return entry.data as T;
}

export function setCached<T>(key: string, data: T, ttlMs = CACHE_TTL_MS): void {
  memoryCache.set(key, { data, expiresAt: Date.now() + ttlMs });
}

export function getTranslationEdition(editionId?: string): TranslationEditionInfo {
  const found = TRANSLATION_EDITIONS.find((e) => e.id === editionId);
  return found ?? TRANSLATION_EDITIONS[0];
}

export function getTafsirEdition(tafsirId?: string): TafsirEditionInfo {
  const found = TAFSIR_EDITIONS.find((e) => e.id === tafsirId);
  return found ?? TAFSIR_EDITIONS[0];
}

export function parseVerseKey(verseKey: string): { surah: number; ayah: number } | null {
  const match = /^(\d{1,3}):(\d{1,3})$/.exec(verseKey.trim());
  if (!match) return null;
  const surah = Number(match[1]);
  const ayah = Number(match[2]);
  if (surah < 1 || surah > 114) return null;
  const maxAyah = SURAH_AYAH_COUNTS[surah - 1];
  if (ayah < 1 || ayah > maxAyah) return null;
  return { surah, ayah };
}

export function getAdjacentVerseKeys(surah: number, ayah: number): {
  prevVerseKey: string | null;
  nextVerseKey: string | null;
} {
  let prevVerseKey: string | null = null;
  let nextVerseKey: string | null = null;

  if (ayah > 1) {
    prevVerseKey = `${surah}:${ayah - 1}`;
  } else if (surah > 1) {
    const prevSurahCount = SURAH_AYAH_COUNTS[surah - 2];
    prevVerseKey = `${surah - 1}:${prevSurahCount}`;
  }

  const currentSurahCount = SURAH_AYAH_COUNTS[surah - 1];
  if (ayah < currentSurahCount) {
    nextVerseKey = `${surah}:${ayah + 1}`;
  } else if (surah < 114) {
    nextVerseKey = `${surah + 1}:1`;
  }

  return { prevVerseKey, nextVerseKey };
}

export interface AlQuranAyah {
  number: number;
  text: string;
  surah: {
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation: string;
    numberOfAyahs: number;
    revelationType: string;
  };
  numberInSurah: number;
  juz: number;
  page: number;
}

const KHATTAB_CDN_URL =
  "https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/eng-mustafakhattaba.min.json";

async function fetchKhattabMap(): Promise<Map<string, string>> {
  const cacheKey = "cdn:en.khattab:map";
  const cached = getCached<Map<string, string>>(cacheKey);
  if (cached) return cached;

  const res = await fetch(KHATTAB_CDN_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Mustafa Khattab translation: ${res.status}`);
  }
  const json = (await res.json()) as {
    quran?: Array<{ chapter: number; verse: number; text: string }>;
  };
  const map = new Map<string, string>();
  for (const row of json.quran ?? []) {
    map.set(`${row.chapter}:${row.verse}`, row.text);
  }
  setCached(cacheKey, map, 1000 * 60 * 60 * 12);
  return map;
}

export async function fetchAlQuranPage(
  pageNumber: number,
  editionId: string,
): Promise<{ arabic: AlQuranAyah[]; translation: AlQuranAyah[] }> {
  const cacheKey = `page:${pageNumber}:${editionId}`;
  const cached = getCached<{ arabic: AlQuranAyah[]; translation: AlQuranAyah[] }>(cacheKey);
  if (cached) return cached;

  if (editionId === "en.khattab") {
    const [arabicRes, khattabMap] = await Promise.all([
      fetch(`https://api.alquran.cloud/v1/page/${pageNumber}/quran-uthmani`),
      fetchKhattabMap(),
    ]);
    if (!arabicRes.ok) {
      throw new Error(`AlQuran.cloud page fetch failed: ${arabicRes.status}`);
    }
    const arabicJson = (await arabicRes.json()) as { data?: { ayahs?: AlQuranAyah[] } };
    const arabic = arabicJson.data?.ayahs ?? [];
    const translation: AlQuranAyah[] = arabic.map((a) => ({
      ...a,
      text: khattabMap.get(`${a.surah.number}:${a.numberInSurah}`) ?? "",
    }));
    const result = { arabic, translation };
    setCached(cacheKey, result);
    return result;
  }

  const [arabicRes, transRes] = await Promise.all([
    fetch(`https://api.alquran.cloud/v1/page/${pageNumber}/quran-uthmani`),
    fetch(`https://api.alquran.cloud/v1/page/${pageNumber}/${editionId}`),
  ]);

  if (!arabicRes.ok || !transRes.ok) {
    throw new Error(`AlQuran.cloud page fetch failed: ${arabicRes.status}/${transRes.status}`);
  }

  const arabicJson = (await arabicRes.json()) as { data?: { ayahs?: AlQuranAyah[] } };
  const transJson = (await transRes.json()) as { data?: { ayahs?: AlQuranAyah[] } };

  const arabic = arabicJson.data?.ayahs ?? [];
  const translation = transJson.data?.ayahs ?? [];

  const result = { arabic, translation };
  setCached(cacheKey, result);
  return result;
}

export async function fetchAlQuranVerse(
  verseKey: string,
  editionId: string,
): Promise<{ arabic: AlQuranAyah; translation: AlQuranAyah }> {
  const cacheKey = `verse:${verseKey}:${editionId}`;
  const cached = getCached<{ arabic: AlQuranAyah; translation: AlQuranAyah }>(cacheKey);
  if (cached) return cached;

  if (editionId === "en.khattab") {
    const [arabicRes, khattabMap] = await Promise.all([
      fetch(`https://api.alquran.cloud/v1/ayah/${verseKey}/quran-uthmani`),
      fetchKhattabMap(),
    ]);
    if (!arabicRes.ok) {
      throw new Error(`AlQuran.cloud verse fetch failed: ${arabicRes.status}`);
    }
    const arabicJson = (await arabicRes.json()) as { data?: AlQuranAyah };
    if (!arabicJson.data) {
      throw new Error("Incomplete verse payload from AlQuran.cloud");
    }
    const arabic = arabicJson.data;
    const translation: AlQuranAyah = {
      ...arabic,
      text: khattabMap.get(`${arabic.surah.number}:${arabic.numberInSurah}`) ?? "",
    };
    const result = { arabic, translation };
    setCached(cacheKey, result);
    return result;
  }

  const res = await fetch(
    `https://api.alquran.cloud/v1/ayah/${verseKey}/editions/quran-uthmani,${editionId}`,
  );
  if (!res.ok) {
    throw new Error(`AlQuran.cloud verse fetch failed: ${res.status}`);
  }

  const json = (await res.json()) as { data?: AlQuranAyah[] };
  if (!json.data || json.data.length < 2) {
    throw new Error("Incomplete verse payload from AlQuran.cloud");
  }

  const result = { arabic: json.data[0], translation: json.data[1] };
  setCached(cacheKey, result);
  return result;
}

export async function fetchTafsirText(
  tafsirSlug: string,
  surah: number,
  ayah: number,
): Promise<string> {
  const cacheKey = `tafsir:${tafsirSlug}:${surah}:${ayah}`;
  const cached = getCached<string>(cacheKey);
  if (cached) return cached;

  const url = `https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/${tafsirSlug}/${surah}/${ayah}.json`;
  const res = await fetch(url);
  if (!res.ok) {
    logger.warn({ tafsirSlug, surah, ayah, status: res.status }, "Tafsir not found for ayah");
    return "Commentary for this specific verse is grouped with an adjacent verse in this tafsir edition. Try switching to another tafsir edition or checking the previous verse.";
  }

  const json = (await res.json()) as { text?: string };
  const rawText = (json.text ?? "").trim();
  const text =
    rawText.length > 0
      ? rawText
      : "Commentary for this specific verse is grouped with an adjacent verse in this tafsir edition. Try viewing the previous verse or selecting another tafsir edition.";

  setCached(cacheKey, text);
  return text;
}

export interface AsbabEntryItem {
  verseKey: string;
  ayahNumber: number;
  text: string;
}

export interface HistoricalContextPayload {
  source: string;
  author: string;
  translator: string;
  revelationPeriod: string;
  exactMatch: AsbabEntryItem | null;
  surahOccasions: AsbabEntryItem[];
}

async function fetchAsbabSurahEntries(surah: number): Promise<AsbabEntryItem[]> {
  const cacheKey = `asbab:wahidi:surah:${surah}`;
  const cached = getCached<AsbabEntryItem[]>(cacheKey);
  if (cached) return cached;

  try {
    const url = `https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir/en-asbab-al-nuzul-by-al-wahidi/${surah}.json`;
    const res = await fetch(url);
    if (!res.ok) {
      setCached(cacheKey, [], 1000 * 60 * 60 * 6);
      return [];
    }
    const json = (await res.json()) as {
      ayahs?: Array<{ ayah: number; surah: number; text: string }>;
    };
    const entries: AsbabEntryItem[] = (json.ayahs ?? [])
      .filter((a) => typeof a.text === "string" && a.text.trim().length > 0)
      .map((a) => ({
        verseKey: `${surah}:${a.ayah}`,
        ayahNumber: a.ayah,
        text: a.text.trim(),
      }))
      .sort((a, b) => a.ayahNumber - b.ayahNumber);

    setCached(cacheKey, entries, 1000 * 60 * 60 * 12);
    return entries;
  } catch (err) {
    logger.warn({ err, surah }, "Failed to fetch Asbab al-Nuzul for surah");
    return [];
  }
}

function entryCoversAyah(entry: AsbabEntryItem, surah: number, ayah: number): boolean {
  if (entry.ayahNumber === ayah) return true;
  // Check range headers like [96:17-19] or [2:115-117]
  const rangeRegex = new RegExp(`\\[${surah}:(\\d+)-(\\d+)\\]`);
  const match = rangeRegex.exec(entry.text.slice(0, 260));
  if (match) {
    const start = Number(match[1]);
    const end = Number(match[2]);
    if (ayah >= start && ayah <= end) return true;
  }
  return false;
}

export async function fetchHistoricalContextForVerse(
  surah: number,
  ayah: number,
  revelationType: string,
): Promise<HistoricalContextPayload> {
  const entries = await fetchAsbabSurahEntries(surah);
  const exactMatch = entries.find((e) => entryCoversAyah(e, surah, ayah)) ?? null;
  const surahOccasions = entries
    .filter((e) => !exactMatch || e.verseKey !== exactMatch.verseKey)
    .slice(0, 3);

  const period =
    revelationType.toLowerCase() === "medinan"
      ? "Medinan Period (622–632 CE)"
      : "Meccan Period (610–622 CE)";

  return {
    source: "Asbab al-Nuzul (Occasions of Revelation)",
    author: "Imam 'Ali ibn Ahmad al-Wahidi (d. 468 AH / 1075 CE)",
    translator: "Mokrane Guezzou (Royal Aal al-Bayt Institute)",
    revelationPeriod: period,
    exactMatch,
    surahOccasions,
  };
}

export interface SurahMeta {
  number: number;
  nameArabic: string;
  nameEnglish: string;
  englishTranslation: string;
  ayahCount: number;
  revelationType: string;
  startPage: number;
}

export async function fetchAllSurahs(): Promise<SurahMeta[]> {
  const cacheKey = "surahs:all";
  const cached = getCached<SurahMeta[]>(cacheKey);
  if (cached) return cached;

  const res = await fetch("https://api.alquran.cloud/v1/surah");
  if (!res.ok) {
    throw new Error(`AlQuran.cloud surah list failed: ${res.status}`);
  }
  const json = (await res.json()) as {
    data?: Array<{
      number: number;
      name: string;
      englishName: string;
      englishNameTranslation: string;
      numberOfAyahs: number;
      revelationType: string;
    }>;
  };

  const surahs: SurahMeta[] = (json.data ?? []).map((s) => ({
    number: s.number,
    nameArabic: s.name,
    nameEnglish: s.englishName,
    englishTranslation: s.englishNameTranslation,
    ayahCount: s.numberOfAyahs,
    revelationType: s.revelationType,
    startPage: SURAH_START_PAGES[s.number - 1] ?? 1,
  }));

  setCached(cacheKey, surahs, 1000 * 60 * 60 * 12);
  return surahs;
}

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }
  try {
    const url = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    if (url.hostname.includes("youtu.be")) {
      const id = url.pathname.replace(/^\//, "").split("/")[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (url.hostname.includes("youtube.com")) {
      const v = url.searchParams.get("v");
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const embedMatch = /\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/.exec(url.pathname);
      if (embedMatch) return embedMatch[1];
    }
  } catch {
    return null;
  }
  return null;
}

export async function fetchYouTubeOEmbed(youtubeId: string): Promise<{
  title: string;
  channelName: string;
  thumbnailUrl: string;
} | null> {
  try {
    const watchUrl = `https://www.youtube.com/watch?v=${youtubeId}`;
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`,
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    };
    return {
      title: json.title ?? "Quran Study Video",
      channelName: json.author_name ?? "YouTube",
      thumbnailUrl: json.thumbnail_url ?? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
    };
  } catch {
    return null;
  }
}

export async function searchYouTubeApi(
  query: string,
  maxResults = 4,
): Promise<
  Array<{
    youtubeId: string;
    title: string;
    channelName: string;
    thumbnailUrl: string;
    description: string;
  }>
> {
  const apiKey = process.env["YOUTUBE_API_KEY"];
  if (!apiKey) return [];

  const cacheKey = `yt:${query}`;
  const cached = getCached<
    Array<{
      youtubeId: string;
      title: string;
      channelName: string;
      thumbnailUrl: string;
      description: string;
    }>
  >(cacheKey);
  if (cached) return cached;

  try {
    const params = new URLSearchParams({
      part: "snippet",
      type: "video",
      q: query,
      maxResults: String(maxResults),
      safeSearch: "strict",
      relevanceLanguage: "en",
      key: apiKey,
    });
    const res = await fetch(`https://www.googleapis.com/youtube/v3/search?${params.toString()}`);
    if (!res.ok) {
      logger.warn({ status: res.status }, "YouTube Data API search failed");
      return [];
    }
    const json = (await res.json()) as {
      items?: Array<{
        id?: { videoId?: string };
        snippet?: {
          title?: string;
          channelTitle?: string;
          description?: string;
          thumbnails?: { high?: { url?: string }; medium?: { url?: string } };
        };
      }>;
    };

    const items = (json.items ?? [])
      .filter((item) => Boolean(item.id?.videoId))
      .map((item) => {
        const videoId = item.id!.videoId!;
        return {
          youtubeId: videoId,
          title: item.snippet?.title ?? "Tafsir Study Video",
          channelName: item.snippet?.channelTitle ?? "YouTube",
          thumbnailUrl:
            item.snippet?.thumbnails?.high?.url ??
            item.snippet?.thumbnails?.medium?.url ??
            `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          description: item.snippet?.description ?? "",
        };
      });

    setCached(cacheKey, items, 1000 * 60 * 60 * 6);
    return items;
  } catch (err) {
    logger.error({ err }, "Error calling YouTube Data API");
    return [];
  }
}
