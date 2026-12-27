import { Image } from "expo-image";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import coin from "../../../assets/coin/paw.webp";
import { Avatar } from "../../ui/Avatar";
import { colors, fonts, radius, spacing } from "../../ui/theme";
import { formatCalendarDay, formatInteger } from "../day/format";
import type { SoonTopic } from "./ComingSoon";
import { Glyph } from "./HomeIcons";

const FLAME_SIZE = 26;
const COIN_SIZE = 32;
const AVATAR_SIZE = 46;
export const TOP_BAR_HEIGHT = spacing.md + AVATAR_SIZE + spacing.sm;
const STREAK_DAYS = 0;
const COINS = 0;
const GREETING_FADE_DISTANCE = 40;

type HomeHeaderProps = {
  name: string;
  today: string;
  scrollY: SharedValue<number>;
  onOpenProfile: () => void;
  onOpenSoon: (topic: SoonTopic) => void;
};

export function HomeHeader({ name, today, scrollY, onOpenProfile, onOpenSoon }: HomeHeaderProps) {
  const firstName = name.trim().split(/\s+/)[0];
  const greetingFade = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 - scrollY.value / GREETING_FADE_DISTANCE),
  }));
  return (
    <View style={styles.bar} pointerEvents="box-none">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Abrir perfil"
        onPress={onOpenProfile}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Avatar size={AVATAR_SIZE} />
      </Pressable>
      <Animated.View style={[styles.greetingBlock, greetingFade]} pointerEvents="none">
        <Text style={styles.greeting} numberOfLines={1} accessibilityRole="header">
          {firstName ? `Olá, ${firstName}` : "Olá"}
        </Text>
        <Text style={styles.date} numberOfLines={1}>
          {formatCalendarDay(today)}
        </Text>
      </Animated.View>
      <RewardPill
        label="Sequência diária, em breve"
        value={STREAK_DAYS}
        onPress={() => onOpenSoon("streak")}
      >
        <Glyph name="flame" color={colors.food} size={FLAME_SIZE} />
      </RewardPill>
      <RewardPill label="Moedas, em breve" value={COINS} onPress={() => onOpenSoon("coins")}>
        <Image source={coin} style={styles.coin} />
      </RewardPill>
    </View>
  );
}

type RewardPillProps = { label: string; value: number; onPress: () => void; children: ReactNode };

function RewardPill({ label, value, onPress, children }: RewardPillProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      onPress={onPress}
      style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
    >
      {children}
      <Text style={styles.value} maxFontSizeMultiplier={1.1}>
        {formatInteger(value)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  greetingBlock: { flex: 1 },
  date: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.text, opacity: 0.85 },
  greeting: { fontFamily: fonts.extraBold, fontSize: 17, color: colors.text, letterSpacing: -0.3 },
  pill: {
    height: AVATAR_SIZE,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingLeft: 8,
    paddingRight: 14,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  coin: { width: COIN_SIZE, height: COIN_SIZE },
  value: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  pressed: { transform: [{ scale: 0.96 }] },
});
