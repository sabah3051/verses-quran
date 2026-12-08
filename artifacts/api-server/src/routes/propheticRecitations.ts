import { Router, type IRouter } from "express";
import recitationsData from "../data/propheticRecitations.json";

const router: IRouter = Router();

export interface AdditionalNarration {
  reference: string;
  narrator: string;
  collection: string;
  sunnahUrl: string;
  grading: string;
  hadithEnglish: string;
  isnadArabic: string;
  matnArabic: string;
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
  gradingTier?: string;
  gradingAuthority: string;
  hadithEnglish: string;
  hadithArabic: string;
  isnadArabic: string;
  matnArabic: string;
  additionalNarration?: AdditionalNarration;
}

export const ALL_RECITATIONS = recitationsData as PropheticRecitation[];

const TIMING_CATEGORIES = [
  "Before Sleep",
  "Morning & Evening",
  "After Prayer",
  "Friday & Prayer",
  "Daily & Virtue",
];

router.get("/prophetic-recitations", (req, res) => {
  const timing = typeof req.query.timing === "string" ? req.query.timing.trim() : "";
  const q = typeof req.query.q === "string" ? req.query.q.trim().toLowerCase() : "";

  let items = ALL_RECITATIONS;

  if (timing && timing !== "All") {
    const tLower = timing.toLowerCase();
    items = items.filter((item) => {
      const cats = item.timingCategories?.length ? item.timingCategories : [item.timingCategory];
      return cats.some((c) => c.toLowerCase() === tLower);
    });
  }

  if (q) {
    items = items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.whenToRecite.toLowerCase().includes(q) ||
        item.narrator.toLowerCase().includes(q) ||
        item.collection.toLowerCase().includes(q) ||
        item.reference.toLowerCase().includes(q) ||
        item.hadithEnglish.toLowerCase().includes(q) ||
        item.verseKey.includes(q),
    );
  }

  res.json({
    total: items.length,
    categories: TIMING_CATEGORIES,
    sources: [
      {
        name: "Sunnah.com — Kutub al-Sittah",
        description: "Verbatim Arabic chains (isnad), English translations, and scholarly gradings from Sahih al-Bukhari, Sahih Muslim, and Sunan Abi Dawud.",
        url: "https://sunnah.com",
      },
      {
        name: "Quran Foundation (Quran.com)",
        description: "Authentic Mushaf text, verse indexing, and verified audio recitations.",
        url: "https://quran.com",
      },
      {
        name: "Qaf Classical Islamic Library",
        description: "Live classical tafsir and scholarly commentary linked directly from every verse study page.",
        url: "https://qaf.ai",
      },
    ],
    items,
  });
});

export default router;
