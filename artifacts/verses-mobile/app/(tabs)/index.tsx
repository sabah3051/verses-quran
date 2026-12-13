import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetPageQueryKey,
  getListBookmarksQueryKey,
  useCreateBookmark,
  useDeleteBookmark,
  useGetPage,
  useListEditions,
  type PageVerse,
} from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";
import { useVerses } from "@/lib/verses-context";
import { VersesHeader } from "@/components/VersesHeader";

export default function MushafScreen() {
  const colors = useColors();
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    pageNumber,
    setPageNumber,
    edition,
    setEdition,
    displayMode,
    setDisplayMode,
    jumpToRandomPage,
  } = useVerses();

  const [jumpModalOpen, setJumpModalOpen] = useState<boolean>(false);
  const [jumpInput, setJumpInput] = useState<string>(String(pageNumber));
  const [editionModalOpen, setEditionModalOpen] = useState<boolean>(false);

  const pageQuery = useGetPage({ pageNumber, edition });
  const editionsQuery = useListEditions();
  const createBookmark = useCreateBookmark();
  const deleteBookmark = useDeleteBookmark();

  const page = pageQuery.data;
  const verses = page?.verses ?? [];

  const primarySurah = useMemo(() => {
    if (verses.length === 0) return null;
    return verses[0];
  }, [verses]);

  const handleToggleBookmark = async (verse: PageVerse) => {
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
      queryClient.invalidateQueries({ queryKey: getGetPageQueryKey({ pageNumber, edition }) });
      queryClient.invalidateQueries({ queryKey: getListBookmarksQueryKey() });
    } catch {
      // Errors surface via React Query
    }
  };

  const handleJumpSubmit = () => {
    const parsed = Number.parseInt(jumpInput, 10);
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 604) {
      setPageNumber(parsed);
      setJumpModalOpen(false);
    }
  };

  const renderVerseItem = ({ item, index }: { item: PageVerse; index: number }) => {
    const showSurahBanner =
      index === 0 || verses[index - 1]?.surahNumber !== item.surahNumber;

    return (
      <View>
        {showSurahBanner && index > 0 ? (
          <View
            style={[
              styles.midSurahDivider,
              { backgroundColor: colors.burgundy, borderRadius: colors.radius },
            ]}
          >
            <Text style={[styles.midSurahName, { color: colors.burgundyForeground }]}>
              Surah {item.surahNumber} · {item.surahName}
            </Text>
            <Text style={[styles.midSurahArabic, { color: colors.burgundyForeground }]}>
              {item.surahArabicName}
            </Text>
          </View>
        ) : null}

        <Pressable
          testID={`card-mobile-verse-${item.verseKey}`}
          onPress={() =>
            router.push({
              pathname: "/verse/[verseKey]",
              params: { verseKey: item.verseKey },
            })
          }
          style={({ pressed }) => [
            styles.verseCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
              opacity: pressed ? 0.92 : 1,
            },
          ]}
        >
          <View style={styles.verseMetaRow}>
            <View style={[styles.versePill, { backgroundColor: colors.secondary }]}>
              <Text style={[styles.verseKeyText, { color: colors.foreground }]}>
                {item.verseKey}
              </Text>
            </View>

            <View style={styles.verseActions}>
              <Pressable
                testID={`button-bookmark-${item.verseKey}`}
                onPress={() => handleToggleBookmark(item)}
                hitSlop={10}
                style={styles.iconAction}
              >
                <Feather
                  name="bookmark"
                  size={18}
                  color={item.isBookmarked ? colors.accent : colors.mutedForeground}
                />
              </Pressable>
              <View style={styles.studyHint}>
                <Text style={[styles.studyHintText, { color: colors.accent }]}>Study</Text>
                <Feather name="chevron-right" size={15} color={colors.accent} />
              </View>
            </View>
          </View>

          <Text style={[styles.arabicText, { color: colors.foreground }]}>
            {item.arabicText}
          </Text>

          {displayMode === "both" ? (
            <Text style={[styles.translationText, { color: colors.mutedForeground }]}>
              {item.translationText}
            </Text>
          ) : null}
        </Pressable>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <VersesHeader onRandomPage={jumpToRandomPage} />

      <FlatList
        data={verses}
        keyExtractor={(item) => item.verseKey}
        renderItem={renderVerseItem}
        scrollEnabled={verses.length > 0}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerStack}>
            {/* Burgundy Surah Masthead */}
            <View
              style={[
                styles.masthead,
                { backgroundColor: colors.burgundy, borderRadius: colors.radius + 4 },
              ]}
            >
              <View style={styles.mastheadTop}>
                <View style={styles.mastheadTitles}>
                  <Text style={[styles.mastheadMeta, { color: colors.burgundyForeground }]}>
                    PAGE {pageNumber} OF 604 · JUZ {page?.juz ?? 1}
                  </Text>
                  <Text style={[styles.mastheadTitle, { color: colors.burgundyForeground }]}>
                    {primarySurah?.surahName ?? "Al-Faatiha"}
                  </Text>
                </View>
                <Text style={[styles.mastheadArabic, { color: colors.burgundyForeground }]}>
                  {primarySurah?.surahArabicName ?? "سُورَةُ ٱلْفَاتِحَةِ"}
                </Text>
              </View>

              <View style={styles.mastheadControls}>
                <Pressable
                  testID="button-select-translation"
                  onPress={() => setEditionModalOpen(true)}
                  style={[styles.mastheadChip, { backgroundColor: colors.card }]}
                >
                  <Text
                    numberOfLines={1}
                    style={[styles.mastheadChipText, { color: colors.foreground }]}
                  >
                    {page?.editionName ?? "Sahih International"}
                  </Text>
                  <Feather name="chevron-down" size={14} color={colors.foreground} />
                </Pressable>

                <Pressable
                  testID="button-toggle-display-mode"
                  onPress={() => setDisplayMode(displayMode === "both" ? "arabic" : "both")}
                  style={[
                    styles.mastheadChip,
                    { backgroundColor: colors.bannerButton },
                  ]}
                >
                  <Feather name="book-open" size={13} color={colors.bannerText} />
                  <Text style={[styles.mastheadChipText, { color: colors.bannerText }]}>
                    {displayMode === "both" ? "Arabic + EN" : "Arabic Only"}
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Page Navigation Strip */}
            <View
              style={[
                styles.pageNavRow,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderRadius: colors.radius,
                },
              ]}
            >
              <Pressable
                testID="button-prev-page"
                disabled={pageNumber <= 1}
                onPress={() => setPageNumber(pageNumber - 1)}
                style={[styles.navBtn, { opacity: pageNumber <= 1 ? 0.35 : 1 }]}
              >
                <Feather name="chevron-left" size={18} color={colors.foreground} />
                <Text style={[styles.navBtnText, { color: colors.foreground }]}>Prev</Text>
              </Pressable>

              <Pressable
                testID="button-open-page-jump"
                onPress={() => {
                  setJumpInput(String(pageNumber));
                  setJumpModalOpen(true);
                }}
                style={[styles.pageJumpPill, { backgroundColor: colors.secondary }]}
              >
                <Text style={[styles.pageJumpText, { color: colors.foreground }]}>
                  Page {pageNumber} / 604
                </Text>
                <Feather name="hash" size={13} color={colors.mutedForeground} />
              </Pressable>

              <Pressable
                testID="button-next-page"
                disabled={pageNumber >= 604}
                onPress={() => setPageNumber(pageNumber + 1)}
                style={[styles.navBtn, { opacity: pageNumber >= 604 ? 0.35 : 1 }]}
              >
                <Text style={[styles.navBtnText, { color: colors.foreground }]}>Next</Text>
                <Feather name="chevron-right" size={18} color={colors.foreground} />
              </Pressable>
            </View>
          </View>
        }
        ListEmptyComponent={
          pageQuery.isLoading ? (
            <View style={styles.centerState}>
              <ActivityIndicator size="large" color={colors.accent} />
              <Text style={[styles.stateText, { color: colors.mutedForeground }]}>
                Opening Mushaf page {pageNumber}...
              </Text>
            </View>
          ) : pageQuery.isError ? (
            <View style={styles.centerState}>
              <Feather name="wifi-off" size={32} color={colors.mutedForeground} />
              <Text style={[styles.stateText, { color: colors.mutedForeground }]}>
                Could not load page {pageNumber}.
              </Text>
              <Pressable
                onPress={() => pageQuery.refetch()}
                style={[styles.retryBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.retryText, { color: colors.primaryForeground }]}>
                  Try Again
                </Text>
              </Pressable>
            </View>
          ) : undefined
        }
      />

      {/* Page Jump Modal */}
      <Modal
        visible={jumpModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setJumpModalOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setJumpModalOpen(false)}
        >
          <Pressable
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius + 4,
              },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>
              Jump to Mushaf Page
            </Text>
            <Text style={[styles.modalSub, { color: colors.mutedForeground }]}>
              Enter any page number between 1 and 604
            </Text>
            <TextInput
              testID="input-page-jump"
              value={jumpInput}
              onChangeText={setJumpInput}
              keyboardType="number-pad"
              placeholder="1 - 604"
              placeholderTextColor={colors.mutedForeground}
              style={[
                styles.modalInput,
                {
                  color: colors.foreground,
                  borderColor: colors.border,
                  backgroundColor: colors.background,
                  borderRadius: colors.radius,
                },
              ]}
              onSubmitEditing={handleJumpSubmit}
            />
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setJumpModalOpen(false)}
                style={[styles.modalBtn, { backgroundColor: colors.secondary }]}
              >
                <Text style={[styles.modalBtnText, { color: colors.foreground }]}>Cancel</Text>
              </Pressable>
              <Pressable
                testID="button-confirm-page-jump"
                onPress={handleJumpSubmit}
                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.modalBtnText, { color: colors.primaryForeground }]}>
                  Go to Page
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Translation Picker Modal */}
      <Modal
        visible={editionModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setEditionModalOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setEditionModalOpen(false)}
        >
          <Pressable
            style={[
              styles.sheetCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius + 6,
              },
            ]}
          >
            <View style={styles.sheetHeader}>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>
                Choose Translation
              </Text>
              <Pressable onPress={() => setEditionModalOpen(false)} hitSlop={10}>
                <Feather name="x" size={20} color={colors.foreground} />
              </Pressable>
            </View>
            <FlatList
              data={editionsQuery.data?.translations ?? []}
              keyExtractor={(item) => item.id}
              style={{ maxHeight: 340 }}
              renderItem={({ item }) => {
                const selected = item.id === edition;
                return (
                  <Pressable
                    onPress={() => {
                      setEdition(item.id);
                      setEditionModalOpen(false);
                    }}
                    style={[
                      styles.editionRow,
                      {
                        backgroundColor: selected ? colors.secondary : "transparent",
                        borderRadius: colors.radius - 2,
                      },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.editionName, { color: colors.foreground }]}>
                        {item.name}
                      </Text>
                      <Text style={[styles.editionSub, { color: colors.mutedForeground }]}>
                        {item.translator} · {item.language}
                      </Text>
                    </View>
                    {selected ? (
                      <Feather name="check" size={18} color={colors.accent} />
                    ) : null}
                  </Pressable>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: {
    padding: 16,
    paddingBottom: 112,
    gap: 12,
  },
  headerStack: {
    gap: 12,
    marginBottom: 4,
  },
  masthead: {
    padding: 16,
    gap: 12,
  },
  mastheadTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  mastheadTitles: { flex: 1 },
  mastheadMeta: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.4,
    opacity: 0.84,
  },
  mastheadTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    marginTop: 2,
  },
  mastheadArabic: {
    fontSize: 26,
    fontWeight: "600",
    textAlign: "right",
  },
  mastheadControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  mastheadChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    maxWidth: "62%",
  },
  mastheadChipText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  pageNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  navBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  navBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  pageJumpPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  pageJumpText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  midSurahDivider: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 10,
  },
  midSurahName: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  midSurahArabic: {
    fontSize: 18,
    fontWeight: "600",
  },
  verseCard: {
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  verseMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  versePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  verseKeyText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  verseActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  iconAction: {
    padding: 4,
  },
  studyHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  studyHintText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  arabicText: {
    fontSize: 25,
    lineHeight: 46,
    textAlign: "right",
    writingDirection: "rtl",
  },
  translationText: {
    fontSize: 15,
    lineHeight: 23,
    fontFamily: "Inter_400Regular",
  },
  centerState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    gap: 12,
  },
  stateText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.52)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    padding: 20,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  sheetCard: {
    padding: 20,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  modalSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  modalInput: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: "Inter_500Medium",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 4,
  },
  modalBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
  },
  modalBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  editionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 10,
  },
  editionName: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  editionSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
});
