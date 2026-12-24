import { useRouter } from "expo-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAccount } from "../../../src/features/auth/account";
import { describeError } from "../../../src/features/auth/auth-api";
import {
  useDay,
  useLevels,
  useUpdateDay,
  type DayChanges,
} from "../../../src/features/day/day-api";
import { DayHeader } from "../../../src/features/day/DayHeader";
import { useSelectedDay } from "../../../src/features/day/selected-day";
import { useHatched } from "../../../src/features/hatch/hatch-store";
import { CaloriesBlock } from "../../../src/features/home/CaloriesBlock";
import { Stroke } from "../../../src/features/home/HomeIcons";
import { LevelRing } from "../../../src/features/home/LevelRing";
import { MacroList } from "../../../src/features/home/MacroList";
import { MealList } from "../../../src/features/home/MealList";
import { PillarList } from "../../../src/features/home/PillarList";
import { WaterRoutineCard } from "../../../src/features/home/WaterRoutineCard";
import { useDeleteMeal } from "../../../src/features/meals/meals-api";
import { Button } from "../../../src/ui/Button";
import { SnowBackdrop } from "../../../src/ui/SnowBackdrop";
import { colors, fonts, spacing } from "../../../src/ui/theme";

export default function HomeScreen() {
  const router = useRouter();
  const account = useAccount();
  const hatched = useHatched(account.data?.id);
  const eggOffered = useRef(false);

  const { date, mealsSaved } = useSelectedDay();
  const day = useDay(date);
  const levels = useLevels();
  const updateDay = useUpdateDay(date);
  const deleteMeal = useDeleteMeal(date);
  const [reactionKey, setReactionKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (hatched.data !== false || !account.data || eggOffered.current) return;
    eggOffered.current = true;
    router.push(account.data.goalsAreGeneric ? "/goals" : "/hatch");
  }, [account.data, hatched.data, router]);

  const { reset: resetUpdateDay } = updateDay;
  useEffect(() => resetUpdateDay(), [date, resetUpdateDay]);

  function changeDay(changes: DayChanges) {
    setReactionKey((key) => key + 1);
    updateDay.mutate(changes);
  }

  async function refresh() {
    setRefreshing(true);
    await Promise.all([day.refetch(), levels.refetch()]);
    setRefreshing(false);
  }

  return (
    <View style={styles.root}>
      <SnowBackdrop />
      <SafeAreaView edges={["top"]} style={styles.root}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void refresh()}
              colors={[colors.onBrand]}
              progressBackgroundColor={colors.brand}
            />
          }
        >
          <Rise order={0}>
            <DayHeader title="Início" />
          </Rise>

          <Rise order={1}>
            <LevelRing levels={levels.data} reactionKey={reactionKey + mealsSaved} />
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
              <Rise order={6}>
                <WaterRoutineCard
                  day={day.data}
                  onChange={changeDay}
                  saveFailed={updateDay.isError || deleteMeal.isError}
                />
              </Rise>
            </View>
          ) : day.isError ? (
            <View style={styles.problem}>
              <Text style={styles.problemText}>{describeError(day.error)}</Text>
              <Button label="Tentar de novo" onPress={() => void day.refetch()} />
            </View>
          ) : (
            <ActivityIndicator color={colors.brand} style={styles.spinner} />
          )}
        </ScrollView>
      </SafeAreaView>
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
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: 28,
  },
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
  spinner: { paddingVertical: spacing.xl },
});
