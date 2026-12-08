import type { ReactNode } from "react";

/**
 * Lightweight, non-destructive Tajweed colorizer for Uthmani Arabic Qur'anic script.
 * Preserves every single Unicode code point verbatim while wrapping key Tajweed patterns
 * (Madd, Ghunnah, Qalqalah, Ikhfa/Idgham) in accessible color spans.
 */
const HARAKAT = "\u064B-\u065F\u0670\u06D6-\u06ED";
const TAJWEED_REGEX = new RegExp(
  [
    // Madd (alif madda / maddah sign)
    `([\u0622\u0653]|[\u0627\u0648\u064A\u0670]\u0653)`,
    // Ghunnah (nun or mim with shaddah + optional harakat)
    `([\u0646\u0645]\u0651[${HARAKAT}]*)`,
    // Qalqalah (ق ط ب ج د with sukun ْ or ۡ)
    `([\u0642\u0637\u0628\u062C\u062F][\u0652\u06E1])`,
    // Idgham (nun sakinah or tanwin followed by ي ر م ل و ن)
    `([\u0646][\u0652\u06E1]?\s+[\u064A\u0631\u0645\u0644\u0648\u0646])`,
    // Ikhfa (nun sakinah followed by typical ikhfa letters)
    `([\u0646][\u0652\u06E1]\s*[\u062A\u062B\u062C\u062F\u0630\u0632\u0633\u0634\u0635\u0636\u0637\u0638\u0641\u0642\u0643])`,
  ].join("|"),
  "g",
);

export function renderTajweedText(arabic: string, enabled: boolean): ReactNode {
  if (!enabled) return arabic;

  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;

  for (const match of arabic.matchAll(TAJWEED_REGEX)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      nodes.push(arabic.slice(lastIndex, idx));
    }
    const full = match[0];
    let cls = "tajweed-madd";
    if (match[1]) cls = "tajweed-madd";
    else if (match[2]) cls = "tajweed-ghunnah";
    else if (match[3]) cls = "tajweed-qalqalah";
    else if (match[4]) cls = "tajweed-idgham";
    else if (match[5]) cls = "tajweed-ikhfa";

    nodes.push(
      <span key={key++} className={cls}>
        {full}
      </span>,
    );
    lastIndex = idx + full.length;
  }

  if (lastIndex < arabic.length) {
    nodes.push(arabic.slice(lastIndex));
  }

  return nodes;
}

export const TAJWEED_LEGEND = [
  { label: "Madd (Elongation)", className: "tajweed-madd" },
  { label: "Ghunnah (Nasalization)", className: "tajweed-ghunnah" },
  { label: "Qalqalah (Echo)", className: "tajweed-qalqalah" },
  { label: "Idgham (Merging)", className: "tajweed-idgham" },
  { label: "Ikhfa (Concealing)", className: "tajweed-ikhfa" },
] as const;

// Exact Madani Mushaf (604-page standard) starting page for each Juz 1..30
export const JUZ_START_PAGES: Array<{ juz: number; page: number; label: string }> = [
  { juz: 1, page: 1, label: "Al-Fatiha 1:1" },
  { juz: 2, page: 22, label: "Al-Baqara 2:142" },
  { juz: 3, page: 42, label: "Al-Baqara 2:253" },
  { juz: 4, page: 62, label: "Aal-i-Imraan 3:93" },
  { juz: 5, page: 82, label: "An-Nisaa 4:24" },
  { juz: 6, page: 102, label: "An-Nisaa 4:148" },
  { juz: 7, page: 121, label: "Al-Maaida 5:82" },
  { juz: 8, page: 142, label: "Al-An'aam 6:111" },
  { juz: 9, page: 162, label: "Al-A'raaf 7:88" },
  { juz: 10, page: 182, label: "Al-Anfaal 8:41" },
  { juz: 11, page: 201, label: "At-Tawba 9:93" },
  { juz: 12, page: 222, label: "Hud 11:6" },
  { juz: 13, page: 242, label: "Yusuf 12:53" },
  { juz: 14, page: 262, label: "Al-Hijr 15:1" },
  { juz: 15, page: 282, label: "Al-Israa 17:1" },
  { juz: 16, page: 302, label: "Al-Kahf 18:75" },
  { juz: 17, page: 322, label: "Al-Anbiyaa 21:1" },
  { juz: 18, page: 342, label: "Al-Muminoon 23:1" },
  { juz: 19, page: 362, label: "Al-Furqaan 25:21" },
  { juz: 20, page: 382, label: "An-Naml 27:56" },
  { juz: 21, page: 402, label: "Al-Ankaboot 29:46" },
  { juz: 22, page: 422, label: "Al-Ahzaab 33:31" },
  { juz: 23, page: 442, label: "Yaseen 36:28" },
  { juz: 24, page: 462, label: "Az-Zumar 39:32" },
  { juz: 25, page: 482, label: "Fussilat 41:47" },
  { juz: 26, page: 502, label: "Al-Ahqaf 46:1" },
  { juz: 27, page: 522, label: "Adh-Dhaariyat 51:31" },
  { juz: 28, page: 542, label: "Al-Mujaadila 58:1" },
  { juz: 29, page: 562, label: "Al-Mulk 67:1" },
  { juz: 30, page: 582, label: "An-Naba 78:1" },
];
