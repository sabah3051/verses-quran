import { Router, type IRouter } from "express";
import { db, bookmarksTable } from "@workspace/db";
import {
  GetPageQueryParams,
  GetRandomPageQueryParams,
  GetVerseDetailQueryParams,
  ListEditionsResponse,
  ListSurahsResponse,
  GetPageResponse,
  GetRandomPageResponse,
  GetVerseDetailResponse,
} from "@workspace/api-zod";
import {
  TRANSLATION_EDITIONS,
  TAFSIR_EDITIONS,
  getTranslationEdition,
  getTafsirEdition,
  parseVerseKey,
  getAdjacentVerseKeys,
  fetchAlQuranPage,
  fetchAlQuranVerse,
  fetchTafsirText,
  fetchHistoricalContextForVerse,
  fetchAllSurahs,
} from "../lib/quranCatalog";

const router: IRouter = Router();

router.get("/editions", (_req, res) => {
  const payload = ListEditionsResponse.parse({
    translations: TRANSLATION_EDITIONS,
    tafsirs: TAFSIR_EDITIONS,
    youtubeApiEnabled: Boolean(process.env["YOUTUBE_API_KEY"]),
  });
  res.json(payload);
});

router.get("/surahs", async (req, res) => {
  try {
    const surahs = await fetchAllSurahs();
    const payload = ListSurahsResponse.parse(surahs);
    res.json(payload);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch surahs");
    res.status(502).json({ error: "Unable to load surah directory from Quran API" });
  }
});

async function buildPagePayload(pageNumber: number, editionId?: string) {
  const edition = getTranslationEdition(editionId);
  const [{ arabic, translation }, bookmarkRows] = await Promise.all([
    fetchAlQuranPage(pageNumber, edition.id),
    db.select({ verseKey: bookmarksTable.verseKey }).from(bookmarksTable),
  ]);

  const bookmarkedSet = new Set(bookmarkRows.map((b) => b.verseKey));
  const transByNum = new Map(translation.map((a) => [a.number, a.text]));

  const surahNamesSet = new Set<string>();
  const verses = arabic.map((ayah) => {
    const verseKey = `${ayah.surah.number}:${ayah.numberInSurah}`;
    surahNamesSet.add(ayah.surah.englishName);
    return {
      verseKey,
      surahNumber: ayah.surah.number,
      surahName: ayah.surah.englishName,
      surahArabicName: ayah.surah.name,
      ayahNumber: ayah.numberInSurah,
      arabicText: ayah.text,
      translationText: transByNum.get(ayah.number) ?? "",
      juz: ayah.juz,
      page: ayah.page,
      isBookmarked: bookmarkedSet.has(verseKey),
    };
  });

  const juz = verses[0]?.juz ?? 1;

  return {
    pageNumber,
    totalPages: 604,
    juz,
    edition: edition.id,
    editionName: edition.name,
    language: edition.language,
    direction: edition.direction,
    surahsOnPage: Array.from(surahNamesSet),
    verses,
  };
}

router.get("/pages/random", async (req, res) => {
  const parsed = GetRandomPageQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }

  const { edition, excludePage } = parsed.data;
  let randomPage = Math.floor(Math.random() * 604) + 1;
  if (excludePage && randomPage === excludePage) {
    randomPage = (randomPage % 604) + 1;
  }

  try {
    const data = await buildPagePayload(randomPage, edition);
    res.json(GetRandomPageResponse.parse(data));
  } catch (err) {
    req.log.error({ err, randomPage, edition }, "Failed to fetch random Quran page");
    res.status(502).json({ error: "Unable to load random Quran page" });
  }
});

router.get("/page", async (req, res) => {
  const parsed = GetPageQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Page number must be an integer between 1 and 604" });
    return;
  }

  const { pageNumber, edition } = parsed.data;
  try {
    const data = await buildPagePayload(pageNumber, edition);
    res.json(GetPageResponse.parse(data));
  } catch (err) {
    req.log.error({ err, pageNumber, edition }, "Failed to fetch Quran page");
    res.status(502).json({ error: "Unable to load Quran page" });
  }
});

router.get("/verse", async (req, res) => {
  const parsed = GetVerseDetailQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid verse query parameters" });
    return;
  }

  const { verseKey, edition: editionParam, tafsir: tafsirParam } = parsed.data;
  const coords = parseVerseKey(verseKey);
  if (!coords) {
    res.status(400).json({ error: "Invalid verseKey format. Expected surah:ayah (e.g. 2:255)." });
    return;
  }

  const edition = getTranslationEdition(editionParam);
  const tafsirEdition = getTafsirEdition(tafsirParam);
  const normalizedKey = `${coords.surah}:${coords.ayah}`;

  try {
    const [{ arabic, translation }, tafsirText, bookmarkRows] = await Promise.all([
      fetchAlQuranVerse(normalizedKey, edition.id),
      fetchTafsirText(tafsirEdition.id, coords.surah, coords.ayah),
      db.select({ verseKey: bookmarksTable.verseKey }).from(bookmarksTable),
    ]);

    const historicalContext = await fetchHistoricalContextForVerse(
      coords.surah,
      coords.ayah,
      arabic.surah.revelationType,
    );

    const isBookmarked = bookmarkRows.some((b) => b.verseKey === normalizedKey);
    const { prevVerseKey, nextVerseKey } = getAdjacentVerseKeys(coords.surah, coords.ayah);

    const payload = GetVerseDetailResponse.parse({
      verseKey: normalizedKey,
      surahNumber: arabic.surah.number,
      surahName: arabic.surah.englishName,
      surahArabicName: arabic.surah.name,
      surahEnglishTranslation: arabic.surah.englishNameTranslation,
      revelationType: arabic.surah.revelationType,
      ayahNumber: arabic.numberInSurah,
      totalAyahsInSurah: arabic.surah.numberOfAyahs,
      arabicText: arabic.text,
      translationText: translation.text,
      edition: edition.id,
      editionName: edition.name,
      language: edition.language,
      direction: edition.direction,
      page: arabic.page,
      juz: arabic.juz,
      isBookmarked,
      prevVerseKey,
      nextVerseKey,
      tafsir: {
        tafsirId: tafsirEdition.id,
        tafsirName: tafsirEdition.name,
        author: tafsirEdition.author,
        language: tafsirEdition.language,
        direction: tafsirEdition.direction,
        text: tafsirText,
      },
      historicalContext,
    });

    res.json(payload);
  } catch (err) {
    req.log.error({ err, verseKey: normalizedKey }, "Failed to fetch verse detail and tafsir");
    res.status(502).json({ error: "Unable to load verse and tafsir commentary" });
  }
});

export default router;
