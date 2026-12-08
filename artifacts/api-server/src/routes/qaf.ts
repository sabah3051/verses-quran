import { Router, type IRouter } from "express";
import {
  SearchQafTafsirQueryParams,
  SearchQafTafsirResponse,
  GetQafPassageQueryParams,
  GetQafPassageResponse,
  TranslateQafPassageBody,
  TranslateQafPassageResponse,
} from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  parseVerseKey,
  fetchAlQuranVerse,
  getCached,
  setCached,
} from "../lib/quranCatalog";

const router: IRouter = Router();
const QAF_BASE_URL = "https://api.qaf.ai/v1";
const QAF_CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour

interface QafApiPageRef {
  vol: string | null;
  page: number | null;
}

interface QafApiPassage {
  id: string;
  title: string;
  url: string;
  turathUrl: string;
  text: string;
  pages?: QafApiPageRef[];
  book: {
    id: string;
    title: string;
    titleArabic: string;
  };
  author: {
    id: number;
    name: string;
    nameArabic: string;
  };
  before?: Array<{ text: string }>;
  after?: Array<{ text: string }>;
}

interface QafLookupCandidate {
  type: "author" | "book";
  id: number | string;
  label: string;
  matchScore: number;
}

function formatCitation(pages?: QafApiPageRef[]): string {
  if (!pages || pages.length === 0) return "";
  const first = pages[0];
  const parts: string[] = [];
  if (first.vol) parts.push(`Vol. ${first.vol}`);
  if (first.page !== null && first.page !== undefined) parts.push(`p. ${first.page}`);
  if (pages.length > 1) {
    const last = pages[pages.length - 1];
    if (last.page && last.page !== first.page) {
      parts.push(`–${last.page}`);
    }
  }
  return parts.join(", ").replace(", –", "–");
}

function buildSearchQuery(arabicText: string): string {
  // Trim very long verses to the opening phrase so Qaf hybrid retrieval stays sharp
  const cleaned = arabicText.replace(/\s+/g, " ").trim();
  if (cleaned.length <= 160) return cleaned;
  return cleaned.slice(0, 160).trim();
}

async function resolveCatalogFilter(
  bookQuery: string,
  apiKey: string,
): Promise<{
  authorIds?: number[];
  bookIds?: string[];
  filterLabel: string | null;
}> {
  const cacheKey = `qaf:lookup:${bookQuery.toLowerCase()}`;
  const cached = getCached<{
    authorIds?: number[];
    bookIds?: string[];
    filterLabel: string | null;
  }>(cacheKey);
  if (cached) return cached;

  const headers = { Authorization: `Bearer ${apiKey}` };
  const [authorRes, bookRes] = await Promise.all([
    fetch(`${QAF_BASE_URL}/catalog/lookup?type=author&query=${encodeURIComponent(bookQuery)}&locale=en`, { headers }),
    fetch(`${QAF_BASE_URL}/catalog/lookup?type=book&query=${encodeURIComponent(bookQuery)}&locale=en`, { headers }),
  ]);

  const authorJson = authorRes.ok
    ? ((await authorRes.json()) as { candidates?: QafLookupCandidate[] })
    : { candidates: [] };
  const bookJson = bookRes.ok
    ? ((await bookRes.json()) as { candidates?: QafLookupCandidate[] })
    : { candidates: [] };

  const topAuthor = authorJson.candidates?.[0];
  const topBook = bookJson.candidates?.[0];

  let resolved: { authorIds?: number[]; bookIds?: string[]; filterLabel: string | null } = {
    filterLabel: null,
  };

  if (topAuthor && (!topBook || topAuthor.matchScore >= topBook.matchScore)) {
    resolved = {
      authorIds: [Number(topAuthor.id)],
      filterLabel: topAuthor.label,
    };
  } else if (topBook) {
    resolved = {
      bookIds: [String(topBook.id)],
      filterLabel: topBook.label,
    };
  }

  setCached(cacheKey, resolved, QAF_CACHE_TTL_MS * 6);
  return resolved;
}

router.get("/qaf/tafsir", async (req, res) => {
  const parsed = SearchQafTafsirQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid Qaf tafsir search parameters" });
    return;
  }

  const { verseKey, bookQuery, limit } = parsed.data;
  const coords = parseVerseKey(verseKey);
  if (!coords) {
    res.status(400).json({ error: "Invalid verseKey format. Expected surah:ayah (e.g. 10:2)." });
    return;
  }

  const normalizedKey = `${coords.surah}:${coords.ayah}`;
  const apiKey = process.env["QAF_API_KEY"];
  if (!apiKey) {
    res.json(
      SearchQafTafsirResponse.parse({
        verseKey: normalizedKey,
        qafEnabled: false,
        filterLabel: null,
        passages: [],
      }),
    );
    return;
  }

  const trimmedFilter = bookQuery?.trim() ?? "";
  const effectiveLimit = limit ?? 6;
  const cacheKey = `qaf:tafsir:${normalizedKey}:${trimmedFilter.toLowerCase()}:${effectiveLimit}`;
  const cached = getCached<unknown>(cacheKey);
  if (cached) {
    res.json(SearchQafTafsirResponse.parse(cached));
    return;
  }

  try {
    const { arabic } = await fetchAlQuranVerse(normalizedKey, "en.sahih");
    const queryText = buildSearchQuery(arabic.text);

    const filters: {
      genres: string[];
      authorIds?: number[];
      bookIds?: string[];
    } = {
      genres: ["quran-commentary"],
    };

    let filterLabel: string | null = null;
    if (trimmedFilter.length > 0) {
      const lookup = await resolveCatalogFilter(trimmedFilter, apiKey);
      if (lookup.authorIds) filters.authorIds = lookup.authorIds;
      if (lookup.bookIds) filters.bookIds = lookup.bookIds;
      filterLabel = lookup.filterLabel ?? trimmedFilter;
    }

    const searchRes = await fetch(`${QAF_BASE_URL}/search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        query: queryText,
        filters,
        limit: effectiveLimit,
        locale: "en",
      }),
    });

    if (!searchRes.ok) {
      const errText = await searchRes.text().catch(() => "");
      req.log.warn({ status: searchRes.status, errText }, "Qaf search request failed");
      res.status(502).json({ error: "Qaf library search failed. Please try again shortly." });
      return;
    }

    const json = (await searchRes.json()) as { results?: QafApiPassage[] };
    const passages = (json.results ?? []).map((item) => ({
      id: item.id,
      title: item.title,
      url: item.url,
      turathUrl: item.turathUrl,
      text: item.text.trim(),
      bookId: item.book.id,
      bookTitle: item.book.title,
      bookTitleArabic: item.book.titleArabic,
      authorName: item.author.name,
      authorNameArabic: item.author.nameArabic,
      citation: formatCitation(item.pages),
    }));

    const payload = {
      verseKey: normalizedKey,
      qafEnabled: true,
      filterLabel,
      passages,
    };

    setCached(cacheKey, payload, QAF_CACHE_TTL_MS);
    res.json(SearchQafTafsirResponse.parse(payload));
  } catch (err) {
    req.log.error({ err, verseKey: normalizedKey }, "Error querying Qaf tafsir library");
    res.status(502).json({ error: "Unable to load classical tafsir passages from Qaf" });
  }
});

router.get("/qaf/passage", async (req, res) => {
  const parsed = GetQafPassageQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid passage parameters" });
    return;
  }

  const apiKey = process.env["QAF_API_KEY"];
  if (!apiKey) {
    res.status(400).json({ error: "QAF_API_KEY is not configured" });
    return;
  }

  const { id, radius } = parsed.data;
  const effectiveRadius = radius ?? 1;
  const cacheKey = `qaf:passage:${id}:${effectiveRadius}`;
  const cached = getCached<unknown>(cacheKey);
  if (cached) {
    res.json(GetQafPassageResponse.parse(cached));
    return;
  }

  try {
    const pRes = await fetch(
      `${QAF_BASE_URL}/passages/${encodeURIComponent(id)}?radius=${effectiveRadius}&locale=en`,
      {
        headers: { Authorization: `Bearer ${apiKey}` },
      },
    );

    if (!pRes.ok) {
      req.log.warn({ status: pRes.status, id }, "Qaf passage fetch failed");
      res.status(502).json({ error: "Unable to load surrounding passage context from Qaf" });
      return;
    }

    const item = (await pRes.json()) as QafApiPassage;
    const payload = {
      id: item.id,
      title: item.title,
      url: item.url,
      turathUrl: item.turathUrl,
      text: item.text.trim(),
      bookTitle: item.book.title,
      bookTitleArabic: item.book.titleArabic,
      authorName: item.author.name,
      authorNameArabic: item.author.nameArabic,
      citation: formatCitation(item.pages),
      beforeText: (item.before ?? []).map((b) => b.text.trim()).filter(Boolean),
      afterText: (item.after ?? []).map((a) => a.text.trim()).filter(Boolean),
    };

    setCached(cacheKey, payload, QAF_CACHE_TTL_MS);
    res.json(GetQafPassageResponse.parse(payload));
  } catch (err) {
    req.log.error({ err, id }, "Error fetching Qaf passage");
    res.status(502).json({ error: "Unable to load passage from Qaf" });
  }
});

router.post("/qaf/translate", async (req, res) => {
  const parsed = TranslateQafPassageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid translation request" });
    return;
  }

  const { passageId, text, bookTitle, authorName, verseKey } = parsed.data;
  const cacheKey = `qaf:translate:${passageId}:${text.length}`;
  const cached = getCached<string>(cacheKey);
  if (cached) {
    res.json(
      TranslateQafPassageResponse.parse({
        passageId,
        englishText: cached,
        cached: true,
      }),
    );
    return;
  }

  try {
    const contextParts: string[] = [];
    if (bookTitle) contextParts.push(`Work: ${bookTitle}`);
    if (authorName) contextParts.push(`Author: ${authorName}`);
    if (verseKey) contextParts.push(`Qur'an verse: ${verseKey}`);

    const completion = await openai.chat.completions.create({
      model: "gpt-6.1-sol",
      max_completion_tokens: 8192,
      messages: [
        {
          role: "system",
          content:
            "You are a specialist translator of classical Arabic Qur'anic exegesis (tafsir). Translate the provided classical Arabic tafsir passage into clear, faithful, readable English. Preserve Qur'anic verse quotations in quotation marks, always render Prophetic honorifics as '(peace and blessings of Allah be upon him)', keep scholarly attributions (e.g., Ibn Abbas, Mujahid, Qatadah, Al-Hasan), maintain paragraph breaks, and transliterate technical Arabic terms briefly in parentheses only when helpful. Output only the English translation without any preamble or closing commentary.",
        },
        {
          role: "user",
          content: `${contextParts.length > 0 ? contextParts.join(" | ") + "\n\n" : ""}${text}`,
        },
      ],
    });

    const englishText = completion.choices[0]?.message?.content?.trim();
    if (!englishText) {
      res.status(502).json({ error: "Translation returned empty content. Please try again." });
      return;
    }

    setCached(cacheKey, englishText, QAF_CACHE_TTL_MS * 24);
    res.json(
      TranslateQafPassageResponse.parse({
        passageId,
        englishText,
        cached: false,
      }),
    );
  } catch (err) {
    req.log.error({ err, passageId }, "Failed to translate Qaf passage");
    res.status(502).json({ error: "Unable to translate this tafsir passage right now" });
  }
});

export default router;
