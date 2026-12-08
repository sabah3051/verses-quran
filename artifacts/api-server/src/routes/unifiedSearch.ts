import { Router, type IRouter } from "express";
import { ALL_RECITATIONS } from "./propheticRecitations";
import { SEERAH_CHAPTERS, SEERAH_LECTURES } from "./seerah";

const router: IRouter = Router();

const STOPWORDS = new Set([
  "in",
  "of",
  "the",
  "and",
  "for",
  "to",
  "on",
  "at",
  "by",
  "with",
  "from",
  "is",
  "are",
  "was",
  "were",
  "or",
  "as",
  "an",
  "be",
  "al",
  "el",
  "about",
]);

router.get("/unified-search", (req, res) => {
  const rawQ = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const q = rawQ.toLowerCase();
  const tokens = q.split(/\s+/).filter((t) => t.length >= 3 && !STOPWORDS.has(t));

  if (!q || tokens.length === 0) {
    res.json({ query: rawQ, sunnah: [], seerah: [] });
    return;
  }

  const scoreText = (haystack: string): number => {
    const lower = haystack.toLowerCase();
    let score = 0;
    if (lower.includes(q)) score += 6;
    for (const tok of tokens) {
      if (lower.includes(tok)) score += 2;
    }
    return score;
  };

  const sunnah = ALL_RECITATIONS.map((item) => {
    const text = [
      item.title,
      item.arabicTitle,
      item.summary,
      item.whenToRecite,
      item.narrator,
      item.collection,
      item.reference,
      item.hadithEnglish,
      item.verseKey,
      ...(item.timingCategories ?? [item.timingCategory]),
    ].join(" ");
    return { item, score: scoreText(text) };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(({ item }) => ({
      id: item.id,
      title: item.title,
      arabicTitle: item.arabicTitle,
      verseKey: item.verseKey,
      mushafPage: item.mushafPage,
      timingCategories: item.timingCategories ?? [item.timingCategory],
      whenToRecite: item.whenToRecite,
      grading: item.grading,
      reference: item.reference,
      summary: item.summary,
    }));

  const seerah = SEERAH_CHAPTERS.map((ch) => {
    const pairedLectures = SEERAH_LECTURES.filter((l) => l.chapterIds.includes(ch.id));
    const text = [
      ch.title,
      ch.arabicTitle,
      ch.era,
      ch.yearLabel,
      ch.sealedNectarSection,
      ...ch.relatedVerses.map((v) => `${v.verseKey} ${v.label}`),
      ...pairedLectures.map((l) => `${l.title} ${l.scholar} ${l.topicMatch ?? ""}`),
    ].join(" ");
    return { ch, score: scoreText(text) };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(({ ch }) => ({
      id: ch.id,
      order: ch.order,
      era: ch.era,
      title: ch.title,
      arabicTitle: ch.arabicTitle,
      yearLabel: ch.yearLabel,
      sealedNectarSection: ch.sealedNectarSection,
      relatedVerses: ch.relatedVerses,
    }));

  res.json({ query: rawQ, sunnah, seerah });
});

export default router;
