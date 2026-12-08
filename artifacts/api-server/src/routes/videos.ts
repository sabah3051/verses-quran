import { Router, type IRouter } from "express";
import { eq, or, desc } from "drizzle-orm";
import { db, studyVideosTable } from "@workspace/db";
import {
  ListVerseVideosParams,
  ListVerseVideosResponse,
  AddVerseVideoParams,
  AddVerseVideoBody,
  AddVerseVideoResponse,
  DeleteVerseVideoParams,
  DeleteVerseVideoResponse,
} from "@workspace/api-zod";
import {
  parseVerseKey,
  fetchAllSurahs,
  type SurahMeta,
  extractYouTubeId,
  fetchYouTubeOEmbed,
  searchYouTubeApi,
} from "../lib/quranCatalog";
import { getCuratedScholarVideos } from "../data/scholarTafsirVideos";

const router: IRouter = Router();

router.get("/verses/:verseKey/videos", async (req, res) => {
  const paramsParsed = ListVerseVideosParams.safeParse(req.params);
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid verseKey parameter" });
    return;
  }

  const coords = parseVerseKey(paramsParsed.data.verseKey);
  if (!coords) {
    res.status(400).json({ error: "Invalid verseKey format. Expected surah:ayah (e.g. 2:255)." });
    return;
  }

  const normalizedKey = `${coords.surah}:${coords.ayah}`;
  const youtubeApiEnabled = Boolean(process.env["YOUTUBE_API_KEY"]);

  try {
    const surahs = await fetchAllSurahs().catch((): SurahMeta[] => []);
    const surahMeta = surahs.find((s) => s.number === coords.surah);
    const surahName = surahMeta ? surahMeta.nameEnglish : `Surah ${coords.surah}`;
    const searchQuery = `Surah ${surahName} verse ${coords.ayah} tafsir explanation`;
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}`;

    // Query DB for exact verse matches or general surah matches
    const dbRows = await db
      .select()
      .from(studyVideosTable)
      .where(
        or(
          eq(studyVideosTable.verseKey, normalizedKey),
          eq(studyVideosTable.surahNumber, coords.surah),
        ),
      )
      .orderBy(desc(studyVideosTable.createdAt));

    // Optionally enrich from YouTube Data API v3 when YOUTUBE_API_KEY is configured
    const existingYtIds = new Set(dbRows.map((r) => r.youtubeId));
    const liveVideos: Array<{
      id: number;
      verseKey: string | null;
      surahNumber: number;
      youtubeId: string;
      title: string;
      channelName: string;
      thumbnailUrl: string;
      description: string | null;
      source: "curated" | "youtube_api" | "community";
      isExactVerseMatch: boolean;
    }> = [];

    if (youtubeApiEnabled) {
      const apiResults = await searchYouTubeApi(searchQuery, 4);
      for (let i = 0; i < apiResults.length; i++) {
        const item = apiResults[i];
        if (!existingYtIds.has(item.youtubeId)) {
          existingYtIds.add(item.youtubeId);
          liveVideos.push({
            id: -(i + 1),
            verseKey: normalizedKey,
            surahNumber: coords.surah,
            youtubeId: item.youtubeId,
            title: item.title,
            channelName: item.channelName,
            thumbnailUrl: item.thumbnailUrl,
            description: item.description || null,
            source: "youtube_api",
            isExactVerseMatch: true,
          });
        }
      }
    }

    const mappedDb = dbRows
      .filter((row) => row.verseKey === normalizedKey || row.verseKey === null)
      .map((row) => ({
        id: row.id,
        verseKey: row.verseKey,
        surahNumber: row.surahNumber,
        youtubeId: row.youtubeId,
        title: row.title,
        channelName: row.channelName,
        thumbnailUrl: row.thumbnailUrl,
        description: row.description,
        source: (row.source === "youtube_api" || row.source === "community"
          ? row.source
          : "curated") as "curated" | "youtube_api" | "community",
        isExactVerseMatch: row.verseKey === normalizedKey,
      }))
      .sort((a, b) => Number(b.isExactVerseMatch) - Number(a.isExactVerseMatch));

    const curatedMatches = getCuratedScholarVideos(coords.surah, normalizedKey).filter((v) => {
      if (existingYtIds.has(v.youtubeId)) return false;
      existingYtIds.add(v.youtubeId);
      return true;
    });

    const communityDb = mappedDb.filter((v) => v.source === "community");
    const otherDb = mappedDb.filter((v) => v.source !== "community");

    const videos = [...communityDb, ...curatedMatches, ...otherDb, ...liveVideos].sort(
      (a, b) => Number(b.isExactVerseMatch) - Number(a.isExactVerseMatch),
    );

    res.json(
      ListVerseVideosResponse.parse({
        verseKey: normalizedKey,
        youtubeApiEnabled,
        searchQuery,
        searchUrl,
        videos,
      }),
    );
  } catch (err) {
    req.log.error({ err, verseKey: normalizedKey }, "Failed to list study videos");
    res.status(500).json({ error: "Unable to load study videos" });
  }
});

router.post("/verses/:verseKey/videos", async (req, res) => {
  const paramsParsed = AddVerseVideoParams.safeParse(req.params);
  const bodyParsed = AddVerseVideoBody.safeParse(req.body);

  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Please provide a valid YouTube video URL" });
    return;
  }

  const coords = parseVerseKey(paramsParsed.data.verseKey);
  if (!coords) {
    res.status(400).json({ error: "Invalid verseKey format" });
    return;
  }

  const youtubeId = extractYouTubeId(bodyParsed.data.youtubeUrl);
  if (!youtubeId) {
    res.status(400).json({
      error: "Could not recognize a YouTube video ID from that URL. Paste a youtube.com or youtu.be link.",
    });
    return;
  }

  const normalizedKey = `${coords.surah}:${coords.ayah}`;

  try {
    const oembed = await fetchYouTubeOEmbed(youtubeId);
    const title = bodyParsed.data.title?.trim() || oembed?.title || `Tafsir Study (${normalizedKey})`;
    const channelName = bodyParsed.data.channelName?.trim() || oembed?.channelName || "YouTube";
    const thumbnailUrl = oembed?.thumbnailUrl || `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
    const description = bodyParsed.data.description?.trim() || null;

    const [inserted] = await db
      .insert(studyVideosTable)
      .values({
        verseKey: normalizedKey,
        surahNumber: coords.surah,
        youtubeId,
        title,
        channelName,
        thumbnailUrl,
        description,
        source: "community",
      })
      .returning();

    res.status(201).json(
      AddVerseVideoResponse.parse({
        id: inserted.id,
        verseKey: inserted.verseKey,
        surahNumber: inserted.surahNumber,
        youtubeId: inserted.youtubeId,
        title: inserted.title,
        channelName: inserted.channelName,
        thumbnailUrl: inserted.thumbnailUrl,
        description: inserted.description,
        source: "community",
        isExactVerseMatch: true,
      }),
    );
  } catch (err) {
    req.log.error({ err, verseKey: normalizedKey, youtubeId }, "Failed to add study video");
    res.status(500).json({ error: "Unable to save study video reference" });
  }
});

router.delete("/videos/:id", async (req, res) => {
  const paramsParsed = DeleteVerseVideoParams.safeParse(req.params);
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid video id" });
    return;
  }

  try {
    const deleted = await db
      .delete(studyVideosTable)
      .where(eq(studyVideosTable.id, paramsParsed.data.id))
      .returning();

    if (deleted.length === 0) {
      res.status(404).json({ error: "Study video not found" });
      return;
    }

    res.json(DeleteVerseVideoResponse.parse({ deleted: true }));
  } catch (err) {
    req.log.error({ err, id: paramsParsed.data.id }, "Failed to delete study video");
    res.status(500).json({ error: "Unable to delete study video" });
  }
});

export default router;
