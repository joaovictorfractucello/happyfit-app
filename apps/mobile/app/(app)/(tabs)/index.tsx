import { useRouter } from "expo-router";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAccount } from "../../../src/features/auth/account";
import { describeError } from "../../../src/features/auth/auth-api";
import { useDay, useLevels } from "../../../src/features/day/day-api";
import { useToday } from "../../../src/features/day/today";
import { useHatched } from "../../../src/features/hatch/hatch-store";
import { CaloriesBlock } from "../../../src/features/home/CaloriesBlock";
import { HomeHeader, TOP_BAR_HEIGHT } from "../../../src/features/home/HomeHeader";
import { Stroke } from "../../../src/features/home/HomeIcons";
import { HomeScenery } from "../../../src/features/home/HomeScenery";
import { LevelRing } from "../../../src/features/home/LevelRing";
import { MacroList } from "../../../src/features/home/MacroList";
import { MealList } from "../../../src/features/home/MealList";
import { PillarList } from "../../../src/features/home/PillarList";
import { ComingSoon, type SoonTopic } from "../../../src/features/home/ComingSoon";
import { useLevelUp } from "../../../src/features/level-up/useLevelUp";
import { useDeleteMeal } from "../../../src/features/meals/meals-api";
import { useMealsSaved } from "../../../src/features/meals/meals-saved";
import { BottomSheet } from "../../../src/ui/BottomSheet";
import { Button } from "../../../src/ui/Button";
import { colors, fonts, spacing } from "../../../src/ui/theme";
import { useHideTabDock } from "../../../src/ui/useHideTabDock";

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);
  const trackScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });
  const account = useAccount();
  const hatched = useHatched(account.data?.id);
  const eggOffered = useRef(false);

  const date = useToday();
  const mealsSaved = useMealsSaved();
  const day = useDay(date);
  const levels = useLevels();
  const deleteMeal = useDeleteMeal(date);
  const [refreshing, setRefreshing] = useState(false);
  const [soonTopic, setSoonTopic] = useState<SoonTopic>("streak");
  const [soonOpen, setSoonOpen] = useState(false);

  const hideTabDock = useHideTabDock();
  useLayoutEffect(() => hideTabDock(soonOpen), [hideTabDock, soonOpen]);

  useEffect(() => {
    if (hatched.data !== false || !account.data || eggOffered.current) return;
    eggOffered.current = true;
    router.push(account.data.goalsAreGeneric ? "/goals" : "/hatch");
  }, [account.data, hatched.data, router]);

  useLevelUp(hatched.data === true && !soonOpen);

  function openSoon(topic: SoonTopic) {
    setSoonTopic(topic);
    setSoonOpen(true);
  }

  async function refresh() {
    setRefreshing(true);
    await Promise.all([day.refetch(), levels.refetch()]);
    setRefreshing(false);
  }

  return (
    <View style={styles.root}>
      <Animated.ScrollView
        onScroll={trackScroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + TOP_BAR_HEIGHT + spacing.md },
        ]}
        refreshControl={
          <RefreshControl
            progressViewOffset={insets.top + TOP_BAR_HEIGHT}
            refreshing={refreshing}
            onRefresh={() => void refresh()}
            colors={[colors.onBrand]}
            progressBackgroundColor={colors.brand}
          />
        }
      >
        <HomeScenery />

        <Rise order={1}>
          <LevelRing levels={levels.data} reactionKey={mealsSaved} />
        </Rise>

        {account.data?.goalsAreGeneric ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/goals")}
            style={({ pressed }) => [styles.invite, pressed && styles.pressed]}
          >
            <View style={styles.inviteText}>
              <Text style={styles.inviteTitle}>Personalize suas metas</Text>
              <Text style={styles.inviteBody}>Leva 1 minuto. Hoje usamos metas genéricas.</Text>
            </View>
            <Stroke name="next" color={colors.brand} />
          </Pressable>
        ) : null}

        {day.data ? (
          <View style={[styles.day, day.isPlaceholderData && styles.dimmed]}>
            <Rise order={2}>
              <CaloriesBlock kcal={day.data.totals.kcal} goal={day.data.goals.kcal} />
            </Rise>
            <Rise order={3}>
              <PillarList day={day.data} levels={levels.data} />
            </Rise>
            <Rise order={4}>
              <MacroList day={day.data} />
            </Rise>
            <Rise order={5}>
              <MealList meals={day.data.meals} onDelete={(mealId) => deleteMeal.mutate(mealId)} />
            </Rise>
            {deleteMeal.isError ? (
              <Text style={styles.deleteFailed} accessibilityLiveRegion="polite">
                Não consegui apagar. Verifique a internet e tente de novo.
              </Text>
            ) : null}
          </View>
        ) : day.isError ? (
          <View style={styles.problem}>
            <Text style={styles.problemText}>{describeError(day.error)}</Text>
            <Button label="Tentar de novo" onPress={() => void day.refetch()} />
          </View>
        ) : (
          <ActivityIndicator color={colors.brand} style={styles.spinner} />
        )}
      </Animated.ScrollView>
      <View style={[styles.topBar, { top: insets.top }]} pointerEvents="box-none">
        <HomeHeader
          name={account.data?.name ?? ""}
          today={date}
          scrollY={scrollY}
          onOpenProfile={() => router.push("/profile")}
          onOpenSoon={openSoon}
        />
      </View>
      <BottomSheet open={soonOpen} onClose={() => setSoonOpen(false)}>
        <ComingSoon topic={soonTopic} onClose={() => setSoonOpen(false)} />
      </BottomSheet>
    </View>
  );
}

function Rise({ order, children }: { order: number; children: ReactNode }) {
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(order, 4) * 50).duration(420)}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "transparent" },
  content: {
    paddingHorizontal: spacing.lg - 4,
    paddingBottom: spacing.xl,
    gap: 28,
  },
  topBar: { position: "absolute", left: 0, right: 0 },
  day: { gap: 28 },
  dimmed: { opacity: 0.5 },
  invite: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  inviteText: { flex: 1, gap: 2 },
  inviteTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.brand },
  inviteBody: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
  pressed: { opacity: 0.6 },
  problem: { gap: spacing.md, paddingVertical: spacing.lg },
  problemText: { fontFamily: fonts.medium, fontSize: 16, color: colors.text, textAlign: "center" },
  deleteFailed: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.danger,
    textAlign: "center",
  },
  spinner: { paddingVertical: spacing.xl },
});
