import { useIsFocused, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { BackHandler, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDay } from "../../../src/features/day/day-api";
import { useXpBeforeToday } from "../../../src/features/day/GoalReward";
import { SleepVictory } from "../../../src/features/day/SleepVictory";
import { useDailyVictory } from "../../../src/features/day/useDailyVictory";
import type { VictoryPillar } from "../../../src/features/day/victory-seen";
import { WaterVictory } from "../../../src/features/day/WaterVictory";
import { FoodVictory } from "../../../src/features/day/FoodVictory";
import {
  RegisterSwitch,
  RegisterSwitchSpace,
  isRegisterMode,
  type RegisterMode,
} from "../../../src/features/day/RegisterSwitch";
import { RoutineToday } from "../../../src/features/day/RoutineToday";
import { SleepToday } from "../../../src/features/day/SleepToday";
import { useToday } from "../../../src/features/day/today";
import { useLevelUp } from "../../../src/features/level-up/useLevelUp";
import { markMealSaved } from "../../../src/features/meals/meals-saved";
import { RegisterMeal } from "../../../src/features/meals/RegisterMeal";
import { tabDockHeight } from "../../../src/ui/TabBar";
import { spacing } from "../../../src/ui/theme";
import { useHideTabDock } from "../../../src/ui/useHideTabDock";

const PILLARS: Record<RegisterMode, VictoryPillar> = {
  meal: "food",
  water: "water",
  sleep: "sleep",
};

// The victory stays behind until the level-up screen has faded in over it.
const LEVEL_UP_COVERS_MS = 600;

export default function RegisterScreen() {
  const router = useRouter();
  const hideTabDock = useHideTabDock();
  const insets = useSafeAreaInsets();
  const today = useToday();
  const { mode: requestedMode } = useLocalSearchParams<{ mode?: string }>();
  const [mode, setMode] = useState<RegisterMode>("meal");
  const [mealAllowsSwitch, setMealAllowsSwitch] = useState(true);
  const focused = useIsFocused();
  const { data: day } = useDay(today);
  const [victoryPrepared, setVictoryPrepared] = useState(false);
  const [leaving, setLeaving] = useState(false);
  // Never takes the screen mid-registration, or the saved plate would lose its callback.
  const onScreen = focused && (mode !== "meal" || mealAllowsSwitch) ? PILLARS[mode] : undefined;
  const victory = useDailyVictory(today, day, onScreen);
  const { celebrating, close } = victory;
  const openLevelUp = useLevelUp(Boolean(onScreen) && !celebrating);
  const foodXpBefore = useXpBeforeToday(day, "food");
  const waterXpBefore = useXpBeforeToday(day, "water");
  const sleepXpBefore = useXpBeforeToday(day, "sleep");
  const switchHidden = Boolean(celebrating) || (mode === "meal" && !mealAllowsSwitch);

  const followMeal = useCallback((allowsSwitch: boolean) => {
    setMealAllowsSwitch(allowsSwitch);
    if (!allowsSwitch) setVictoryPrepared(true);
  }, []);

  useLayoutEffect(() => {
    if (!celebrating) return;
    hideTabDock(true);
    return () => hideTabDock(false);
  }, [celebrating, hideTabDock]);

  function closeVictory() {
    setLeaving(false);
    setVictoryPrepared(false);
    close();
  }

  function leaveVictory() {
    if (leaving) return;
    if (openLevelUp()) setLeaving(true);
    else closeVictory();
  }

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(closeVictory, LEVEL_UP_COVERS_MS);
    return () => clearTimeout(timer);
  });

  useEffect(() => {
    if (!focused || !celebrating) return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      leaveVictory();
      return true;
    });
    return () => subscription.remove();
  }, [focused, celebrating, leaveVictory]);

  function finishMeal() {
    const celebrates = victory.isAboutToCelebrate("food");
    setMealAllowsSwitch(true);
    markMealSaved();
    if (!celebrates) router.navigate("/");
  }

  function changeMode(next: RegisterMode) {
    setVictoryPrepared(false);
    setMode(next);
  }

  useEffect(() => {
    if (!requestedMode) return;
    router.setParams({ mode: undefined });
    if (isRegisterMode(requestedMode) && !switchHidden) changeMode(requestedMode);
  }, [requestedMode, router, switchHidden]);

  return (
    <View style={styles.root}>
      {/* Water stays mounted under the camera so it is already laid out when revealed. */}
      <View
        style={[StyleSheet.absoluteFill, mode !== "water" && styles.covered]}
        pointerEvents={mode === "water" ? "auto" : "none"}
        importantForAccessibility={mode === "water" ? "auto" : "no-hide-descendants"}
      >
        <RoutineToday
          date={today}
          active={mode === "water" && !celebrating}
          switcher={<RegisterSwitchSpace />}
        />
      </View>
      {mode === "sleep" ? (
        <View style={StyleSheet.absoluteFill}>
          <SleepToday date={today} switcher={<RegisterSwitchSpace />} />
        </View>
      ) : null}
      {mode === "meal" && celebrating !== "food" ? (
        <RegisterMeal
          date={today}
          switcher={<RegisterSwitchSpace />}
          onSwitcherAllowed={followMeal}
          tabDock={{ height: tabDockHeight(insets), onHide: hideTabDock }}
          onSaved={finishMeal}
        />
      ) : null}
      {day && (celebrating === "food" || (mode === "meal" && victoryPrepared)) ? (
        <FoodVictory
          day={day}
          visible={celebrating === "food"}
          xpBefore={foodXpBefore}
          onLeave={leaveVictory}
        />
      ) : null}
      {day && celebrating === "water" ? (
        <WaterVictory day={day} xpBefore={waterXpBefore} onLeave={leaveVictory} />
      ) : null}
      {day && celebrating === "sleep" ? (
        <SleepVictory day={day} xpBefore={sleepXpBefore} onLeave={leaveVictory} />
      ) : null}
      <View
        style={[styles.switch, { top: insets.top + spacing.md }, switchHidden && styles.hidden]}
      >
        <RegisterSwitch mode={mode} onChange={changeMode} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  switch: { position: "absolute", left: spacing.lg - 4, right: spacing.lg - 4 },
  covered: { opacity: 0 },
  hidden: { display: "none" },
});
