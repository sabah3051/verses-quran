import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getListBookmarksQueryKey,
  useDeleteBookmark,
  useListBookmarks,
  useSearchQuranAi,
} from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";
import { useVerses } from "@/lib/verses-context";
import { fetchUnifiedSearch } from "@/lib/api";
import { VersesHeader } from "@/components/VersesHeader";

type Segment = "search" | "saved";

export default function SavedAndSearchScreen() {
  const colors = useColors();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { edition } = useVerses();

  const [segment, setSegment] = useState<Segment>("search");
  const [searchInput, setSearchInput] = useState<string>("");
  const [submittedQuery, setSubmittedQuery] = useState<string>("");

  const bookmarksQuery = useListBookmarks();
  const deleteBookmark = useDeleteBookmark();

  const quranSearchQuery = useSearchQuranAi(
    { query: submittedQuery, edition, limit: 8 },
    { query: { enabled: submittedQuery.trim().length >= 2 } }
  );

  const unifiedQuery = useQuery({
    queryKey: ["unified-search", submittedQuery],
    queryFn: () => fetchUnifiedSearch(submittedQuery),
    enabled: submittedQuery.trim().length >= 2,
  });

  const handleSearch = () => {
    const clean = searchInput.trim();
    if (clean.length >= 2) {
      setSubmittedQuery(clean);
    }
  };

  const handleDeleteBookmark = async (verseKey: string) => {
    try {
      await deleteBookmark.mutateAsync({ verseKey });
      queryClient.invalidateQueries({ queryKey: getListBookmarksQueryKey() });
    } catch {
      // ignore
    }
  };

  const bookmarks = bookmarksQuery.data ?? [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <VersesHeader subtitle="Search & Saved Verses" />

      {/* Segmented Switch */}
      <View style={styles.segmentWrap}>
        <View
          style={[
            styles.segmentBar,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {(
            [
              { key: "search", label: "Search" },
              { key: "saved", label: `Saved (${bookmarks.length})` },
            ] as const
          ).map((item) => {
            const active = segment === item.key;
            return (
              <Pressable
                key={item.key}
                testID={`segment-${item.key}`}
                onPress={() => setSegment(item.key)}
                style={[
                  styles.segmentBtn,
                  { backgroundColor: active ? colors.primary : "transparent" },
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    { color: active ? colors.primaryForeground : colors.foreground },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {segment === "search" ? (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View
            style={[
              styles.searchRow,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <Feather name="search" size={17} color={colors.mutedForeground} />
            <TextInput
              testID="input-unified-search"
              value={searchInput}
              onChangeText={setSearchInput}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
              placeholder="Search mercy, patience, Ayat al-Kursi..."
              placeholderTextColor={colors.mutedForeground}
              style={[styles.searchInput, { color: colors.foreground }]}
            />
            <Pressable
              testID="button-run-search"
              onPress={handleSearch}
              style={[styles.goBtn, { backgroundColor: colors.primary }]}
            >
              <Feather name="arrow-right" size={16} color={colors.primaryForeground} />
            </Pressable>
          </View>

          {submittedQuery.length === 0 ? (
            <View style={styles.center}>
              <Feather name="search" size={32} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                Unified Qur'an, Sunnah & Seerah Search
              </Text>
              <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
                Ask by topic, verse theme, prophetic practice, or Seerah milestone.
              </Text>
            </View>
          ) : quranSearchQuery.isLoading || unifiedQuery.isLoading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color={colors.accent} />
            </View>
          ) : (
            <View style={styles.resultsStack}>
              {(quranSearchQuery.data?.results ?? []).length > 0 ? (
                <View style={styles.section}>
                  <Text style={[styles.sectionTitle, { color: colors.accent }]}>
                    QUR'AN VERSES
                  </Text>
                  {(quranSearchQuery.data?.results ?? []).map((hit) => (
                    <Pressable
                      key={hit.verseKey}
                      onPress={() =>
                        router.push({
                          pathname: "/verse/[verseKey]",
                          params: { verseKey: hit.verseKey },
                        })
                      }
                      style={[
                        styles.resultCard,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                          borderRadius: colors.radius,
                        },
                      ]}
                    >
                      <Text style={[styles.resultMeta, { color: colors.accent }]}>
                        {hit.surahName} · {hit.verseKey}
                      </Text>
                      <Text style={[styles.resultArabic, { color: colors.foreground }]}>
                        {hit.arabicText}
                      </Text>
                      <Text style={[styles.resultBody, { color: colors.mutedForeground }]}>
                        {hit.translationText}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}

              {(unifiedQuery.data?.sunnah ?? []).length > 0 ? (
                <View style={styles.section}>
                  <Text style={[styles.sectionTitle, { color: colors.accent }]}>
                    SUNNAH RECITATIONS
                  </Text>
                  {(unifiedQuery.data?.sunnah ?? []).map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() =>
                        router.push({
                          pathname: "/verse/[verseKey]",
                          params: { verseKey: item.verseKey },
                        })
                      }
                      style={[
                        styles.resultCard,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                          borderRadius: colors.radius,
                        },
                      ]}
                    >
                      <Text style={[styles.resultTitle, { color: colors.foreground }]}>
                        {item.title}
                      </Text>
                      <Text style={[styles.resultBody, { color: colors.mutedForeground }]}>
                        {item.summary}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}

              {(unifiedQuery.data?.seerah ?? []).length > 0 ? (
                <View style={styles.section}>
                  <Text style={[styles.sectionTitle, { color: colors.accent }]}>
                    SEERAH CHAPTERS
                  </Text>
                  {(unifiedQuery.data?.seerah ?? []).map((ch) => (
                    <Pressable
                      key={ch.id}
                      onPress={() => router.navigate("/(tabs)/seerah")}
                      style={[
                        styles.resultCard,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                          borderRadius: colors.radius,
                        },
                      ]}
                    >
                      <Text style={[styles.resultMeta, { color: colors.accent }]}>
                        {ch.era} · {ch.yearLabel}
                      </Text>
                      <Text style={[styles.resultTitle, { color: colors.foreground }]}>
                        {ch.title}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>
          )}
        </ScrollView>
      ) : (
        <FlatList
          data={bookmarks}
          keyExtractor={(item) => item.verseKey}
          scrollEnabled={bookmarks.length > 0}
          contentContainerStyle={styles.scrollContent}
          renderItem={({ item }) => (
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/verse/[verseKey]",
                  params: { verseKey: item.verseKey },
                })
              }
              style={[
                styles.resultCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderRadius: colors.radius,
                },
              ]}
            >
              <View style={styles.savedTop}>
                <Text style={[styles.resultMeta, { color: colors.accent }]}>
                  {item.surahName} · {item.verseKey} (p. {item.page})
                </Text>
                <Pressable
                  onPress={() => handleDeleteBookmark(item.verseKey)}
                  hitSlop={10}
                >
                  <Feather name="trash-2" size={16} color={colors.mutedForeground} />
                </Pressable>
              </View>
              <Text style={[styles.resultArabic, { color: colors.foreground }]}>
                {item.arabicText}
              </Text>
              <Text style={[styles.resultBody, { color: colors.mutedForeground }]}>
                {item.translationText}
              </Text>
            </Pressable>
          )}
          ListEmptyComponent={
            bookmarksQuery.isLoading ? (
              <View style={styles.center}>
                <ActivityIndicator size="large" color={colors.accent} />
              </View>
            ) : (
              <View style={styles.center}>
                <Feather name="bookmark" size={32} color={colors.mutedForeground} />
                <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                  No Saved Verses Yet
                </Text>
                <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
                  Tap the bookmark icon on any verse while reading to save it here.
                </Text>
              </View>
            )
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  segmentWrap: { paddingHorizontal: 16, paddingTop: 12 },
  segmentBar: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  segmentBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 9,
    borderRadius: 999,
  },
  segmentText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 112,
    gap: 12,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    paddingVertical: 6,
  },
  goBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  resultsStack: { gap: 18 },
  section: { gap: 10 },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1.2,
  },
  resultCard: {
    padding: 15,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  savedTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  resultMeta: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  resultTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  resultArabic: {
    fontSize: 22,
    lineHeight: 38,
    textAlign: "right",
    writingDirection: "rtl",
  },
  resultBody: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: "Inter_400Regular",
  },
  center: {
    paddingVertical: 56,
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  emptySub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 19,
  },
});
