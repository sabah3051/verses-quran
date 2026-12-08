import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ChevronDown,
  Loader2,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from "lucide-react";

export type RecitationMode = "ayah" | "surah";

export type ReciterId = "abdul-basit-mujawwad" | "minshawi-mujawwad" | "minshawi-murattal";

export interface ReciterOption {
  id: ReciterId;
  name: string;
  shortName: string;
  style: "Mujawwad" | "Murattal";
}

export const RECITERS: ReciterOption[] = [
  {
    id: "abdul-basit-mujawwad",
    name: "Abdul Basit Abdul Samad (Mujawwad)",
    shortName: "Abdul Basit · Mujawwad",
    style: "Mujawwad",
  },
  {
    id: "minshawi-mujawwad",
    name: "Muhammad Siddiq al-Minshawi (Mujawwad)",
    shortName: "Al-Minshawi · Mujawwad",
    style: "Mujawwad",
  },
  {
    id: "minshawi-murattal",
    name: "Muhammad Siddiq al-Minshawi (Murattal)",
    shortName: "Al-Minshawi · Murattal",
    style: "Murattal",
  },
];

const RECITER_STORAGE_KEY = "verses_reciter_v1";

export function getReciter(id: ReciterId): ReciterOption {
  return RECITERS.find((r) => r.id === id) ?? RECITERS[0];
}

export interface AyahQueueItem {
  verseKey: string;
  surahNumber: number;
  ayahNumber: number;
  surahName: string;
}

export interface RecitationTrack {
  mode: RecitationMode;
  reciterId: ReciterId;
  surahNumber: number;
  surahName: string;
  ayahNumber?: number;
  verseKey?: string;
}

function pad3(n: number) {
  return String(n).padStart(3, "0");
}

export function getAyahAudioUrls(
  reciterId: ReciterId,
  surahNumber: number,
  ayahNumber: number,
): string[] {
  const code = `${pad3(surahNumber)}${pad3(ayahNumber)}`;
  switch (reciterId) {
    case "minshawi-mujawwad":
      return [
        `https://verses.quran.foundation/Minshawi/Mujawwad/mp3/${code}.mp3`,
        `https://everyayah.com/data/Minshawy_Mujawwad_192kbps/${code}.mp3`,
        `https://verses.quran.foundation/Minshawi/Murattal/mp3/${code}.mp3`,
      ];
    case "minshawi-murattal":
      return [
        `https://verses.quran.foundation/Minshawi/Murattal/mp3/${code}.mp3`,
        `https://everyayah.com/data/Minshawy_Murattal_128kbps/${code}.mp3`,
      ];
    case "abdul-basit-mujawwad":
    default:
      return [
        `https://verses.quran.foundation/AbdulBaset/Mujawwad/mp3/${code}.mp3`,
        `https://everyayah.com/data/Abdul_Basit_Mujawwad_128kbps/${code}.mp3`,
      ];
  }
}

export function getSurahAudioUrls(reciterId: ReciterId, surahNumber: number): string[] {
  const s3 = pad3(surahNumber);
  switch (reciterId) {
    case "minshawi-mujawwad":
      return [
        `https://download.quranicaudio.com/quran/minshawi_mujawwad/${s3}.mp3`,
        `https://download.quranicaudio.com/qdc/siddiq_al-minshawi/mujawwad/${s3}.mp3`,
      ];
    case "minshawi-murattal":
      return [
        `https://download.quranicaudio.com/qdc/siddiq_minshawi/murattal/${surahNumber}.mp3`,
        `https://download.quranicaudio.com/quran/muhammad_siddeeq_al-minshaawee/${s3}.mp3`,
      ];
    case "abdul-basit-mujawwad":
    default:
      return [
        `https://download.quranicaudio.com/qdc/abdul_baset/mujawwad/${surahNumber}.mp3`,
        `https://download.quranicaudio.com/quran/abdul_baset_mujawwad/${s3}.mp3`,
      ];
  }
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

interface RecitationContextValue {
  reciterId: ReciterId;
  reciter: ReciterOption;
  setReciterId: (id: ReciterId) => void;
  track: RecitationTrack | null;
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
  currentTime: number;
  duration: number;
  repeat: boolean;
  rate: number;
  queue: AyahQueueItem[];
  playAyah: (item: AyahQueueItem, queue?: AyahQueueItem[]) => void;
  playSurah: (surahNumber: number, surahName: string, fallbackAyah?: AyahQueueItem) => void;
  togglePlay: () => void;
  seek: (time: number) => void;
  nextAyah: () => void;
  prevAyah: () => void;
  toggleRepeat: () => void;
  cycleRate: () => void;
  switchMode: (mode: RecitationMode) => void;
  close: () => void;
}

const RecitationContext = createContext<RecitationContextValue | null>(null);

const RATES = [0.75, 1, 1.25];

function readInitialReciter(): ReciterId {
  try {
    const saved = localStorage.getItem(RECITER_STORAGE_KEY) as ReciterId | null;
    if (saved && RECITERS.some((r) => r.id === saved)) return saved;
  } catch {
    // ignore
  }
  return "abdul-basit-mujawwad";
}

export function RecitationProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlsRef = useRef<string[]>([]);
  const urlIdxRef = useRef(0);

  const [reciterId, setReciterIdState] = useState<ReciterId>(readInitialReciter);
  const [track, setTrack] = useState<RecitationTrack | null>(null);
  const [queue, setQueue] = useState<AyahQueueItem[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [repeat, setRepeat] = useState(false);
  const [rate, setRate] = useState(1);

  const reciterIdRef = useRef(reciterId);
  reciterIdRef.current = reciterId;
  const repeatRef = useRef(repeat);
  repeatRef.current = repeat;
  const trackRef = useRef(track);
  trackRef.current = track;
  const queueRef = useRef(queue);
  queueRef.current = queue;
  const rateRef = useRef(rate);
  rateRef.current = rate;

  const ensureAudio = useCallback(() => {
    if (!audioRef.current) {
      const el = new Audio();
      el.preload = "auto";
      audioRef.current = el;
    }
    return audioRef.current;
  }, []);

  const loadAndPlay = useCallback(
    (nextTrack: RecitationTrack) => {
      const audio = ensureAudio();
      const urls =
        nextTrack.mode === "ayah" && nextTrack.ayahNumber
          ? getAyahAudioUrls(nextTrack.reciterId, nextTrack.surahNumber, nextTrack.ayahNumber)
          : getSurahAudioUrls(nextTrack.reciterId, nextTrack.surahNumber);

      urlsRef.current = urls;
      urlIdxRef.current = 0;

      setTrack(nextTrack);
      setError(null);
      setIsLoading(true);
      setCurrentTime(0);
      setDuration(0);

      audio.pause();
      audio.src = urls[0];
      audio.playbackRate = rateRef.current;
      audio.load();
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsLoading(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setIsLoading(false);
        });
    },
    [ensureAudio],
  );

  const setReciterId = useCallback(
    (nextId: ReciterId) => {
      setReciterIdState(nextId);
      try {
        localStorage.setItem(RECITER_STORAGE_KEY, nextId);
      } catch {
        // ignore
      }
      const cur = trackRef.current;
      if (cur && cur.reciterId !== nextId) {
        loadAndPlay({ ...cur, reciterId: nextId });
      }
    },
    [loadAndPlay],
  );

  const playAyah = useCallback(
    (item: AyahQueueItem, nextQueue?: AyahQueueItem[]) => {
      if (nextQueue && nextQueue.length > 0) {
        setQueue(nextQueue);
      }
      const cur = trackRef.current;
      const audio = audioRef.current;
      const activeReciter = reciterIdRef.current;
      if (
        cur &&
        cur.mode === "ayah" &&
        cur.verseKey === item.verseKey &&
        cur.reciterId === activeReciter &&
        audio
      ) {
        if (audio.paused) {
          audio.play().then(() => setIsPlaying(true)).catch(() => {});
        } else {
          audio.pause();
          setIsPlaying(false);
        }
        return;
      }
      loadAndPlay({
        mode: "ayah",
        reciterId: activeReciter,
        surahNumber: item.surahNumber,
        surahName: item.surahName,
        ayahNumber: item.ayahNumber,
        verseKey: item.verseKey,
      });
    },
    [loadAndPlay],
  );

  const playSurah = useCallback(
    (surahNumber: number, surahName: string, fallbackAyah?: AyahQueueItem) => {
      if (fallbackAyah && queueRef.current.length === 0) {
        setQueue([fallbackAyah]);
      }
      const cur = trackRef.current;
      const audio = audioRef.current;
      const activeReciter = reciterIdRef.current;
      if (
        cur &&
        cur.mode === "surah" &&
        cur.surahNumber === surahNumber &&
        cur.reciterId === activeReciter &&
        audio
      ) {
        if (audio.paused) {
          audio.play().then(() => setIsPlaying(true)).catch(() => {});
        } else {
          audio.pause();
          setIsPlaying(false);
        }
        return;
      }
      loadAndPlay({
        mode: "surah",
        reciterId: activeReciter,
        surahNumber,
        surahName,
        ayahNumber: fallbackAyah?.ayahNumber,
        verseKey: fallbackAyah?.verseKey,
      });
    },
    [loadAndPlay],
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !trackRef.current) return;
    if (audio.paused) {
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, []);

  const seek = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(time)) return;
    audio.currentTime = Math.max(0, Math.min(time, audio.duration || time));
    setCurrentTime(audio.currentTime);
  }, []);

  const stepAyah = useCallback(
    (delta: number) => {
      const cur = trackRef.current;
      const q = queueRef.current;
      if (!cur || cur.mode !== "ayah" || q.length === 0) return;
      const idx = q.findIndex((i) => i.verseKey === cur.verseKey);
      const nextIdx = idx + delta;
      if (nextIdx >= 0 && nextIdx < q.length) {
        const nextItem = q[nextIdx];
        loadAndPlay({
          mode: "ayah",
          reciterId: reciterIdRef.current,
          surahNumber: nextItem.surahNumber,
          surahName: nextItem.surahName,
          ayahNumber: nextItem.ayahNumber,
          verseKey: nextItem.verseKey,
        });
      }
    },
    [loadAndPlay],
  );

  const nextAyah = useCallback(() => stepAyah(1), [stepAyah]);
  const prevAyah = useCallback(() => stepAyah(-1), [stepAyah]);

  const toggleRepeat = useCallback(() => setRepeat((r) => !r), []);

  const cycleRate = useCallback(() => {
    setRate((prev) => {
      const next = RATES[(RATES.indexOf(prev) + 1) % RATES.length];
      if (audioRef.current) audioRef.current.playbackRate = next;
      return next;
    });
  }, []);

  const switchMode = useCallback(
    (mode: RecitationMode) => {
      const cur = trackRef.current;
      if (!cur || cur.mode === mode) return;
      if (mode === "surah") {
        loadAndPlay({
          mode: "surah",
          reciterId: reciterIdRef.current,
          surahNumber: cur.surahNumber,
          surahName: cur.surahName,
          ayahNumber: cur.ayahNumber,
          verseKey: cur.verseKey,
        });
      } else {
        const qItem =
          queueRef.current.find((i) => i.verseKey === cur.verseKey) ??
          queueRef.current.find((i) => i.surahNumber === cur.surahNumber) ?? {
            verseKey: cur.verseKey || `${cur.surahNumber}:${cur.ayahNumber ?? 1}`,
            surahNumber: cur.surahNumber,
            ayahNumber: cur.ayahNumber ?? 1,
            surahName: cur.surahName,
          };
        loadAndPlay({
          mode: "ayah",
          reciterId: reciterIdRef.current,
          surahNumber: qItem.surahNumber,
          surahName: qItem.surahName,
          ayahNumber: qItem.ayahNumber,
          verseKey: qItem.verseKey,
        });
      }
    },
    [loadAndPlay],
  );

  const close = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    setTrack(null);
    setIsPlaying(false);
    setIsLoading(false);
    setCurrentTime(0);
    setDuration(0);
    setError(null);
  }, []);

  useEffect(() => {
    const audio = ensureAudio();

    const onTime = () => setCurrentTime(audio.currentTime || 0);
    const onMeta = () => {
      setDuration(audio.duration || 0);
      setIsLoading(false);
    };
    const onWaiting = () => setIsLoading(true);
    const onPlaying = () => {
      setIsLoading(false);
      setIsPlaying(true);
    };
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      const cur = trackRef.current;
      if (!cur) return;
      if (repeatRef.current) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }
      if (cur.mode === "ayah") {
        const q = queueRef.current;
        const idx = q.findIndex((i) => i.verseKey === cur.verseKey);
        if (idx >= 0 && idx + 1 < q.length) {
          const nextItem = q[idx + 1];
          loadAndPlay({
            mode: "ayah",
            reciterId: reciterIdRef.current,
            surahNumber: nextItem.surahNumber,
            surahName: nextItem.surahName,
            ayahNumber: nextItem.ayahNumber,
            verseKey: nextItem.verseKey,
          });
          return;
        }
      }
      setIsPlaying(false);
    };
    const onError = () => {
      const nextIdx = urlIdxRef.current + 1;
      if (nextIdx < urlsRef.current.length) {
        urlIdxRef.current = nextIdx;
        audio.src = urlsRef.current[nextIdx];
        audio.playbackRate = rateRef.current;
        audio.load();
        audio.play().catch(() => {});
      } else {
        setIsLoading(false);
        setIsPlaying(false);
        setError("Could not stream recitation audio.");
      }
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("canplay", onMeta);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("canplay", onMeta);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, [ensureAudio, loadAndPlay]);

  const reciter = useMemo(() => getReciter(reciterId), [reciterId]);

  const value = useMemo<RecitationContextValue>(
    () => ({
      reciterId,
      reciter,
      setReciterId,
      track,
      isPlaying,
      isLoading,
      error,
      currentTime,
      duration,
      repeat,
      rate,
      queue,
      playAyah,
      playSurah,
      togglePlay,
      seek,
      nextAyah,
      prevAyah,
      toggleRepeat,
      cycleRate,
      switchMode,
      close,
    }),
    [
      reciterId,
      reciter,
      setReciterId,
      track,
      isPlaying,
      isLoading,
      error,
      currentTime,
      duration,
      repeat,
      rate,
      queue,
      playAyah,
      playSurah,
      togglePlay,
      seek,
      nextAyah,
      prevAyah,
      toggleRepeat,
      cycleRate,
      switchMode,
      close,
    ],
  );

  return <RecitationContext.Provider value={value}>{children}</RecitationContext.Provider>;
}

export function useRecitation() {
  const ctx = useContext(RecitationContext);
  if (!ctx) throw new Error("useRecitation must be used inside RecitationProvider");
  return ctx;
}

export function ReciterSelect({
  variant = "masthead",
}: {
  variant?: "masthead" | "bar" | "verse";
}) {
  const { reciterId, setReciterId } = useRecitation();

  if (variant === "bar") {
    return (
      <div className="relative inline-flex items-center">
        <select
          aria-label="Choose reciter"
          data-testid="select-reciter-bar"
          value={reciterId}
          onChange={(e) => setReciterId(e.target.value as ReciterId)}
          className="appearance-none rounded-full bg-[#FBF8F1]/10 border border-[#FBF8F1]/20 text-[#FBF8F1] text-[11px] font-mono pl-2.5 pr-6 py-1 cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#E2553A]"
        >
          {RECITERS.map((r) => (
            <option key={r.id} value={r.id} className="bg-[#1E2A2B] text-[#FBF8F1]">
              {r.shortName}
            </option>
          ))}
        </select>
        <ChevronDown className="h-3 w-3 text-[#FBF8F1]/70 pointer-events-none absolute right-2" />
      </div>
    );
  }

  return (
    <div className="relative inline-flex items-center">
      <select
        aria-label="Choose reciter"
        data-testid={variant === "verse" ? "select-reciter-verse" : "select-reciter-masthead"}
        value={reciterId}
        onChange={(e) => setReciterId(e.target.value as ReciterId)}
        className={`appearance-none rounded-full text-xs font-medium pl-3.5 pr-8 py-1.5 cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-[#E2553A]/35 ${
          variant === "masthead"
            ? "bg-[#FBF8F1] text-[#1E2A2B] border border-[#1E2A2B]/25 hover:border-[#1E2A2B]/50"
            : "bg-[#FBF8F1] text-[#1E2A2B] border border-[#1E2A2B]/25 py-2"
        }`}
      >
        {RECITERS.map((r) => (
          <option key={r.id} value={r.id}>
            {r.shortName}
          </option>
        ))}
      </select>
      <ChevronDown className="h-3.5 w-3.5 text-[#1E2A2B]/70 pointer-events-none absolute right-2.5" />
    </div>
  );
}

export function RecitationBar() {
  const {
    track,
    isPlaying,
    isLoading,
    error,
    currentTime,
    duration,
    repeat,
    rate,
    queue,
    togglePlay,
    seek,
    nextAyah,
    prevAyah,
    toggleRepeat,
    cycleRate,
    switchMode,
    close,
  } = useRecitation();

  if (!track) return null;

  const qIdx = track.mode === "ayah" ? queue.findIndex((i) => i.verseKey === track.verseKey) : -1;
  const hasPrev = track.mode === "ayah" && qIdx > 0;
  const hasNext = track.mode === "ayah" && qIdx >= 0 && qIdx + 1 < queue.length;
  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      data-testid="recitation-player-bar"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-4xl rounded-3xl border border-[#1E2A2B] bg-[#1E2A2B] text-[#FBF8F1] shadow-2xl px-4 sm:px-5 py-3.5"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
        {/* Transport controls */}
        <div className="flex items-center gap-1.5">
          {track.mode === "ayah" && (
            <button
              type="button"
              onClick={prevAyah}
              disabled={!hasPrev}
              aria-label="Previous ayah"
              data-testid="button-recitation-prev"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#FBF8F1]/80 hover:text-[#FBF8F1] hover:bg-[#FBF8F1]/10 disabled:opacity-30 transition"
            >
              <SkipBack className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause recitation" : "Play recitation"}
            data-testid="button-recitation-toggle"
            className="w-10 h-10 rounded-full flex items-center justify-center bg-[#E2553A] text-[#FBF8F1] hover:opacity-95 active:scale-95 transition shrink-0"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4 ml-0.5" />
            )}
          </button>
          {track.mode === "ayah" && (
            <button
              type="button"
              onClick={nextAyah}
              disabled={!hasNext}
              aria-label="Next ayah"
              data-testid="button-recitation-next"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#FBF8F1]/80 hover:text-[#FBF8F1] hover:bg-[#FBF8F1]/10 disabled:opacity-30 transition"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Track info + scrubber */}
        <div className="flex-1 min-w-[180px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex items-center gap-2">
              <Volume2 className="h-3.5 w-3.5 text-[#B9C7A4] shrink-0" />
              <span className="font-display text-lg leading-none truncate">
                {track.surahName}{" "}
                <span className="font-mono text-xs text-[#F2D57E]">
                  {track.mode === "ayah" && track.verseKey ? track.verseKey : `Surah ${track.surahNumber}`}
                </span>
              </span>
              <ReciterSelect variant="bar" />
            </div>
            <span className="text-[11px] font-mono tabular-nums text-[#FBF8F1]/75 shrink-0">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          {error ? (
            <p className="text-[11px] text-[#F2D57E] mt-1">{error}</p>
          ) : (
            <div className="mt-2 flex items-center">
              <input
                type="range"
                min={0}
                max={duration || 1}
                step={0.1}
                value={Math.min(currentTime, duration || 1)}
                onChange={(e) => seek(Number(e.target.value))}
                aria-label="Seek recitation"
                data-testid="input-recitation-seek"
                className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-[#E2553A]"
                style={{
                  background: `linear-gradient(to right, #E2553A ${pct}%, rgba(251,248,241,0.2) ${pct}%)`,
                }}
              />
            </div>
          )}
        </div>

        {/* Mode toggle + utilities */}
        <div className="flex items-center gap-1.5 ml-auto">
          <div className="flex items-center rounded-full p-0.5 bg-[#FBF8F1]/10 border border-[#FBF8F1]/15">
            {(["ayah", "surah"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                data-testid={`button-recitation-mode-${m}`}
                className={`px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider transition ${
                  track.mode === m
                    ? "bg-[#B9C7A4] text-[#1E2A2B] font-semibold"
                    : "text-[#FBF8F1]/75 hover:text-[#FBF8F1]"
                }`}
              >
                {m === "ayah" ? "Ayah" : "Surah"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleRepeat}
            title={repeat ? "Repeat on" : "Repeat off"}
            data-testid="button-recitation-repeat"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition ${
              repeat
                ? "bg-[#F2D57E] text-[#1E2A2B]"
                : "text-[#FBF8F1]/70 hover:text-[#FBF8F1] hover:bg-[#FBF8F1]/10"
            }`}
          >
            <Repeat className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={cycleRate}
            title="Playback speed"
            data-testid="button-recitation-rate"
            className="px-2 py-1 rounded-full text-[10px] font-mono text-[#FBF8F1]/85 border border-[#FBF8F1]/20 hover:bg-[#FBF8F1]/10 transition"
          >
            {rate}×
          </button>

          <button
            type="button"
            onClick={close}
            aria-label="Close recitation player"
            data-testid="button-recitation-close"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#FBF8F1]/70 hover:text-[#FBF8F1] hover:bg-[#FBF8F1]/10 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
