import React from "react";
import {
  Image,
  ImageBackground,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";

const BANNER_IMAGE = require("@/assets/images/quranic-fruits-vangogh.png");
const LOGO_IMAGE = require("@/assets/images/verses-logo.png");

interface VersesHeaderProps {
  onRandomPage?: () => void;
  subtitle?: string;
}

export function VersesHeader({ onRandomPage, subtitle }: VersesHeaderProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const handleRandomPress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onRandomPage?.();
  };

  return (
    <ImageBackground
      source={BANNER_IMAGE}
      resizeMode="cover"
      style={[
        styles.banner,
        {
          backgroundColor: colors.bannerBg,
          paddingTop: topInset + 10,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View style={styles.scrim} pointerEvents="none" />
      <View style={styles.row}>
        <View style={styles.brand}>
          <Image source={LOGO_IMAGE} style={styles.logo} resizeMode="contain" />
          <View>
            <Text style={[styles.title, { color: colors.bannerText }]}>Verses</Text>
            {subtitle ? (
              <Text style={[styles.subtitle, { color: colors.bannerText }]}>{subtitle}</Text>
            ) : null}
          </View>
        </View>

        {onRandomPage ? (
          <Pressable
            testID="button-mobile-random-page"
            onPress={handleRandomPress}
            style={({ pressed }) => [
              styles.randomBtn,
              {
                backgroundColor: colors.bannerButton,
                opacity: pressed ? 0.85 : 1,
                transform: [{ scale: pressed ? 0.97 : 1 }],
              },
            ]}
          >
            <Feather name="shuffle" size={15} color={colors.bannerText} />
            <Text style={[styles.randomText, { color: colors.bannerText }]}>Random</Text>
          </Pressable>
        ) : null}
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  banner: {
    width: "100%",
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  scrim: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(6, 16, 20, 0.56)",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logo: {
    width: 48,
    height: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.4,
    textShadowColor: "rgba(4, 12, 16, 0.85)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  subtitle: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    opacity: 0.86,
    marginTop: -2,
  },
  randomBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  randomText: {
    fontSize: 13,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
});
