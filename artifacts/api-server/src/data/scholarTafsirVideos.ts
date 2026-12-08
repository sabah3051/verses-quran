export interface CuratedScholarVideo {
  surahNumbers: number[];
  verseKey?: string;
  youtubeId: string;
  title: string;
  channelName: string;
  description: string;
}

/**
 * Live oEmbed-verified YouTube tafsir lectures from EPIC Masjid, Dr. Yasir Qadhi,
 * Dr. Omar Suleiman (Yaqeen / Quran 30 for 30), Ustadh AbdelRahman Murphy (Qalam / Roots),
 * and Shaykh Ali Hammuda.
 */
export const CURATED_SCHOLAR_TAFSIR_VIDEOS: CuratedScholarVideo[] = [
  // Surah 1: Al-Faatiha
  {
    surahNumbers: [1],
    youtubeId: "-7hPrhMfqAc",
    title: "Tafsir Surat al-Fatihah (Part 1) — Dr. Yasir Qadhi",
    channelName: "Dr. Yasir Qadhi",
    description: "Verse-by-verse tafsir of Surah Al-Fatiha, its virtues, structure, and spiritual themes.",
  },
  {
    surahNumbers: [1],
    verseKey: "1:1",
    youtubeId: "TP31j-zmnKY",
    title: "Tafsir Surat al-Fatihah (Part 5): Bismillah — Dr. Yasir Qadhi",
    channelName: "Dr. Yasir Qadhi",
    description: "Detailed commentary on Bismillah ar-Rahman ar-Rahim and its place in Surah Al-Fatiha.",
  },
  {
    surahNumbers: [1],
    youtubeId: "YKKZ6gzZn9c",
    title: "Tafsir Surat Al-Fatiha — Dr. Yasir Qadhi (Ramadan Series)",
    channelName: "Memphis Islamic Center · Dr. Yasir Qadhi",
    description: "Opening lecture on the Mother of the Book and its foundational role in daily prayer.",
  },

  // Surah 2: Al-Baqara & Ayat al-Kursi (2:255)
  {
    surahNumbers: [2],
    youtubeId: "aN5cJIyPph0",
    title: "Quran Tafsir #1: Surah Al-Baqarah — Dr. Yasir Qadhi & Sh. Sajjad Gul",
    channelName: "EPIC Masjid",
    description: "EPIC Masjid Quran Tafsir series covering the themes, structure, and lessons of Surah Al-Baqarah.",
  },
  {
    surahNumbers: [2],
    youtubeId: "1gdi1W_HSRk",
    title: "The Message of The Quran (Part 1): Surah Al-Baqarah — Dr. Yasir Qadhi",
    channelName: "Dr. Yasir Qadhi",
    description: "Comprehensive thematic overview and tafsir of Surah Al-Baqarah.",
  },
  {
    surahNumbers: [2],
    verseKey: "2:255",
    youtubeId: "N_A9PaRZwYk",
    title: "Surah Al-Baqarah: Explanation of Ayat al-Kursi — Dr. Yasir Qadhi",
    channelName: "Dr. Yasir Qadhi",
    description: "In-depth explanation of the Verse of the Throne (2:255) and its theological depth.",
  },
  {
    surahNumbers: [2],
    verseKey: "2:255",
    youtubeId: "6HLZBgRdBJ4",
    title: "The Deeper Meaning Behind Ayat al-Kursi's Order — Dr. Yasir Qadhi",
    channelName: "Dr. Yasir Qadhi",
    description: "Reflecting on the rhetorical sequence of Allah's names and attributes in Ayat al-Kursi.",
  },

  // Surah 3: Aal-i-Imraan (Juz 3)
  {
    surahNumbers: [3],
    youtubeId: "o5VMJZID3qs",
    title: "Qur'an 30 for 30 (Juz 3) — Yaqeen Institute",
    channelName: "Yaqeen Institute · Omar Suleiman Series",
    description: "Reflections on Juz 3 and the lessons of resilience and devotion in Surah Aal-i-Imran.",
  },

  // Surah 6: Al-An'am
  {
    surahNumbers: [6],
    youtubeId: "4_5oUAQEJS0",
    title: "Quran Tafsir #6: Surah Al-An'am — Dr. Yasir Qadhi & Sh. Sajjad Gul",
    channelName: "EPIC Masjid",
    description: "EPIC Masjid tafsir session exploring tawhid and prophetic arguments in Surah Al-An'am.",
  },

  // Surah 7 & 8: Al-A'raf & Al-Anfal
  {
    surahNumbers: [7, 8],
    youtubeId: "as8aedln-pY",
    title: "Quran 30 for 30 (Juz 9): Surah Al-A'raf & Al-Anfal — Dr. Omar Suleiman",
    channelName: "Dr. Omar Suleiman · Quran 30 for 30",
    description: "Juz 9 tafsir and reflections on prophetic stories in Al-A'raf and victory in Al-Anfal.",
  },

  // Surah 9: At-Tawba
  {
    surahNumbers: [9],
    youtubeId: "6HZNFIS7LHY",
    title: "Quran Tafsir #9: Surah At-Tawbah — Dr. Yasir Qadhi & Sh. Sajjad Gul",
    channelName: "EPIC Masjid",
    description: "EPIC Masjid tafsir of Surah At-Tawbah, its historical context, and lessons of sincerity.",
  },
  {
    surahNumbers: [8, 9],
    youtubeId: "2d8ynPr4eok",
    title: "Quran 30 for 30 (Juz 10): Surah Al-Anfal & At-Tawbah — Dr. Omar Suleiman",
    channelName: "Dr. Omar Suleiman · Quran 30 for 30",
    description: "Juz 10 reflections covering sincerity, repentance, and community accountability.",
  },

  // Surah 12: Yusuf & Surah 14: Ibrahim
  {
    surahNumbers: [12],
    youtubeId: "rAhkxDVEaMo",
    title: "Quran Tafsir #11: Surah Yusuf — Dr. Yasir Qadhi & Sh. Sajjad Gul",
    channelName: "EPIC Masjid",
    description: "EPIC Masjid tafsir of Surah Yusuf — patience, divine plan, and family reconciliation.",
  },
  {
    surahNumbers: [12, 13, 14],
    youtubeId: "OofWrqpWRp8",
    title: "Quran 30 for 30 (Juz 13): Surah Yusuf & Ibrahim — Dr. Omar Suleiman",
    channelName: "Dr. Omar Suleiman · Quran 30 for 30",
    description: "Juz 13 reflections on trust in Allah through hardship in Surahs Yusuf and Ibrahim.",
  },

  // Surah 18: Al-Kahf
  {
    surahNumbers: [18],
    youtubeId: "t77UQ6J-F6I",
    title: "Tafsir Surah Al-Kahf: The Man with Two Gardens — Dr. Yasir Qadhi",
    channelName: "Dr. Yasir Qadhi",
    description: "Detailed tafsir of the parable of the two gardens and gratitude in Surah Al-Kahf.",
  },

  // Surah 21 & 22: Al-Anbiya & Al-Hajj
  {
    surahNumbers: [21, 22],
    youtubeId: "qaRY6s3CVZk",
    title: "Quran Tafsir #16: Surah Al-Anbiya & Al-Hajj — Dr. Yasir Qadhi & Sh. Sajjad Gul",
    channelName: "EPIC Masjid",
    description: "EPIC Masjid tafsir covering the prophets' supplications and the rites of Hajj.",
  },

  // Surah 50: Qaf
  {
    surahNumbers: [50],
    youtubeId: "4ndBu_2wyDU",
    title: "Heartwork: Reflecting on Reality — Lessons from Surah Qaf",
    channelName: "Ustadh AbdelRahman Murphy · Roots / Qalam",
    description: "Tafsir and heart-centered reflections on Surah Qaf by Ustadh AbdelRahman Murphy.",
  },

  // Surahs 67–77: Juz 29 (Al-Mulk to Al-Mursalat)
  {
    surahNumbers: [67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77],
    youtubeId: "vqLej5MspKs",
    title: "Quran Tafsir #28: Surah Al-Mulk to Al-Mursalat (Juz 29) — Dr. Yasir Qadhi",
    channelName: "EPIC Masjid",
    description: "EPIC Masjid tafsir session covering Juz 29 from Surah Al-Mulk through Al-Mursalat.",
  },
  {
    surahNumbers: [67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77],
    youtubeId: "2OlDGRw8KfA",
    title: "The Message of The Quran (Part 28): Surahs Mulk–Mursalat — Dr. Yasir Qadhi",
    channelName: "Dr. Yasir Qadhi",
    description: "Thematic tafsir of Juz 29 — sovereignty, accountability, and the Hereafter.",
  },
  {
    surahNumbers: [67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77],
    youtubeId: "PS9oZEw8dgY",
    title: "Quran 30 for 30 (Juz 29): Surah Al-Mulk to Al-Mursalat — Dr. Omar Suleiman",
    channelName: "Dr. Omar Suleiman · Quran 30 for 30",
    description: "Reflections on Juz 29 and the spiritual themes of Surah Al-Mulk through Al-Mursalat.",
  },
];

export function getCuratedScholarVideos(surahNumber: number, verseKey: string) {
  return CURATED_SCHOLAR_TAFSIR_VIDEOS.filter(
    (v) => v.verseKey === verseKey || v.surahNumbers.includes(surahNumber),
  ).map((v, idx) => ({
    id: -(1000 + idx),
    verseKey: v.verseKey ?? null,
    surahNumber,
    youtubeId: v.youtubeId,
    title: v.title,
    channelName: v.channelName,
    thumbnailUrl: `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`,
    description: v.description,
    source: "curated" as const,
    isExactVerseMatch: v.verseKey === verseKey,
  }));
}
