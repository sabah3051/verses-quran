import { PlayCircle, ExternalLink, Video } from "lucide-react";
import type { StudyVideo } from "@workspace/api-client-react";

export type StudySectionTopic = "morphology" | "context" | "tafsir" | "videos";

export interface ScholarChannel {
  id: string;
  name: string;
  shortName: string;
  queryPrefix: string;
}

export const TAFSIR_SCHOLAR_CHANNELS: ScholarChannel[] = [
  {
    id: "epic",
    name: "EPIC Masjid",
    shortName: "EPIC Masjid",
    queryPrefix: "EPIC Masjid",
  },
  {
    id: "vric",
    name: "Valley Ranch (VRIC)",
    shortName: "Valley Ranch",
    queryPrefix: "Valley Ranch Islamic Center",
  },
  {
    id: "yasir-qadhi",
    name: "Dr. Yasir Qadhi",
    shortName: "Yasir Qadhi",
    queryPrefix: "Yasir Qadhi",
  },
  {
    id: "omar-suleiman",
    name: "Dr. Omar Suleiman",
    shortName: "Omar Suleiman",
    queryPrefix: "Omar Suleiman Yaqeen",
  },
  {
    id: "abdul-rahman-murphy",
    name: "Abdul Rahman Murphy",
    shortName: "Abdul Rahman Murphy",
    queryPrefix: "AbdelRahman Murphy Qalam",
  },
  {
    id: "ali-hammuda",
    name: "Sh. Ali Hammuda",
    shortName: "Ali Hammuda",
    queryPrefix: "Ali Hammuda",
  },
  {
    id: "abdal-hakim-murad",
    name: "Sh. Abdal Hakim Murad",
    shortName: "Abdal Hakim Murad",
    queryPrefix: "Abdal Hakim Murad",
  },
  {
    id: "qalam-institute",
    name: "Qalam Institute",
    shortName: "Qalam Institute",
    queryPrefix: "Qalam Institute",
  },
  {
    id: "yaqeen-institute",
    name: "Yaqeen Institute",
    shortName: "Yaqeen Institute",
    queryPrefix: "Yaqeen Institute",
  },
  {
    id: "cambridge-central-mosque",
    name: "Cambridge Central Mosque",
    shortName: "Cambridge Central Mosque",
    queryPrefix: "Cambridge Central Mosque",
  },
];

const TOPIC_KEYWORDS: Record<StudySectionTopic, string> = {
  morphology: "tafsir explanation",
  context: "tafsir historical context",
  tafsir: "tafsir",
  videos: "tafsir lecture",
};

const TOPIC_HEADINGS: Record<StudySectionTopic, string> = {
  morphology: "Tafsir videos for this verse",
  context: "Tafsir & context lectures",
  tafsir: "Watch scholars explain this tafsir",
  videos: "Browse by Masjid & Scholar",
};

function buildScholarYoutubeUrl(
  channel: ScholarChannel,
  surahName: string,
  verseKey: string,
  topic: StudySectionTopic,
): string {
  const [, ayah] = verseKey.split(":");
  const cleanSurah = surahName.replace(/^Surah\s+/i, "").trim();
  const versePart = ayah ? `verse ${ayah}` : "";
  const query = `${channel.queryPrefix} Surah ${cleanSurah} ${versePart} ${TOPIC_KEYWORDS[topic]}`
    .replace(/\s+/g, " ")
    .trim();
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

export function TafsirVideoLinks({
  verseKey,
  surahName,
  topic,
  verifiedVideos = [],
  compact = false,
}: {
  verseKey: string;
  surahName: string;
  topic: StudySectionTopic;
  verifiedVideos?: StudyVideo[];
  compact?: boolean;
}) {
  const cleanSurah = surahName || `Surah ${verseKey.split(":")[0]}`;
  const featured = verifiedVideos.slice(0, compact ? 2 : 3);

  return (
    <div
      data-testid={`tafsir-video-links-${topic}`}
      className={
        compact
          ? "mt-4 pt-3.5 border-t border-[#1E2A2B]/12 space-y-2.5"
          : "mt-6 rounded-2xl border border-[#1E2A2B]/15 bg-[#FBF8F1] p-4 md:p-5 space-y-3"
      }
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.18em] text-[#6B1826]">
          <Video className="h-3.5 w-3.5 text-[#8F5A6E]" />
          <span>{TOPIC_HEADINGS[topic]}</span>
        </div>
        {!compact && (
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#6B6A60]">
            Surah {cleanSurah} · {verseKey}
          </span>
        )}
      </div>

      {/* Direct verified YouTube lecture links when available for this Surah/verse */}
      {featured.length > 0 && topic !== "videos" && (
        <div className={compact ? "space-y-1.5" : "grid gap-2 sm:grid-cols-3"}>
          {featured.map((vid) => (
            <a
              key={vid.youtubeId}
              href={`https://www.youtube.com/watch?v=${vid.youtubeId}`}
              target="_blank"
              rel="noreferrer"
              data-testid={`link-direct-tafsir-${topic}-${vid.youtubeId}`}
              className="group flex items-start gap-2.5 rounded-xl border border-[#1E2A2B]/12 bg-[#F3EEE4]/70 hover:bg-[#F3EEE4] hover:border-[#8F5A6E]/50 px-3 py-2 transition-colors"
            >
              <PlayCircle className="h-4 w-4 text-[#6B1826] group-hover:text-[#8F5A6E] shrink-0 mt-0.5 transition-colors" />
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#1E2A2B] line-clamp-1 leading-snug">
                  {vid.title}
                </div>
                <div className="text-[11px] text-[#6B6A60] truncate">{vid.channelName}</div>
              </div>
            </a>
          ))}
        </div>
      )}

      {/* Direct links to all 6 requested masajid & scholars */}
      <div className="flex flex-wrap gap-1.5">
        {TAFSIR_SCHOLAR_CHANNELS.map((ch) => (
          <a
            key={ch.id}
            href={buildScholarYoutubeUrl(ch, cleanSurah, verseKey, topic)}
            target="_blank"
            rel="noreferrer"
            data-testid={`link-scholar-${topic}-${ch.id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#1E2A2B]/15 bg-[#FBF8F1] hover:border-[#8F5A6E] hover:bg-[#8F5A6E] hover:text-[#FBF8F1] px-2.5 py-1 text-[11px] font-medium text-[#1E2A2B] transition-colors"
          >
            <PlayCircle className="h-3 w-3 opacity-75 shrink-0" />
            <span>{compact ? ch.shortName : ch.name}</span>
            <ExternalLink className="h-2.5 w-2.5 opacity-60 shrink-0" />
          </a>
        ))}
      </div>
    </div>
  );
}
