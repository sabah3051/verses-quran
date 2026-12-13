import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import * as Haptics from "expo-haptics";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetVerseDetailQueryKey,
  getListBookmarksQueryKey,
  useCreateBookmark,
  useDeleteBookmark,
  useGetVerseDetail,
  useGetVerseMorphology,
  useListVerseVideos,
} from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";
import { useVerses } from "@/lib/verses-context";

type StudyTab = "tafsir" | "morphology" | "context" | "videos";

export default function VerseStudyScreen() {
  const colors = useColors();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { edition } = useVerses();
  const params = useLocalSearchParams<{ verseKey?: string }>();
  const verseKey = typeof params.verseKey === "string" ? params.verseKey : "1:1";

  const [tab, setTab] = useState<StudyTab>("tafsir");

  const detailQuery = useGetVerseDetail({ verseKey, edition });
  const morphQuery = useGetVerseMorphology(
    { verseKey },
    { query: { enabled: tab === "morphology" } }
  );
  const videosQuery = useListVerseVideos(verseKey, {
    query: { enabled: tab === "videos" },
  });

  const createBookmark = useCreateBookmark();
  const deleteBookmark = useDeleteBookmark();

  const verse = detailQuery.data;

  const handleBookmark = async () => {
    if (!verse) return;
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    try {
      if (verse.isBookmarked) {
        await deleteBookmark.mutateAsync({ verseKey: verse.verseKey });
      } else {
        await createBookmark.mutateAsync({
          data: {
            verseKey: verse.verseKey,
            surahNumber: verse.surahNumber,
            surahName: verse.surahName,
            ayahNumber: verse.ayahNumber,
            page: verse.page,
            arabicText: verse.arabicText,
            translationText: verse.translationText,
          },
        });
      }
      queryClient.invalidateQueries({
        queryKey: getGetVerseDetailQueryKey({ verseKey, edition }),
      });
      queryClient.invalidateQueries({ queryKey: getListBookmarksQueryKey() });
    } catch {
      // ignore
    }
  };

  if (detailQuery.isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={[styles.mutedText, { color: colors.mutedForeground }]}>
          Loading Verse {verseKey}...
        </Text>
      </View>
    );
  }

  if (detailQuery.isError || !verse) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Feather name="alert-circle" size={32} color={colors.mutedForeground} />
        <Text style={[styles.mutedText, { color: colors.mutedForeground }]}>
          Could not load verse {verseKey}.
        </Text>
        <Pressable
          onPress={() => detailQuery.refetch()}
          style={[styles.retryBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.retryText, { color: colors.primaryForeground }]}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Verse Hero Card */}
      <View
        style={[
          styles.heroCard,
          {
            backgroundColor: colors.burgundy,
            borderRadius: colors.radius + 4,
          },
        ]}
      >
        <View style={styles.heroTop}>
          <View>
            <Text style={[styles.heroMeta, { color: colors.burgundyForeground }]}>
              SURAH {verse.surahNumber} · VERSE {verse.verseKey} · PAGE {verse.page}
            </Text>
            <Text style={[styles.heroTitle, { color: colors.burgundyForeground }]}>
              {verse.surahName}
            </Text>
          </View>
          <Pressable
            testID="button-study-bookmark"
            onPress={handleBookmark}
            hitSlop={10}
          >
            <Feather
              name="bookmark"
              size={22}
              color={colors.burgundyForeground}
            />
          </Pressable>
        </View>

        <Text style={[styles.arabicHero, { color: colors.burgundyForeground }]}>
          {verse.arabicText}
        </Text>
        <Text style={[styles.translationHero, { color: colors.burgundyForeground }]}>
          {verse.translationText}
        </Text>
      </View>

      {/* Prev / Next Verse Strip */}
      <View style={styles.prevNextRow}>
        <Pressable
          disabled={!verse.prevVerseKey}
          onPress={() =>
            verse.prevVerseKey &&
            router.replace({
              pathname: "/verse/[verseKey]",
              params: { verseKey: verse.prevVerseKey },
            })
          }
          style={[
            styles.stepBtn,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: verse.prevVerseKey ? 1 : 0.4,
            },
          ]}
        >
          <Feather name="chevron-left" size={16} color={colors.foreground} />
          <Text style={[styles.stepText, { color: colors.foreground }]}>
            {verse.prevVerseKey ?? "Start"}
          </Text>
        </Pressable>

        <Pressable
          disabled={!verse.nextVerseKey}
          onPress={() =>
            verse.nextVerseKey &&
            router.replace({
              pathname: "/verse/[verseKey]",
              params: { verseKey: verse.nextVerseKey },
            })
          }
          style={[
            styles.stepBtn,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: verse.nextVerseKey ? 1 : 0.4,
            },
          ]}
        >
          <Text style={[styles.stepText, { color: colors.foreground }]}>
            {verse.nextVerseKey ?? "End"}
          </Text>
          <Feather name="chevron-right" size={16} color={colors.foreground} />
        </Pressable>
      </View>

      {/* Study Tabs */}
      <View
        style={[
          styles.tabBar,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        {(
          [
            { id: "tafsir", label: "Tafsir" },
            { id: "morphology", label: "Words" },
            { id: "context", label: "Context" },
            { id: "videos", label: "Videos" },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <Pressable
              key={item.id}
              testID={`tab-study-${item.id}`}
              onPress={() => setTab(item.id)}
              style={[
                styles.tabBtn,
                { backgroundColor: active ? colors.primary : "transparent" },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: active ? colors.primaryForeground : colors.foreground },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Study Tab Panel */}
      {tab === "tafsir" ? (
        <View
          style={[
            styles.panelCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <Text style={[styles.panelLabel, { color: colors.accent }]}>
            {verse.tafsir.tafsirName} · {verse.tafsir.author}
          </Text>
          <Text style={[styles.proseText, { color: colors.foreground }]}>
            {verse.tafsir.text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()}
          </Text>
        </View>
      ) : null}

      {tab === "morphology" ? (
        <View style={styles.stackGap}>
          {morphQuery.isLoading ? (
            <ActivityIndicator size="small" color={colors.accent} />
          ) : (morphQuery.data?.words ?? []).length === 0 ? (
            <Text style={[styles.mutedText, { color: colors.mutedForeground }]}>
              Word-by-word morphology is unavailable for this verse.
            </Text>
          ) : (
            (morphQuery.data?.words ?? []).map((w) => (
              <View
                key={w.position}
                style={[
                  styles.wordCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    borderRadius: colors.radius,
                  },
                ]}
              >
                <View style={styles.wordTop}>
                  <Text style={[styles.wordArabic, { color: colors.foreground }]}>
                    {w.textUthmani}
                  </Text>
                  <Text style={[styles.wordGloss, { color: colors.accent }]}>
                    {w.translation}
                  </Text>
                </View>
                <Text style={[styles.wordMeta, { color: colors.mutedForeground }]}>
                  {w.transliteration}
                  {w.root ? ` · Root: ${w.root}` : ""}
                  {w.partOfSpeech ? ` · ${w.partOfSpeech}` : ""}
                </Text>
              </View>
            ))
          )}
        </View>
      ) : null}

      {tab === "context" ? (
        <View
          style={[
            styles.panelCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <Text style={[styles.panelLabel, { color: colors.accent }]}>
            {verse.historicalContext.source} · {verse.historicalContext.revelationPeriod}
          </Text>
          {verse.historicalContext.exactMatch ? (
            <Text style={[styles.proseText, { color: colors.foreground }]}>
              {verse.historicalContext.exactMatch.text}
            </Text>
          ) : verse.historicalContext.surahOccasions.length > 0 ? (
            <View style={styles.stackGap}>
              {verse.historicalContext.surahOccasions.slice(0, 3).map((occ) => (
                <Text
                  key={occ.verseKey}
                  style={[styles.proseText, { color: colors.foreground }]}
                >
                  [{occ.verseKey}] {occ.text}
                </Text>
              ))}
            </View>
          ) : (
            <Text style={[styles.mutedText, { color: colors.mutedForeground }]}>
              No specific occasion of revelation (Asbab al-Nuzul) is recorded for this verse.
            </Text>
          )}
        </View>
      ) : null}

      {tab === "videos" ? (
        <View style={styles.stackGap}>
          {videosQuery.isLoading ? (
            <ActivityIndicator size="small" color={colors.accent} />
          ) : (videosQuery.data?.videos ?? []).length === 0 ? (
            <Text style={[styles.mutedText, { color: colors.mutedForeground }]}>
              No scholar study videos linked yet for this verse.
            </Text>
          ) : (
            (videosQuery.data?.videos ?? []).map((vid) => (
              <Pressable
                key={vid.id}
                onPress={() =>
                  WebBrowser.openBrowserAsync(
                    `https://www.youtube.com/watch?v=${vid.youtubeId}`
                  )
                }
                style={[
                  styles.videoCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    borderRadius: colors.radius,
                  },
                ]}
              >
                <Feather name="play-circle" size={24} color={colors.accent} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.videoTitle, { color: colors.foreground }]}>
                    {vid.title}
                  </Text>
                  <Text style={[styles.wordMeta, { color: colors.mutedForeground }]}>
                    {vid.channelName}
                  </Text>
                </View>
                <Feather name="external-link" size={16} color={colors.mutedForeground} />
              </Pressable>
            ))
          )}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    padding: 16,
    paddingBottom: 64,
    gap: 14,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 24,
  },
  heroCard: {
    padding: 18,
    gap: 14,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  heroMeta: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.3,
    opacity: 0.85,
  },
  heroTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    marginTop: 2,
  },
  arabicHero: {
    fontSize: 26,
    lineHeight: 46,
    textAlign: "right",
    writingDirection: "rtl",
  },
  translationHero: {
    fontSize: 15,
    lineHeight: 23,
    fontFamily: "Inter_400Regular",
    opacity: 0.94,
  },
  prevNextRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  stepBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  stepText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  tabBar: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  tabBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 9,
    borderRadius: 999,
  },
  tabText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  panelCard: {
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  panelLabel: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  proseText: {
    fontSize: 15,
    lineHeight: 24,
    fontFamily: "Inter_400Regular",
  },
  stackGap: { gap: 10 },
  wordCard: {
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 6,
  },
  wordTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  wordArabic: {
    fontSize: 22,
    fontWeight: "600",
  },
  wordGloss: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  wordMeta: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  videoCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  videoTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  mutedText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  retryBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
  },
  retryText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
});
