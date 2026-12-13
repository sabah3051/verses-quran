import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useColors } from "@/hooks/useColors";
import {
  fetchSeerahChapters,
  fetchSeerahChapterText,
  type SeerahChapter,
  type SeerahEra,
} from "@/lib/api";
import { VersesHeader } from "@/components/VersesHeader";

function ChapterBody({ chapterId }: { chapterId: string }) {
  const colors = useColors();
  const textQuery = useQuery({
    queryKey: ["seerah-chapter-text", chapterId],
    queryFn: () => fetchSeerahChapterText(chapterId),
  });

  if (textQuery.isLoading) {
    return (
      <View style={styles.loadingRow}>
        <ActivityIndicator size="small" color={colors.accent} />
        <Text style={[styles.bodyText, { color: colors.mutedForeground }]}>
          Loading passage from The Sealed Nectar...
        </Text>
      </View>
    );
  }

  const summary =
    textQuery.data?.englishSummary ||
    textQuery.data?.passages?.[0]?.englishText ||
    textQuery.data?.passages?.[0]?.text;

  if (!summary) {
    return (
      <Text style={[styles.bodyText, { color: colors.mutedForeground }]}>
        Tap any related Qur'anic verse below to explore its context and tafsir.
      </Text>
    );
  }

  return (
    <Text style={[styles.bodyText, { color: colors.foreground }]}>
      {summary.slice(0, 680)}
      {summary.length > 680 ? "..." : ""}
    </Text>
  );
}

export default function SeerahScreen() {
  const colors = useColors();
  const router = useRouter();
  const [selectedEra, setSelectedEra] = useState<SeerahEra | "All">("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["seerah-chapters"],
    queryFn: fetchSeerahChapters,
  });

  const eras = useMemo(() => ["All" as const, ...(query.data?.eras ?? [])], [query.data?.eras]);

  const chapters = useMemo(() => {
    const list = query.data?.chapters ?? [];
    if (selectedEra === "All") return list;
    return list.filter((ch) => ch.era === selectedEra);
  }, [query.data?.chapters, selectedEra]);

  const renderChapter = ({ item }: { item: SeerahChapter }) => {
    const expanded = expandedId === item.id;
    return (
      <Pressable
        testID={`card-seerah-${item.id}`}
        onPress={() => setExpandedId(expanded ? null : item.id)}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: colors.radius,
          },
        ]}
      >
        <View style={styles.cardTop}>
          <View style={[styles.orderCircle, { backgroundColor: colors.burgundy }]}>
            <Text style={[styles.orderText, { color: colors.burgundyForeground }]}>
              {item.order}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.eraTag, { color: colors.accent }]}>
              {item.era} · {item.yearLabel}
            </Text>
            <Text style={[styles.chapterTitle, { color: colors.foreground }]}>
              {item.title}
            </Text>
          </View>
          <Feather
            name={expanded ? "chevron-up" : "chevron-down"}
            size={18}
            color={colors.mutedForeground}
          />
        </View>

        {expanded ? (
          <View style={[styles.expandedArea, { borderTopColor: colors.border }]}>
            <ChapterBody chapterId={item.id} />
          </View>
        ) : null}

        {item.relatedVerses.length > 0 ? (
          <View style={styles.verseRow}>
            {item.relatedVerses.slice(0, 3).map((rv) => (
              <Pressable
                key={rv.verseKey}
                onPress={() =>
                  router.push({
                    pathname: "/verse/[verseKey]",
                    params: { verseKey: rv.verseKey },
                  })
                }
                style={[styles.verseChip, { backgroundColor: colors.secondary }]}
              >
                <Text style={[styles.verseChipText, { color: colors.foreground }]}>
                  {rv.verseKey} · {rv.label}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <VersesHeader subtitle="Seerah · The Sealed Nectar" />

      <View style={styles.chipsWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {eras.map((era) => {
            const active = selectedEra === era;
            return (
              <Pressable
                key={era}
                onPress={() => setSelectedEra(era)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? colors.primaryForeground : colors.foreground },
                  ]}
                >
                  {era}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={chapters}
        keyExtractor={(item) => item.id}
        renderItem={renderChapter}
        scrollEnabled={chapters.length > 0}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          query.isLoading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color={colors.accent} />
            </View>
          ) : (
            <View style={styles.center}>
              <Feather name="compass" size={28} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No chapters found for this era.
              </Text>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  chipsWrap: { paddingTop: 12, paddingBottom: 4 },
  chipsScroll: { paddingHorizontal: 16, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chipText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  listContent: {
    padding: 16,
    paddingBottom: 112,
    gap: 12,
  },
  card: {
    padding: 15,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  orderCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  orderText: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  eraTag: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  chapterTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    marginTop: 2,
  },
  expandedArea: {
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: "Inter_400Regular",
  },
  verseRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  verseChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  verseChipText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  center: {
    paddingVertical: 48,
    alignItems: "center",
    gap: 10,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
});
