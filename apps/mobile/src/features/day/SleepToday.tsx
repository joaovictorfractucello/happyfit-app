import { addDays, SLEEP_GOAL_HOURS, sleepHoursBetween } from "@happyfit/shared";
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
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../../ui/Button";
import { colors, fonts, spacing } from "../../ui/theme";
import { describeError } from "../auth/auth-api";
import { formatTimeOfDay } from "./format";
import { useDay, useRecordedDays, useUpdateDay, type Day } from "./day-api";
import { sameTimes, savedTimes, USUAL_TIMES } from "./sleep-times";
import { PillarButton } from "./PillarButton";
import { SleepDial, type SleepTimes } from "./SleepDial";
import { NightSky } from "./SleepScene";
import { SleepTimeCards } from "./SleepTimeCards";
import { useHasTimeArrived } from "./today";

const LOOK_BACK_DAYS = 7;
const LARGEST_DIAL = 320;
const SMALLEST_DIAL = 200;

export function SleepToday({ date, switcher }: { date: string; switcher: ReactNode }) {
  const insets = useSafeAreaInsets();
  const day = useDay(date);
  const recent = useRecordedDays(addDays(date, -LOOK_BACK_DAYS), addDays(date, -1));
  const [picked, setPicked] = useState<SleepTimes>();

  const lastNight = savedTimes(recent.data?.findLast((night) => savedTimes(night)));
  const times = picked ?? savedTimes(day.data) ?? lastNight ?? USUAL_TIMES;
  const hours = sleepHoursBetween(times.bedMinutes, times.wakeMinutes);

  const sleepGoal = day.data?.goals.sleepGoalHours ?? SLEEP_GOAL_HOURS.default;

  const header = <View style={{ paddingTop: insets.top + spacing.md }}>{switcher}</View>;

  return (
    <View style={styles.root}>
      <NightSky bright={hours >= sleepGoal} />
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

function SleepNight({ header, date, day, times, hours, onPick }: SleepNightProps) {
  const { width } = useWindowDimensions();
  const updateDay = useUpdateDay(date);
  const [dialRoom, setDialRoom] = useState(0);

  const unchanged = sameTimes(savedTimes(day), times);
  const woken = useHasTimeArrived(date, times.wakeMinutes);
  const dialSize = Math.max(
    Math.min(dialRoom, width - spacing.lg * 2, LARGEST_DIAL),
    SMALLEST_DIAL,
  );

  function register() {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateDay.mutate(times);
  }

  const measureDial = ({ nativeEvent }: LayoutChangeEvent) =>
    setDialRoom(nativeEvent.layout.height);

  return (
    <View style={styles.night}>
      <View style={styles.content}>
        {header}
        <View style={styles.form}>
          <Text style={styles.question}>Como foi a noite?</Text>
          <View style={styles.dial} onLayout={measureDial}>
            {dialRoom > 0 ? (
              <SleepDial
                size={dialSize}
                times={times}
                hours={hours}
                goalReached={hours >= day.goals.sleepGoalHours}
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
          <PillarButton
            pillar="sleep"
            label={
              unchanged
                ? "Noite registrada"
                : woken
                  ? "Registrar noite"
                  : `Ainda não são ${formatTimeOfDay(times.wakeMinutes)}`
            }
            disabled={unchanged || !woken}
            onPress={register}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: "hidden", backgroundColor: colors.background },
  night: { flex: 1 },
  content: { flex: 1, paddingHorizontal: spacing.lg - 4, paddingBottom: spacing.md },
  status: { flex: 1, justifyContent: "center", gap: spacing.md },
  problem: { fontFamily: fonts.medium, fontSize: 16, color: colors.text, textAlign: "center" },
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
});
