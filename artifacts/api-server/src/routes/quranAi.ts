import { Router, type IRouter } from "express";
import {
  GetVerseMorphologyQueryParams,
  GetVerseMorphologyResponse,
  SearchQuranAiQueryParams,
  SearchQuranAiResponse,
} from "@workspace/api-zod";
import {
  parseVerseKey,
  getTranslationEdition,
  fetchAlQuranVerse,
  getCached,
  setCached,
} from "../lib/quranCatalog";
import { logger } from "../lib/logger";

const router: IRouter = Router();
const QURAN_AI_MCP_URL = "https://mcp.quran.ai";
const MCP_CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour

let activeSessionId: string | null = null;
let rpcCounter = 10;

async function parseSseJson(res: Response): Promise<unknown[]> {
  const text = await res.text();
  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return [JSON.parse(text)];
  }
  const results: unknown[] = [];
  for (const line of text.split("\n")) {
    if (line.startsWith("data: ")) {
      try {
        results.push(JSON.parse(line.slice(6)));
      } catch {
        // ignore keepalive or non-json frames
      }
    }
  }
  return results;
}

async function initMcpSession(): Promise<string> {
  const initRes = await fetch(QURAN_AI_MCP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: ++rpcCounter,
      method: "initialize",
      params: {
        protocolVersion: "2025-03-26",
        capabilities: {},
        clientInfo: { name: "verses-app", version: "1.0.0" },
      },
    }),
  });

  if (!initRes.ok) {
    throw new Error(`mcp.quran.ai initialize failed: ${initRes.status}`);
  }
  const sid = initRes.headers.get("mcp-session-id");
  if (!sid) {
    throw new Error("mcp.quran.ai did not return mcp-session-id");
  }
  // Consume init response body
  await initRes.text().catch(() => {});

  // Send notifications/initialized
  await fetch(QURAN_AI_MCP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "mcp-session-id": sid,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "notifications/initialized",
    }),
  }).catch(() => {});

  activeSessionId = sid;
  return sid;
}

async function callQuranAiTool<T>(toolName: string, args: Record<string, unknown>): Promise<T> {
  const runOnce = async (sid: string) => {
    const res = await fetch(QURAN_AI_MCP_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "mcp-session-id": sid,
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: ++rpcCounter,
        method: "tools/call",
        params: {
          name: toolName,
          arguments: args,
        },
      }),
    });
    return res;
  };

  let sid = activeSessionId ?? (await initMcpSession());
  let res = await runOnce(sid);

  if (res.status === 400 || res.status === 404 || res.status === 401) {
    // Session expired on remote server; re-initialize once
    sid = await initMcpSession();
    res = await runOnce(sid);
  }

  if (!res.ok) {
    throw new Error(`mcp.quran.ai tool ${toolName} failed with ${res.status}`);
  }

  const messages = (await parseSseJson(res)) as Array<{
    result?: { content?: Array<{ text?: string }>; isError?: boolean };
    error?: { message?: string };
  }>;

  const first = messages[0];
  if (first?.error) {
    throw new Error(first.error.message ?? `MCP error calling ${toolName}`);
  }
  const textContent = first?.result?.content?.[0]?.text;
  if (first?.result?.isError) {
    throw new Error(textContent || `MCP tool ${toolName} returned an error`);
  }
  if (!textContent) {
    throw new Error(`Empty response from mcp.quran.ai tool ${toolName}`);
  }
  return JSON.parse(textContent) as T;
}

interface RawMorphologyResponse {
  ayah_key: string;
  words?: Array<{
    position: number;
    text_uthmani: string;
    transliteration?: string;
    translation?: string;
    root?: string | null;
    root_frequency?: { verse_count?: number } | null;
    lemma?: string | null;
    grammatical_features?: { part_of_speech?: string | null } | null;
    description?: string;
  }>;
}

router.get("/quran-ai/morphology", async (req, res) => {
  const parsed = GetVerseMorphologyQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid verseKey parameter" });
    return;
  }

  const coords = parseVerseKey(parsed.data.verseKey);
  if (!coords) {
    res.status(400).json({ error: "Invalid verseKey format. Expected surah:ayah (e.g. 2:255)." });
    return;
  }

  const normalizedKey = `${coords.surah}:${coords.ayah}`;
  const cacheKey = `quranai:morph:${normalizedKey}`;
  const cached = getCached<unknown>(cacheKey);
  if (cached) {
    res.json(GetVerseMorphologyResponse.parse(cached));
    return;
  }

  try {
    const raw = await callQuranAiTool<RawMorphologyResponse>("fetch_word_morphology", {
      ayah_key: normalizedKey,
    });

    const words = (raw.words ?? [])
      .filter((w) => Boolean(w.transliteration || w.translation || w.grammatical_features?.part_of_speech))
      .map((w) => ({
        position: w.position,
        textUthmani: w.text_uthmani,
        transliteration: w.transliteration ?? "",
        translation: w.translation ?? "",
        root: w.root ?? null,
        rootVerseCount: w.root_frequency?.verse_count ?? null,
        lemma: w.lemma ?? null,
        partOfSpeech: w.grammatical_features?.part_of_speech ?? null,
        description: w.description ?? "",
      }));

    const payload = {
      verseKey: normalizedKey,
      words,
    };

    setCached(cacheKey, payload, MCP_CACHE_TTL_MS);
    res.json(GetVerseMorphologyResponse.parse(payload));
  } catch (err) {
    req.log.error({ err, verseKey: normalizedKey }, "Failed to fetch morphology from mcp.quran.ai");
    res.status(502).json({ error: "Unable to load word morphology from Quran.ai" });
  }
});

interface RawSearchResponse {
  query: string;
  results?: Array<{
    rank: number;
    ayah_key: string;
    surah: number;
    ayah: number;
    text: string;
    relevance_score: number;
  }>;
}

router.get("/quran-ai/search", async (req, res) => {
  const parsed = SearchQuranAiQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Please enter a search query of at least 2 characters" });
    return;
  }

  const query = parsed.data.query.trim();
  const edition = getTranslationEdition(parsed.data.edition);
  const limit = parsed.data.limit ?? 8;

  const cacheKey = `quranai:search:${query.toLowerCase()}:${edition.id}:${limit}`;
  const cached = getCached<unknown>(cacheKey);
  if (cached) {
    res.json(SearchQuranAiResponse.parse(cached));
    return;
  }

  try {
    const raw = await callQuranAiTool<RawSearchResponse>("search_quran", {
      query,
    });

    const topHits = (raw.results ?? []).slice(0, limit);

    // Enrich with translated text and Surah name in parallel
    const enriched = await Promise.all(
      topHits.map(async (hit, idx) => {
        try {
          const { arabic, translation } = await fetchAlQuranVerse(hit.ayah_key, edition.id);
          return {
            rank: hit.rank ?? idx + 1,
            verseKey: hit.ayah_key,
            surahNumber: hit.surah,
            surahName: arabic.surah.englishName,
            ayahNumber: hit.ayah,
            arabicText: arabic.text || hit.text,
            translationText: translation.text,
            relevanceScore: Number(hit.relevance_score ?? 0),
          };
        } catch (innerErr) {
          logger.warn({ innerErr, ayahKey: hit.ayah_key }, "Fallback without enriched translation");
          return {
            rank: hit.rank ?? idx + 1,
            verseKey: hit.ayah_key,
            surahNumber: hit.surah,
            surahName: `Surah ${hit.surah}`,
            ayahNumber: hit.ayah,
            arabicText: hit.text,
            translationText: "",
            relevanceScore: Number(hit.relevance_score ?? 0),
          };
        }
      }),
    );

    const payload = {
      query,
      edition: edition.id,
      results: enriched,
    };

    setCached(cacheKey, payload, MCP_CACHE_TTL_MS);
    res.json(SearchQuranAiResponse.parse(payload));
  } catch (err) {
    req.log.error({ err, query }, "Failed to search Quran via mcp.quran.ai");
    res.status(502).json({ error: "Unable to complete semantic Quran search right now" });
  }
});

export default router;
