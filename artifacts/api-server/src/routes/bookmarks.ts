import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, bookmarksTable } from "@workspace/db";
import {
  ListBookmarksResponse,
  CreateBookmarkBody,
  CreateBookmarkResponse,
  DeleteBookmarkParams,
  DeleteBookmarkResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/bookmarks", async (req, res) => {
  try {
    const rows = await db
      .select()
      .from(bookmarksTable)
      .orderBy(desc(bookmarksTable.createdAt));

    const payload = ListBookmarksResponse.parse(
      rows.map((r) => ({
        id: r.id,
        verseKey: r.verseKey,
        surahNumber: r.surahNumber,
        surahName: r.surahName,
        ayahNumber: r.ayahNumber,
        page: r.page,
        arabicText: r.arabicText,
        translationText: r.translationText,
        note: r.note,
        createdAt: r.createdAt.toISOString(),
      })),
    );
    res.json(payload);
  } catch (err) {
    req.log.error({ err }, "Failed to list bookmarks");
    res.status(500).json({ error: "Unable to load bookmarks" });
  }
});

router.post("/bookmarks", async (req, res) => {
  const parsed = CreateBookmarkBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid bookmark payload" });
    return;
  }

  const data = parsed.data;
  try {
    const [saved] = await db
      .insert(bookmarksTable)
      .values({
        verseKey: data.verseKey,
        surahNumber: data.surahNumber,
        surahName: data.surahName,
        ayahNumber: data.ayahNumber,
        page: data.page,
        arabicText: data.arabicText,
        translationText: data.translationText,
        note: data.note ?? null,
      })
      .onConflictDoUpdate({
        target: bookmarksTable.verseKey,
        set: {
          note: data.note ?? null,
          translationText: data.translationText,
        },
      })
      .returning();

    res.status(201).json(
      CreateBookmarkResponse.parse({
        id: saved.id,
        verseKey: saved.verseKey,
        surahNumber: saved.surahNumber,
        surahName: saved.surahName,
        ayahNumber: saved.ayahNumber,
        page: saved.page,
        arabicText: saved.arabicText,
        translationText: saved.translationText,
        note: saved.note,
        createdAt: saved.createdAt.toISOString(),
      }),
    );
  } catch (err) {
    req.log.error({ err, verseKey: data.verseKey }, "Failed to save bookmark");
    res.status(500).json({ error: "Unable to save bookmark" });
  }
});

router.delete("/bookmarks/:verseKey", async (req, res) => {
  const parsed = DeleteBookmarkParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid verseKey parameter" });
    return;
  }

  try {
    const deleted = await db
      .delete(bookmarksTable)
      .where(eq(bookmarksTable.verseKey, parsed.data.verseKey))
      .returning();

    if (deleted.length === 0) {
      res.status(404).json({ error: "Bookmark not found" });
      return;
    }

    res.json(DeleteBookmarkResponse.parse({ deleted: true }));
  } catch (err) {
    req.log.error({ err, verseKey: parsed.data.verseKey }, "Failed to delete bookmark");
    res.status(500).json({ error: "Unable to delete bookmark" });
  }
});

export default router;
