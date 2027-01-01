import { Redirect, useRouter } from "expo-router";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { describeError } from "../../../src/features/auth/auth-api";
import { useDay, useLevels, useUpdateDay } from "../../../src/features/day/day-api";
import { usePastDay } from "../../../src/features/day/past-day";
import { CaloriesBlock } from "../../../src/features/home/CaloriesBlock";
import { MacroList } from "../../../src/features/home/MacroList";
import { MealList } from "../../../src/features/home/MealList";
import { PillarList } from "../../../src/features/home/PillarList";
import { PastNight } from "../../../src/features/day/PastNight";
import { WaterCard } from "../../../src/features/day/WaterCard";
import { useDeleteMeal } from "../../../src/features/meals/meals-api";
import { Button } from "../../../src/ui/Button";
import { ScreenHeader } from "../../../src/ui/ScreenHeader";
import { SnowBackdrop } from "../../../src/ui/SnowBackdrop";
import { useKeyboardHeight } from "../../../src/ui/useKeyboardHeight";
import { colors, fonts, spacing } from "../../../src/ui/theme";

export default function PastDayScreen() {
  const pastDay = usePastDay();
  if (!pastDay) return <Redirect href="/progress" />;
  return <PastDay {...pastDay} />;
}

type PastDayProps = { date: string; title: string; subtitle: string; editable: boolean };

function PastDay({ date, title, subtitle, editable }: PastDayProps) {
  const router = useRouter();
  const day = useDay(date);
  const levels = useLevels();
  const updateDay = useUpdateDay(date);
  const deleteMeal = useDeleteMeal(date);
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();
  const aboveKeyboard = useAnimatedStyle(() => ({
    paddingBottom: Math.max(keyboardHeight.value - insets.bottom, 0),
  }));

  return (
    <View style={styles.root}>
      <SnowBackdrop />
      <SafeAreaView edges={["top", "bottom"]} style={styles.root}>
        <Animated.View style={[styles.root, aboveKeyboard]}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >
            <ScreenHeader
              title={title}
              eyebrow={subtitle}
              back={{ label: "Evolução", onPress: () => router.dismissTo("/progress") }}
            />
            {day.data ? (
              <>
                {editable ? null : (
                  <Text style={styles.notice}>
                    Só dá para mudar os últimos 7 dias. Este é só para ver.
                  </Text>
                )}
                <CaloriesBlock kcal={day.data.totals.kcal} goal={day.data.goals.kcal} />
                <PillarList day={day.data} levels={levels.data} />
                <MacroList day={day.data} />
                <MealList
                  meals={day.data.meals}
                  onDelete={editable ? (mealId) => deleteMeal.mutate(mealId) : undefined}
                />
                {editable ? (
                  <>
                    <Button
                      label="Adicionar refeição"
                      onPress={() =>
                        router.push({ pathname: "/day/[date]/meal", params: { date } })
                      }
                    />
                    <WaterCard
                      day={day.data}
                      onChange={(changes) => updateDay.mutate(changes)}
                      saveFailed={updateDay.isError || deleteMeal.isError}
                    />
                    <PastNight
                      key={date}
                      day={day.data}
                      onRegister={(times) => updateDay.mutate(times)}
                    />
                  </>
                ) : null}
              </>
            ) : day.isError ? (
              <>
                <Text style={styles.problem}>{describeError(day.error)}</Text>
                <Button label="Tentar de novo" onPress={() => void day.refetch()} />
              </>
            ) : (
              <ActivityIndicator color={colors.brand} style={styles.spinner} />
            )}
          </ScrollView>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: 28,
  },
  notice: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted, paddingHorizontal: 4 },
  problem: { fontFamily: fonts.medium, fontSize: 16, color: colors.text, textAlign: "center" },
  spinner: { paddingVertical: spacing.xl },
});
