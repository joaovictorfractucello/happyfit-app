import { addDays, MIN_SLEEP_HOURS, sleepHoursBetween } from "@happyfit/shared";
import * as Haptics from "expo-haptics";
import { useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
} from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../../ui/Button";
import { StepPressable } from "../../ui/StepPressable";
import { colors, fonts, spacing } from "../../ui/theme";
import { describeError } from "../auth/auth-api";
import { useDay, useRecordedDays, useUpdateDay, type Day, type RecordedDay } from "./day-api";
import { formatHours } from "./format";
import { GoalReward, useXpBeforeToday } from "./GoalReward";
import { SleepDial, type SleepTimes } from "./SleepDial";
import { NightSky, SleepingPenguin, VictorySky } from "./SleepScene";
import { SleepTimeCards } from "./SleepTimeCards";
import { useVictory } from "./useVictory";
import { clamp } from "./victory-moment";
import { VictoryTitle } from "./VictoryTitle";

const USUAL_TIMES: SleepTimes = { bedMinutes: 23 * 60, wakeMinutes: 7 * 60 };
const LOOK_BACK_DAYS = 7;
const LARGEST_DIAL = 320;
const SMALLEST_DIAL = 200;

function savedTimes(night: Day | RecordedDay | undefined): SleepTimes | undefined {
  if (night?.bedMinutes == null || night.wakeMinutes == null) return undefined;
  return { bedMinutes: night.bedMinutes, wakeMinutes: night.wakeMinutes };
}

export function SleepToday({ date, switcher }: { date: string; switcher: ReactNode }) {
  const insets = useSafeAreaInsets();
  const day = useDay(date);
  const recent = useRecordedDays(addDays(date, -LOOK_BACK_DAYS), addDays(date, -1));
  const [picked, setPicked] = useState<SleepTimes>();

  const lastNight = savedTimes(recent.data?.findLast((night) => savedTimes(night)));
  const times = picked ?? savedTimes(day.data) ?? lastNight ?? USUAL_TIMES;
  const hours = sleepHoursBetween(times.bedMinutes, times.wakeMinutes);

  const header = <View style={{ paddingTop: insets.top + spacing.md }}>{switcher}</View>;

  return (
    <View style={styles.root}>
      <NightSky bright={hours >= MIN_SLEEP_HOURS} />
      {day.data && !recent.isPending ? (
        <SleepNight
          header={header}
          date={date}
          day={day.data}
          times={times}
          hours={hours}
          onPick={setPicked}
        />
      ) : (
        <View style={styles.content}>
          {header}
          {day.isError ? (
            <View style={styles.status}>
              <Text style={styles.problem}>{describeError(day.error)}</Text>
              <Button label="Tentar de novo" onPress={() => void day.refetch()} />
            </View>
          ) : (
            <ActivityIndicator color={colors.sleep} style={styles.status} />
          )}
        </View>
      )}
    </View>
  );
}

type SleepNightProps = {
  header: ReactNode;
  date: string;
  day: Day;
  times: SleepTimes;
  hours: number;
  onPick: (times: SleepTimes) => void;
};

// Mounts only with the day loaded, so a night already saved does not replay the celebration.
function SleepNight({ header, date, day, times, hours, onPick }: SleepNightProps) {
  const { width } = useWindowDimensions();
  const updateDay = useUpdateDay(date);
  const [editing, setEditing] = useState(false);
  const [dialRoom, setDialRoom] = useState(0);
  const xpBefore = useXpBeforeToday(day, "sleep");

  const saved = savedTimes(day);
  const unchanged =
    saved?.bedMinutes === times.bedMinutes && saved.wakeMinutes === times.wakeMinutes;
  const full = !editing && (day.sleepHours ?? 0) >= MIN_SLEEP_HOURS;
  const victory = useVictory(full);
  const { release } = victory;
  const dialSize = Math.max(
    Math.min(dialRoom, width - spacing.lg * 2, LARGEST_DIAL),
    SMALLEST_DIAL,
  );

  const formStyle = useAnimatedStyle(() => ({
    opacity: 1 - clamp(release.value),
    transform: [{ scale: 1 - clamp(release.value) * 0.3 }],
  }));
  const victoryStyle = useAnimatedStyle(() => ({ opacity: clamp(release.value) }));

  function register() {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateDay.mutate(times);
    setEditing(false);
  }

  const measureDial = ({ nativeEvent }: LayoutChangeEvent) =>
    setDialRoom(nativeEvent.layout.height);

  return (
    <View style={styles.night}>
      {full ? <VictorySky release={release} /> : null}
      <View style={styles.content}>
        {header}
        <View style={styles.stage}>
          <Animated.View
            style={[styles.form, formStyle]}
            pointerEvents={full ? "none" : "auto"}
            importantForAccessibility={full ? "no-hide-descendants" : "auto"}
          >
            <Text style={styles.question}>Como foi a noite?</Text>
            <View style={styles.dial} onLayout={measureDial}>
              {dialRoom > 0 ? (
                <SleepDial
                  size={dialSize}
                  times={times}
                  hours={hours}
                  goalReached={hours >= MIN_SLEEP_HOURS}
                  onChange={onPick}
                />
              ) : null}
            </View>
            <SleepTimeCards times={times} onChange={onPick} />
            {updateDay.isError ? (
              <Text style={styles.saveError} accessibilityLiveRegion="polite">
                {describeError(updateDay.error)}
              </Text>
            ) : null}
            <SleepButton
              label={unchanged ? "Noite registrada" : "Registrar noite"}
              disabled={unchanged}
              onPress={register}
            />
          </Animated.View>

          {full ? (
            <Animated.View style={[styles.victory, victoryStyle]}>
              <VictoryTitle text="Noite completa!" {...victory} />
              <Text
                style={styles.slept}
                accessibilityLabel={`${formatHours(day.sleepHours ?? 0)} de sono`}
              >
                {formatHours(day.sleepHours ?? 0)}
              </Text>
              <View style={styles.penguin}>
                <SleepingPenguin {...victory} />
              </View>
              {xpBefore !== undefined ? (
                <GoalReward pillar="sleep" xpBefore={xpBefore} {...victory} />
              ) : null}
              <SleepButton label="Ajustar horários" onPress={() => setEditing(true)} />
            </Animated.View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

type SleepButtonProps = { label: string; onPress: () => void; disabled?: boolean };

function SleepButton({ label, onPress, disabled = false }: SleepButtonProps) {
  return (
    <StepPressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      stepColor="#6B4FC0"
      style={disabled && styles.disabled}
      faceStyle={styles.button}
    >
      <Text style={styles.buttonLabel}>{label}</Text>
    </StepPressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: "hidden", backgroundColor: colors.background },
  night: { flex: 1 },
  content: { flex: 1, paddingHorizontal: spacing.lg - 4, paddingBottom: spacing.md },
  status: { flex: 1, justifyContent: "center", gap: spacing.md },
  problem: { fontFamily: fonts.medium, fontSize: 16, color: colors.text, textAlign: "center" },
  stage: { flex: 1 },
  form: { flex: 1, gap: spacing.md },
  question: {
    marginTop: spacing.md,
    fontFamily: fonts.extraBold,
    fontSize: 24,
    textAlign: "center",
    color: colors.text,
  },
  dial: { flex: 1, alignItems: "center", justifyContent: "center" },
  saveError: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    textAlign: "center",
    color: colors.danger,
  },
  button: { height: 60, backgroundColor: colors.sleep },
  buttonLabel: { fontFamily: fonts.extraBold, fontSize: 20, color: "#150F2B" },
  disabled: { opacity: 0.5 },
  victory: { ...StyleSheet.absoluteFill, gap: spacing.sm, paddingTop: spacing.md },
  slept: {
    fontFamily: fonts.extraBold,
    fontSize: 56,
    letterSpacing: -2,
    textAlign: "center",
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  penguin: { flex: 1 },
});
