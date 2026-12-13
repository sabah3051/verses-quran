import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useListSurahs, type SurahSummary } from "@workspace/api-client-react";
import { useColors } from "@/hooks/useColors";
import { useVerses } from "@/lib/verses-context";
import { VersesHeader } from "@/components/VersesHeader";

type RevelationFilter = "All" | "Meccan" | "Medinan";

export default function SurahsScreen() {
  const colors = useColors();
  const router = useRouter();
  const { setPageNumber } = useVerses();
  const [query, setQuery] = useState<string>("");
  const [filter, setFilter] = useState<RevelationFilter>("All");

  const surahsQuery = useListSurahs();

  const filtered = useMemo(() => {
    const list = surahsQuery.data ?? [];
    const q = query.trim().toLowerCase();
    return list.filter((s) => {
      if (filter !== "All" && s.revelationType.toLowerCase() !== filter.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      return (
        s.nameEnglish.toLowerCase().includes(q) ||
        s.englishTranslation.toLowerCase().includes(q) ||
        s.nameArabic.includes(q) ||
        String(s.number) === q
      );
    });
  }, [surahsQuery.data, query, filter]);

  const handleOpenSurah = (surah: SurahSummary) => {
    setPageNumber(surah.startPage);
    router.navigate("/(tabs)");
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <VersesHeader subtitle="114 Surahs of the Noble Qur'an" />

      <View style={styles.controls}>
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            testID="input-filter-surahs"
            value={query}
            onChangeText={setQuery}
            placeholder="Search surah by name or number..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.searchInput, { color: colors.foreground }]}
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery("")} hitSlop={8}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.filterRow}>
          {(["All", "Meccan", "Medinan"] as const).map((tab) => {
            const active = filter === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => setFilter(tab)}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: active ? colors.primaryForeground : colors.foreground },
                  ]}
                >
                  {tab === "Meccan" ? "Makki" : tab === "Medinan" ? "Madani" : "All"}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.number)}
        scrollEnabled={filtered.length > 0}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Pressable
            testID={`card-surah-${item.number}`}
            onPress={() => handleOpenSurah(item)}
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <View style={[styles.numBadge, { backgroundColor: colors.secondary }]}>
              <Text style={[styles.numText, { color: colors.foreground }]}>
                {item.number}
              </Text>
            </View>
            <View style={styles.infoCol}>
              <Text style={[styles.surahName, { color: colors.foreground }]}>
                {item.nameEnglish}
              </Text>
              <Text style={[styles.surahMeta, { color: colors.mutedForeground }]}>
                {item.englishTranslation} · {item.ayahCount} verses · p. {item.startPage}
              </Text>
            </View>
            <Text style={[styles.arabicTitle, { color: colors.foreground }]}>
              {item.nameArabic}
            </Text>
          </Pressable>
        )}
        ListEmptyComponent={
          surahsQuery.isLoading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color={colors.accent} />
            </View>
          ) : (
            <View style={styles.center}>
              <Feather name="book-open" size={28} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No matching surahs found.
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
  controls: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
    gap: 10,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  filterText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  listContent: {
    padding: 16,
    paddingBottom: 112,
    gap: 10,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  numBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  numText: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  infoCol: { flex: 1 },
  surahName: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  surahMeta: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  arabicTitle: {
    fontSize: 20,
    fontWeight: "600",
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
