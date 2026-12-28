import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  RegisterSwitch,
  RegisterSwitchSpace,
  type RegisterMode,
} from "../../../src/features/day/RegisterSwitch";
import { RoutineToday } from "../../../src/features/day/RoutineToday";
import { SleepToday } from "../../../src/features/day/SleepToday";
import { useToday } from "../../../src/features/day/today";
import { markMealSaved } from "../../../src/features/meals/meals-saved";
import { RegisterMeal } from "../../../src/features/meals/RegisterMeal";
import { tabDockHeight } from "../../../src/ui/TabBar";
import { spacing } from "../../../src/ui/theme";
import { useHideTabDock } from "../../../src/ui/useHideTabDock";

export default function RegisterScreen() {
  const router = useRouter();
  const hideTabDock = useHideTabDock();
  const insets = useSafeAreaInsets();
  const today = useToday();
  const [mode, setMode] = useState<RegisterMode>("meal");
  const [mealAllowsSwitch, setMealAllowsSwitch] = useState(true);
  const switchHidden = mode === "meal" && !mealAllowsSwitch;

  return (
    <View style={styles.root}>
      {/* Water stays mounted under the camera so it is already laid out when revealed. */}
      <View
        style={[StyleSheet.absoluteFill, mode !== "water" && styles.covered]}
        pointerEvents={mode === "water" ? "auto" : "none"}
        importantForAccessibility={mode === "water" ? "auto" : "no-hide-descendants"}
      >
        <RoutineToday date={today} active={mode === "water"} switcher={<RegisterSwitchSpace />} />
      </View>
      {mode === "sleep" ? (
        <View style={StyleSheet.absoluteFill}>
          <SleepToday date={today} switcher={<RegisterSwitchSpace />} />
        </View>
      ) : null}
      {mode === "meal" ? (
        <RegisterMeal
          date={today}
          switcher={<RegisterSwitchSpace />}
          onSwitcherAllowed={setMealAllowsSwitch}
          tabDock={{ height: tabDockHeight(insets), onHide: hideTabDock }}
          onSaved={() => {
            markMealSaved();
            router.navigate("/");
          }}
        />
      ) : null}
      <View
        style={[styles.switch, { top: insets.top + spacing.md }, switchHidden && styles.hidden]}
      >
        <RegisterSwitch mode={mode} onChange={setMode} />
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
