import React, { useState } from "react";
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
import { fetchPropheticRecitations, type PropheticRecitation } from "@/lib/api";
import { VersesHeader } from "@/components/VersesHeader";

const CATEGORIES = [
  "All",
  "Before Sleep",
  "Morning & Evening",
  "After Prayer",
  "Friday & Prayer",
  "Daily & Virtue",
];

export default function SunnahScreen() {
  const colors = useColors();
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["prophetic-recitations", selectedCategory],
    queryFn: () => fetchPropheticRecitations(selectedCategory),
  });

  const items = query.data?.items ?? [];

  const renderItem = ({ item }: { item: PropheticRecitation }) => {
    const isExpanded = expandedId === item.id;
    return (
      <Pressable
        testID={`card-sunnah-${item.id}`}
        onPress={() => setExpandedId(isExpanded ? null : item.id)}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: colors.radius,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.badgeText, { color: colors.accent }]}>
              {item.timingCategory} · {item.grading}
            </Text>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>
              {item.title}
            </Text>
          </View>
          <Text style={[styles.arabicTitle, { color: colors.foreground }]}>
            {item.arabicTitle}
          </Text>
        </View>

        <Text style={[styles.summaryText, { color: colors.mutedForeground }]}>
          {item.summary}
        </Text>

        {isExpanded ? (
          <View style={[styles.expandedBox, { borderTopColor: colors.border }]}>
            <Text style={[styles.hadithText, { color: colors.foreground }]}>
              "{item.hadithEnglish}"
            </Text>
            <Text style={[styles.refText, { color: colors.mutedForeground }]}>
              {item.narrator} — {item.collection} ({item.reference})
            </Text>
          </View>
        ) : null}

        <View style={styles.footerRow}>
          <Text style={[styles.whenText, { color: colors.mutedForeground }]}>
            {item.whenToRecite}
          </Text>
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/verse/[verseKey]",
                params: { verseKey: item.verseKey },
              })
            }
            style={[styles.verseJumpBtn, { backgroundColor: colors.secondary }]}
          >
            <Text style={[styles.verseJumpText, { color: colors.foreground }]}>
              Verse {item.verseKey}
            </Text>
            <Feather name="arrow-up-right" size={13} color={colors.foreground} />
          </Pressable>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <VersesHeader subtitle="Authentic Prophetic Recitations" />

      <View style={styles.chipsWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setSelectedCategory(cat)}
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
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        scrollEnabled={items.length > 0}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          query.isLoading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color={colors.accent} />
            </View>
          ) : (
            <View style={styles.center}>
              <Feather name="book" size={28} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No prophetic recitations in this category.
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
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    marginTop: 2,
  },
  arabicTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  summaryText: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: "Inter_400Regular",
  },
  expandedBox: {
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 6,
  },
  hadithText: {
    fontSize: 14,
    lineHeight: 21,
    fontStyle: "italic",
    fontFamily: "Inter_400Regular",
  },
  refText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 2,
  },
  whenText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  verseJumpBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  verseJumpText: {
    fontSize: 12,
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
