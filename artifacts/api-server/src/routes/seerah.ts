import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { fetchAlQuranVerse, getCached, setCached } from "../lib/quranCatalog";

const router: IRouter = Router();

const QAF_BASE_URL = "https://api.qaf.ai/v1";
// Verified Qaf catalog book ID for Ar-Raheeq Al-Makhtum (The Sealed Nectar) by Shaykh Safi al-Rahman al-Mubarakpuri
const SEALED_NECTAR_BOOK_ID = "cbd1b952-7dae-58b5-b982-a7e0d21f153a";
const SEERAH_CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours

export type SeerahEra =
  | "Before Prophethood"
  | "Makkan Period"
  | "Hijrah & Madinah"
  | "Triumph & Completion";

export interface SeerahLecture {
  id: string;
  videoId?: string;
  url: string;
  title: string;
  scholar: "Ustadh AbdelRahman Murphy" | "Shaykh Abdal Hakim Murad";
  series: string;
  institution: string;
  kind: "video" | "playlist" | "series";
  chapterIds: string[];
}

export interface SeerahChapter {
  id: string;
  order: number;
  era: SeerahEra;
  title: string;
  arabicTitle: string;
  yearLabel: string;
  sealedNectarSection: string;
  qafSearchQuery: string;
  relatedVerses: Array<{ verseKey: string; label: string }>;
}

const SEERAH_CHAPTERS: SeerahChapter[] = [
  {
    id: "lineage-and-birth",
    order: 1,
    era: "Before Prophethood",
    title: "Lineage & Birth in the Year of the Elephant",
    arabicTitle: "النَّسَبُ وَالْمَوْلِدُ فِي عَامِ الْفِيلِ",
    yearLabel: "570–571 CE",
    sealedNectarSection: "Lineage and Family of Muhammad · Birth and Forty Years Prior to Prophethood",
    qafSearchQuery: "ولد سيد المرسلين بشعب بني هاشم بمكة عام الفيل ربيع الأول",
    relatedVerses: [
      { verseKey: "105:1", label: "Surah Al-Fil — Year of the Elephant" },
      { verseKey: "106:1", label: "Surah Quraysh" },
    ],
  },
  {
    id: "childhood-and-youth",
    order: 2,
    era: "Before Prophethood",
    title: "Orphanhood, Al-Amin & Marriage to Khadijah",
    arabicTitle: "النَّشْأَةُ وَالصَّادِقُ الْأَمِينُ وَزَوَاجُهُ بِخَدِيجَةَ",
    yearLabel: "571–605 CE",
    sealedNectarSection: "In the Care of Halimah, Abdul-Muttalib & Abu Talib · Marriage to Khadijah · Rebuilding the Ka'bah",
    qafSearchQuery: "حليمة السعدية زواج خديجة بناء الكعبة ووضع الحجر الأسود",
    relatedVerses: [
      { verseKey: "93:6", label: "Surah Ad-Duha — Did He not find you an orphan" },
      { verseKey: "93:7", label: "Surah Ad-Duha — Guidance & Provision" },
    ],
  },
  {
    id: "first-revelation",
    order: 3,
    era: "Makkan Period",
    title: "First Revelation at Cave Hira",
    arabicTitle: "بَدْءُ الْوَحْيِ فِي غَارِ حِرَاءٍ",
    yearLabel: "610 CE · Year 1 of Prophethood",
    sealedNectarSection: "In the Shade of the Message and Prophethood · In the Cave of Hira",
    qafSearchQuery: "غار حراء نزول الوحي اقرأ باسم ربك خديجة ورقة بن نوفل",
    relatedVerses: [
      { verseKey: "96:1", label: "Surah Al-Alaq — Read in the name of your Lord" },
      { verseKey: "96:5", label: "Surah Al-Alaq — Taught humanity what it knew not" },
    ],
  },
  {
    id: "early-call",
    order: 4,
    era: "Makkan Period",
    title: "The Secret Call & Open Proclamation on Mount Safa",
    arabicTitle: "الدَّعْوَةُ السِّرِّيَّةُ وَالْجَهْرُ بِالدَّعْوَةِ",
    yearLabel: "610–613 CE · Years 1–3",
    sealedNectarSection: "The First Stage: Strife in the Way of the Call · Open Preaching",
    qafSearchQuery: "الدعوة السرية دار الأرقم وأنذر عشيرتك الأقربين الصفا",
    relatedVerses: [
      { verseKey: "74:1", label: "Surah Al-Muddaththir — Arise and warn" },
      { verseKey: "26:214", label: "Surah Ash-Shu'ara — Warn your closest kindred" },
      { verseKey: "15:94", label: "Surah Al-Hijr — Proclaim openly what you are commanded" },
    ],
  },
  {
    id: "persecution-and-abyssinia",
    order: 5,
    era: "Makkan Period",
    title: "Persecution, the First Migration to Abyssinia & the Boycott",
    arabicTitle: "الِابْتِلَاءُ وَالْهِجْرَةُ إِلَى الْحَبَشَةِ وَالْحِصَارُ",
    yearLabel: "615–619 CE · Years 5–9",
    sealedNectarSection: "Persecution · The First Migration to Abyssinia · The General Social Boycott",
    qafSearchQuery: "الهجرة إلى الحبشة النجاشي جعفر بن أبي طالب شعب أبي طالب المقاطعة",
    relatedVerses: [
      { verseKey: "39:10", label: "Surah Az-Zumar — Spacious is the earth of Allah" },
      { verseKey: "29:2", label: "Surah Al-Ankabut — Trial of faith" },
    ],
  },
  {
    id: "year-of-sorrow-and-taif",
    order: 6,
    era: "Makkan Period",
    title: "The Year of Sorrow & the Journey to Ta'if",
    arabicTitle: "عَامُ الْحُزْنِ وَالرِّحْلَةُ إِلَى الطَّائِفِ",
    yearLabel: "619–620 CE · Year 10",
    sealedNectarSection: "The Year of Grief · The Messenger of Allah Goes to At-Ta'if",
    qafSearchQuery: "عام الحزن وفاة أبي طالب وخديجة الخروج إلى الطائف دعاء الطائف",
    relatedVerses: [
      { verseKey: "46:29", label: "Surah Al-Ahqaf — The Jinn listening to the Quran at Nakhlah" },
    ],
  },
  {
    id: "isra-miraj-and-aqabah",
    order: 7,
    era: "Makkan Period",
    title: "Al-Isra' wal-Mi'raj & the Pledges of Al-Aqabah",
    arabicTitle: "الْإِسْرَاءُ وَالْمِعْرَاجُ وَبَيْعَةُ الْعَقَبَةِ",
    yearLabel: "620–622 CE · Years 11–13",
    sealedNectarSection: "Al-Isra' and Al-Mi'raj · The First and Second Aqabah Pledges",
    qafSearchQuery: "الإسراء والمعراج المسجد الأقصى بيعة العقبة الأولى والثانية الأنصار",
    relatedVerses: [
      { verseKey: "17:1", label: "Surah Al-Isra — The Night Journey" },
      { verseKey: "53:13", label: "Surah An-Najm — The Lote Tree of the Utmost Boundary" },
    ],
  },
  {
    id: "the-hijrah",
    order: 8,
    era: "Hijrah & Madinah",
    title: "The Hijrah to Madinah & the Cave of Thawr",
    arabicTitle: "الْهِجْرَةُ النَّبَوِيَّةُ وَغَارُ ثَوْرٍ",
    yearLabel: "622 CE · 1 AH",
    sealedNectarSection: "The Prophet's Emigration · In the Cave of Thawr · Arrival at Quba and Madinah",
    qafSearchQuery: "الهجرة إلى المدينة غار ثور أبو بكر الصديق قباء ثاني اثنين",
    relatedVerses: [
      { verseKey: "9:40", label: "Surah At-Tawbah — Do not grieve; indeed Allah is with us" },
      { verseKey: "9:108", label: "Surah At-Tawbah — The Mosque founded on Taqwa (Quba)" },
    ],
  },
  {
    id: "masjid-and-brotherhood",
    order: 9,
    era: "Hijrah & Madinah",
    title: "Building Masjid an-Nabawi, Brotherhood & the Charter of Madinah",
    arabicTitle: "بِنَاءُ الْمَسْجِدِ النَّبَوِيِّ وَالْمُؤَاخَاةُ وَالصَّحِيفَةُ",
    yearLabel: "622–623 CE · 1–2 AH",
    sealedNectarSection: "Building the Prophet's Mosque · Brotherhood Between Muhajirun and Ansar · Charter of Madinah",
    qafSearchQuery: "بناء المسجد النبوي المؤاخاة بين المهاجرين والأنصار معاهدة المدينة",
    relatedVerses: [
      { verseKey: "59:9", label: "Surah Al-Hashr — Praise of the Ansar" },
      { verseKey: "2:144", label: "Surah Al-Baqarah — Turning of the Qiblah toward the Ka'bah" },
    ],
  },
  {
    id: "battle-of-badr",
    order: 10,
    era: "Hijrah & Madinah",
    title: "The Great Battle of Badr",
    arabicTitle: "غَزْوَةُ بَدْرٍ الْكُبْرَى",
    yearLabel: "624 CE · Ramadan 2 AH",
    sealedNectarSection: "The Great Battle of Badr — The First Decisive Battle in Islam",
    qafSearchQuery: "غزوة بدر الكبرى يوم الفرقان نزول الملائكة قليب بدر",
    relatedVerses: [
      { verseKey: "8:9", label: "Surah Al-Anfal — Supplication and angelic aid at Badr" },
      { verseKey: "3:123", label: "Surah Aal-Imran — Allah granted you victory at Badr" },
    ],
  },
  {
    id: "battle-of-uhud",
    order: 11,
    era: "Hijrah & Madinah",
    title: "The Battle of Uhud",
    arabicTitle: "غَزْوَةُ أُحُدٍ",
    yearLabel: "625 CE · Shawwal 3 AH",
    sealedNectarSection: "The Battle of Uhud · Lessons of Steadfastness and Obedience",
    qafSearchQuery: "غزوة أحد جبل الرماة حمزة بن عبد المطلب استشهاد الصحابة",
    relatedVerses: [
      { verseKey: "3:139", label: "Surah Aal-Imran — Do not weaken and do not grieve" },
      { verseKey: "3:144", label: "Surah Aal-Imran — Muhammad is not but a messenger" },
    ],
  },
  {
    id: "battle-of-khandaq",
    order: 12,
    era: "Hijrah & Madinah",
    title: "The Battle of the Trench (Al-Ahzab)",
    arabicTitle: "غَزْوَةُ الْأَحْزَابِ (الْخَنْدَقُ)",
    yearLabel: "627 CE · Shawwal 5 AH",
    sealedNectarSection: "The Invasion of Al-Ahzab (The Confederates)",
    qafSearchQuery: "غزوة الأحزاب الخندق سلمان الفارسي حفر الخندق الريح",
    relatedVerses: [
      { verseKey: "33:9", label: "Surah Al-Ahzab — Remember the favor of Allah upon you" },
      { verseKey: "33:21", label: "Surah Al-Ahzab — An excellent pattern in the Messenger of Allah" },
    ],
  },
  {
    id: "hudaybiyyah-and-conquest",
    order: 13,
    era: "Triumph & Completion",
    title: "Treaty of Hudaybiyyah & the Conquest of Makkah",
    arabicTitle: "صُلْحُ الْحُدَيْبِيَةِ وَفَتْحُ مَكَّةَ",
    yearLabel: "628–630 CE · 6–8 AH",
    sealedNectarSection: "Al-Hudaibiyah Treaty · Letters to Kings · The Conquest of Makkah",
    qafSearchQuery: "صلح الحديبية بيعة الرضوان فتح مكة اذهبوا فأنتم الطلقاء",
    relatedVerses: [
      { verseKey: "48:1", label: "Surah Al-Fath — Indeed We have given you a clear victory" },
      { verseKey: "110:1", label: "Surah An-Nasr — When the victory of Allah has come" },
    ],
  },
  {
    id: "farewell-pilgrimage",
    order: 14,
    era: "Triumph & Completion",
    title: "The Farewell Pilgrimage & Passing to the Highest Companion",
    arabicTitle: "حَجَّةُ الْوَدَاعِ وَالِالْتِحَاقُ بِالرَّفِيقِ الْأَعْلَى",
    yearLabel: "632 CE · 10–11 AH",
    sealedNectarSection: "The Farewell Pilgrimage · The Journey to Allah (The Final Days)",
    qafSearchQuery: "حجة الوداع خطبة عرفة اليوم أكملت لكم دينكم الرفيق الأعلى وفاة النبي",
    relatedVerses: [
      { verseKey: "5:3", label: "Surah Al-Ma'idah — This day I have perfected for you your religion" },
      { verseKey: "9:128", label: "Surah At-Tawbah — Merciful and compassionate to the believers" },
    ],
  },
];

// 100% live oEmbed-verified YouTube videos & official playlists
const SEERAH_LECTURES: SeerahLecture[] = [
  // Ustadh AbdelRahman Murphy — Heartwork: The Messenger (RootsDFW / Roots Community Space)
  {
    id: "murphy-messenger-playlist",
    url: "https://www.youtube.com/playlist?list=PLx99Rp2cFznxV3R6UWNtASeG52uqm7tDi",
    title: "Heartwork: The Messenger — Complete Series Playlist (RootsDFW)",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Heartwork: The Messenger (RootsDFW)",
    institution: "Roots Community Space (RootsDFW)",
    kind: "playlist",
    chapterIds: ["lineage-and-birth", "first-revelation", "the-hijrah", "farewell-pilgrimage"],
  },
  {
    id: "murphy-messenger-01",
    videoId: "jU41EgG73g4",
    url: "https://www.youtube.com/watch?v=jU41EgG73g4",
    title: "Heartwork: The Messenger | Class 1",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Heartwork: The Messenger (RootsDFW)",
    institution: "Roots Community Space (RootsDFW)",
    kind: "video",
    chapterIds: ["lineage-and-birth", "childhood-and-youth"],
  },
  {
    id: "murphy-messenger-04",
    videoId: "vO9CSmpbtS8",
    url: "https://www.youtube.com/watch?v=vO9CSmpbtS8",
    title: "Heartwork: The Messenger | Class 4",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Heartwork: The Messenger (RootsDFW)",
    institution: "Roots Community Space (RootsDFW)",
    kind: "video",
    chapterIds: ["childhood-and-youth", "first-revelation"],
  },
  {
    id: "murphy-messenger-05",
    videoId: "EXbw3X9ZiOo",
    url: "https://www.youtube.com/watch?v=EXbw3X9ZiOo",
    title: "Heartwork: The Messenger | Class 5",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Heartwork: The Messenger (RootsDFW)",
    institution: "Roots Community Space (RootsDFW)",
    kind: "video",
    chapterIds: ["first-revelation", "early-call"],
  },
  {
    id: "murphy-messenger-07",
    videoId: "itOB83wd9rE",
    url: "https://www.youtube.com/watch?v=itOB83wd9rE",
    title: "Heartwork: The Messenger | Class 7",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Heartwork: The Messenger (RootsDFW)",
    institution: "Roots Community Space (RootsDFW)",
    kind: "video",
    chapterIds: ["early-call", "persecution-and-abyssinia"],
  },
  {
    id: "murphy-messenger-10",
    videoId: "LZA4Je7WfbA",
    url: "https://www.youtube.com/watch?v=LZA4Je7WfbA",
    title: "Heartwork: The Messenger | Class 10",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Heartwork: The Messenger (RootsDFW)",
    institution: "Roots Community Space (RootsDFW)",
    kind: "video",
    chapterIds: ["persecution-and-abyssinia", "year-of-sorrow-and-taif"],
  },
  {
    id: "murphy-messenger-13",
    videoId: "osnLUBqJiZY",
    url: "https://www.youtube.com/watch?v=osnLUBqJiZY",
    title: "Heartwork: The Messenger | Class 13",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Heartwork: The Messenger (RootsDFW)",
    institution: "Roots Community Space (RootsDFW)",
    kind: "video",
    chapterIds: ["isra-miraj-and-aqabah", "the-hijrah"],
  },
  {
    id: "murphy-messenger-15",
    videoId: "9XC2CYWPPv4",
    url: "https://www.youtube.com/watch?v=9XC2CYWPPv4",
    title: "Heartwork: The Messenger | Class 15",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Heartwork: The Messenger (RootsDFW)",
    institution: "Roots Community Space (RootsDFW)",
    kind: "video",
    chapterIds: ["the-hijrah", "masjid-and-brotherhood"],
  },
  {
    id: "murphy-messenger-19",
    videoId: "9IaPZHhNlcw",
    url: "https://www.youtube.com/watch?v=9IaPZHhNlcw",
    title: "Heartwork: The Messenger | Class 19",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Heartwork: The Messenger (RootsDFW)",
    institution: "Roots Community Space (RootsDFW)",
    kind: "video",
    chapterIds: ["battle-of-badr", "battle-of-uhud"],
  },
  {
    id: "murphy-messenger-21",
    videoId: "aYgest2O_VU",
    url: "https://www.youtube.com/watch?v=aYgest2O_VU",
    title: "Heartwork: The Messenger | Class 21",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Heartwork: The Messenger (RootsDFW)",
    institution: "Roots Community Space (RootsDFW)",
    kind: "video",
    chapterIds: ["battle-of-uhud", "battle-of-khandaq"],
  },
  {
    id: "murphy-messenger-24",
    videoId: "NThJu7QY6qU",
    url: "https://www.youtube.com/watch?v=NThJu7QY6qU",
    title: "Heartwork: The Messenger | Class 24",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Heartwork: The Messenger (RootsDFW)",
    institution: "Roots Community Space (RootsDFW)",
    kind: "video",
    chapterIds: ["battle-of-khandaq", "hudaybiyyah-and-conquest"],
  },
  {
    id: "murphy-messenger-25",
    videoId: "hBVj40--m40",
    url: "https://www.youtube.com/watch?v=hBVj40--m40",
    title: "Heartwork: The Messenger | Class 25",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Heartwork: The Messenger (RootsDFW)",
    institution: "Roots Community Space (RootsDFW)",
    kind: "video",
    chapterIds: ["hudaybiyyah-and-conquest"],
  },
  {
    id: "murphy-messenger-26",
    videoId: "zajGHViK5Fw",
    url: "https://www.youtube.com/watch?v=zajGHViK5Fw",
    title: "Heartwork: The Messenger | Class 26",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Heartwork: The Messenger (RootsDFW)",
    institution: "Roots Community Space (RootsDFW)",
    kind: "video",
    chapterIds: ["hudaybiyyah-and-conquest", "farewell-pilgrimage"],
  },
  {
    id: "murphy-messenger-27",
    videoId: "8_t92S8f0cI",
    url: "https://www.youtube.com/watch?v=8_t92S8f0cI",
    title: "Heartwork: The Messenger | Class 27",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Heartwork: The Messenger (RootsDFW)",
    institution: "Roots Community Space (RootsDFW)",
    kind: "video",
    chapterIds: ["farewell-pilgrimage"],
  },
  {
    id: "murphy-messenger-28",
    videoId: "m-yTasBhGLE",
    url: "https://www.youtube.com/watch?v=m-yTasBhGLE",
    title: "Heartwork: The Messenger | Class 28",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Heartwork: The Messenger (RootsDFW)",
    institution: "Roots Community Space (RootsDFW)",
    kind: "video",
    chapterIds: ["farewell-pilgrimage"],
  },
  {
    id: "murphy-early-hours",
    videoId: "2nectAlK23o",
    url: "https://www.youtube.com/watch?v=2nectAlK23o",
    title: "In The Early Hours | Class 1 — Prophetic Devotion & Dawn Reflections",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Roots Community Prophetic Reflections",
    institution: "Roots Community Space (RootsDFW)",
    kind: "video",
    chapterIds: ["first-revelation", "isra-miraj-and-aqabah"],
  },
  {
    id: "murphy-believers-journey",
    videoId: "TBRpCgGBrwc",
    url: "https://www.youtube.com/watch?v=TBRpCgGBrwc",
    title: "The Heart of a Believer's Journey — Walking in the Prophetic Path",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Miftaah Circle & Seerah Talks",
    institution: "Miftaah Institute",
    kind: "video",
    chapterIds: ["year-of-sorrow-and-taif", "masjid-and-brotherhood"],
  },
  {
    id: "murphy-qalam-seerah",
    url: "https://www.qalaminstitute.org/seerah",
    title: "Qalam Institute Seerah Curriculum & Podcast Archive",
    scholar: "Ustadh AbdelRahman Murphy",
    series: "Qalam Seerah Series",
    institution: "Qalam Institute",
    kind: "series",
    chapterIds: ["lineage-and-birth", "battle-of-badr", "hudaybiyyah-and-conquest"],
  },

  // Shaykh Abdal Hakim Murad — Cambridge Central Mosque Sira Series & Prophetic Lectures
  {
    id: "murad-sira-surprises",
    videoId: "5aKuzEAczUI",
    url: "https://www.youtube.com/watch?v=5aKuzEAczUI",
    title: "Sira of Surprises — Sira Series",
    scholar: "Shaykh Abdal Hakim Murad",
    series: "Cambridge Central Mosque: Sira Series",
    institution: "Cambridge Central Mosque",
    kind: "video",
    chapterIds: ["lineage-and-birth", "first-revelation", "the-hijrah", "battle-of-badr", "hudaybiyyah-and-conquest"],
  },
  {
    id: "murad-ethics-prophet",
    videoId: "mN5j8yn0GNo",
    url: "https://www.youtube.com/watch?v=mN5j8yn0GNo",
    title: "The Ethics of Prophet Muhammad (peace and blessings be upon him)",
    scholar: "Shaykh Abdal Hakim Murad",
    series: "Prophetic Character & Seerah",
    institution: "Cambridge Muslim College",
    kind: "video",
    chapterIds: ["childhood-and-youth", "early-call", "masjid-and-brotherhood", "farewell-pilgrimage"],
  },
  {
    id: "murad-paradigms-playlist",
    url: "https://www.youtube.com/playlist?list=PL5pbB3tC5zucaIlc9Fl1xkQNfEFQPp6NS",
    title: "Paradigms of Leadership — Prophetic Companions & Heirs (Full Playlist)",
    scholar: "Shaykh Abdal Hakim Murad",
    series: "Paradigms of Leadership",
    institution: "Cambridge Central Mosque",
    kind: "playlist",
    chapterIds: ["masjid-and-brotherhood", "battle-of-uhud", "battle-of-khandaq", "farewell-pilgrimage"],
  },
  {
    id: "murad-uthman",
    videoId: "OL9N2NoSHKU",
    url: "https://www.youtube.com/watch?v=OL9N2NoSHKU",
    title: "Sayyidina Uthman ibn Affan — Paradigms of Leadership",
    scholar: "Shaykh Abdal Hakim Murad",
    series: "Paradigms of Leadership",
    institution: "Cambridge Central Mosque",
    kind: "video",
    chapterIds: ["persecution-and-abyssinia", "hudaybiyyah-and-conquest"],
  },
  {
    id: "murad-ali",
    videoId: "CbDLuyJcGZU",
    url: "https://www.youtube.com/watch?v=CbDLuyJcGZU",
    title: "Sayyidina Ali — The Mortal Choice & Prophetic Legacy",
    scholar: "Shaykh Abdal Hakim Murad",
    series: "Prophetic Companions & Early History",
    institution: "Cambridge Muslim College",
    kind: "video",
    chapterIds: ["the-hijrah", "battle-of-badr", "battle-of-khandaq"],
  },
  {
    id: "murad-prophecy",
    videoId: "PGRZ6ZdKKu0",
    url: "https://www.youtube.com/watch?v=PGRZ6ZdKKu0",
    title: "The Poor, the Palestinians & Prophecy",
    scholar: "Shaykh Abdal Hakim Murad",
    series: "Cambridge Central Mosque Sermons",
    institution: "Cambridge Central Mosque",
    kind: "video",
    chapterIds: ["year-of-sorrow-and-taif", "isra-miraj-and-aqabah"],
  },
  {
    id: "murad-path-to-allah",
    videoId: "XZNI-1mEUtY",
    url: "https://www.youtube.com/watch?v=XZNI-1mEUtY",
    title: "The Path to Allah — Laylat al-Qadr & Revelation",
    scholar: "Shaykh Abdal Hakim Murad",
    series: "Cambridge Central Mosque Sermons",
    institution: "Cambridge Central Mosque",
    kind: "video",
    chapterIds: ["first-revelation", "isra-miraj-and-aqabah"],
  },
  {
    id: "murad-cmc-sira-course",
    url: "https://cambridgemuslimcollege.teachable.com/p/sira",
    title: "Sira: A Journey of Transformation — Cambridge Muslim College",
    scholar: "Shaykh Abdal Hakim Murad",
    series: "Cambridge Muslim College Sira",
    institution: "Cambridge Muslim College",
    kind: "series",
    chapterIds: ["lineage-and-birth", "first-revelation", "the-hijrah", "farewell-pilgrimage"],
  },
];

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

async function translateSealedNectarPassage(
  passageId: string,
  arabicText: string,
): Promise<string | null> {
  const cacheKey = `qaf:translate:${passageId}:${arabicText.length}`;
  const cached = getCached<string>(cacheKey);
  if (cached) return cached;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-6.1-sol",
      max_completion_tokens: 4096,
      messages: [
        {
          role: "system",
          content:
            "You are a specialist translator of classical and modern Arabic Seerah (Prophetic biography). Translate the provided verbatim passage from Ar-Raheeq Al-Makhtum (The Sealed Nectar) by Shaykh Safiur-Rahman al-Mubarakpuri into clear, faithful, eloquent English. Preserve Qur'anic quotations in quotation marks, keep narrator attributions and honorifics (e.g., peace and blessings be upon him, may Allah be pleased with him/her), and maintain paragraph breaks. Output only the faithful English translation without preamble or commentary.",
        },
        {
          role: "user",
          content: `Work: Ar-Raheeq Al-Makhtum (The Sealed Nectar) | Author: Safiur-Rahman al-Mubarakpuri\n\n${arabicText}`,
        },
      ],
    });
    const english = completion.choices[0]?.message?.content?.trim() || null;
    if (english) {
      setCached(cacheKey, english, SEERAH_CACHE_TTL_MS * 4);
    }
    return english;
  } catch {
    return null;
  }
}

router.get("/seerah/chapters", (_req, res) => {
  const eras: SeerahEra[] = [
    "Before Prophethood",
    "Makkan Period",
    "Hijrah & Madinah",
    "Triumph & Completion",
  ];

  res.json({
    sourceBook: {
      title: "Ar-Raheeq Al-Makhtum (The Sealed Nectar)",
      arabicTitle: "الرحيق المختوم",
      author: "Shaykh Safiur-Rahman al-Mubarakpuri",
      qafBookId: SEALED_NECTAR_BOOK_ID,
      provider: "Qaf (qaf.ai) & Quran AI (quran.ai)",
    },
    eras,
    chapters: SEERAH_CHAPTERS.map((ch) => ({
      ...ch,
      lectureCount: SEERAH_LECTURES.filter((l) => l.chapterIds.includes(ch.id)).length,
    })),
  });
});

router.get("/seerah/lectures", (req, res) => {
  const scholarFilter = String(req.query["scholar"] ?? "").trim().toLowerCase();
  const chapterFilter = String(req.query["chapterId"] ?? "").trim();

  let items = SEERAH_LECTURES;
  if (scholarFilter === "murphy") {
    items = items.filter((l) => l.scholar === "Ustadh AbdelRahman Murphy");
  } else if (scholarFilter === "murad") {
    items = items.filter((l) => l.scholar === "Shaykh Abdal Hakim Murad");
  }
  if (chapterFilter) {
    items = items.filter((l) => l.chapterIds.includes(chapterFilter));
  }

  res.json({
    total: items.length,
    scholars: [
      {
        id: "murphy",
        name: "Ustadh AbdelRahman Murphy",
        subtitle: "Heartwork: The Messenger (RootsDFW) & Seerah Series",
      },
      {
        id: "murad",
        name: "Shaykh Abdal Hakim Murad",
        subtitle: "Cambridge Central Mosque Sira Series & Prophetic Lectures",
      },
    ],
    items,
  });
});

router.get("/seerah/chapter/:id/text", async (req, res) => {
  const chapterId = String(req.params["id"] ?? "");
  const chapter = SEERAH_CHAPTERS.find((c) => c.id === chapterId);
  if (!chapter) {
    res.status(404).json({ error: "Seerah chapter not found" });
    return;
  }

  const cacheKey = `seerah:chapter:${chapter.id}`;
  const cached = getCached<unknown>(cacheKey);
  if (cached) {
    res.json(cached);
    return;
  }

  const apiKey = process.env["QAF_API_KEY"];

  try {
    // 1. Pull verbatim scholar-reviewed passages strictly from The Sealed Nectar on Qaf
    const qafPromise = apiKey
      ? fetch(`${QAF_BASE_URL}/search`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            query: chapter.qafSearchQuery,
            filters: {
              bookIds: [SEALED_NECTAR_BOOK_ID],
            },
            limit: 4,
            locale: "en",
          }),
        })
          .then(async (r) => {
            if (!r.ok) return [];
            const json = (await r.json()) as { results?: QafApiPassage[] };
            const rawItems = (json.results ?? []).slice(0, 3);
            return Promise.all(
              rawItems.map(async (item) => {
                const text = item.text.trim();
                const englishText = await translateSealedNectarPassage(item.id, text);
                return {
                  id: item.id,
                  title: item.title,
                  url: item.url,
                  turathUrl: item.turathUrl,
                  text,
                  englishText,
                  bookTitle: item.book.title,
                  bookTitleArabic: item.book.titleArabic,
                  authorName: item.author.name,
                  authorNameArabic: item.author.nameArabic,
                  citation: formatCitation(item.pages),
                };
              }),
            );
          })
          .catch(() => [])
      : Promise.resolve([]);

    // 2. Pull verified Quranic revelation verses linked to this chapter
    const versesPromise = Promise.all(
      chapter.relatedVerses.map(async (rv) => {
        try {
          const { arabic, translation } = await fetchAlQuranVerse(rv.verseKey, "en.sahih");
          return {
            verseKey: rv.verseKey,
            label: rv.label,
            surahName: arabic.surah?.englishName ?? "",
            arabicText: arabic.text,
            englishText: translation.text,
            edition: "Sahih International",
          };
        } catch {
          return {
            verseKey: rv.verseKey,
            label: rv.label,
            surahName: "",
            arabicText: "",
            englishText: "",
            edition: "Sahih International",
          };
        }
      }),
    );

    const [passages, verses] = await Promise.all([qafPromise, versesPromise]);
    const lectures = SEERAH_LECTURES.filter((l) => l.chapterIds.includes(chapter.id));

    const payload = {
      chapter,
      qafEnabled: Boolean(apiKey),
      sourceAttribution: {
        book: "Ar-Raheeq Al-Makhtum (The Sealed Nectar)",
        author: "Shaykh Safiur-Rahman al-Mubarakpuri",
        qafBookId: SEALED_NECTAR_BOOK_ID,
      },
      passages,
      verses: verses.filter((v) => v.arabicText || v.englishText),
      lectures,
    };

    if (passages.length > 0) {
      setCached(cacheKey, payload, SEERAH_CACHE_TTL_MS);
    }

    res.json(payload);
  } catch (err) {
    req.log.error({ err, chapterId }, "Failed to load Seerah chapter text from Qaf");
    res.status(502).json({ error: "Could not load Seerah chapter text from Qaf. Please try again." });
  }
});

export default router;
