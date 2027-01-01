import * as Haptics from "expo-haptics";
import { useRef, useState } from "react";
import { PanResponder, StyleSheet, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { colors, fonts } from "../../ui/theme";
import { DAY_MINUTES, minutesAt, pointAt, snapMinutes, type Point } from "./dial-geometry";
import { formatHoursAndMinutes } from "./format";
import { SleepDialFace } from "./SleepDialFace";
import { SleepMarker } from "./SleepMarker";

export const SLEEP_STEP_MINUTES = 15;
const DRAG_STEP_MINUTES = 5;
const RING = 32;
const HANDLE = 25;
const MARKER_SIZE = 28;
const TOUCH_REACH = 44;
const SMALLEST_HOURS = 30;
const LARGEST_HOURS = 46;
const HOURS_SHARE = 0.42;
const HANDLES = ["bedMinutes", "wakeMinutes"] as const;

export type SleepTimes = { bedMinutes: number; wakeMinutes: number };

export function shiftTime(minutes: number, steps: number) {
  return (minutes + steps * SLEEP_STEP_MINUTES + DAY_MINUTES) % DAY_MINUTES;
}

type SleepDialProps = {
  size: number;
  times: SleepTimes;
  hours: number;
  goalReached: boolean;
  onChange: (times: SleepTimes) => void;
};

type Drag = {
  time: keyof SleepTimes;
  start: Point;
  minutesFromFinger: number;
  sentMinutes: number;
};

export function SleepDial({ size, times, hours, goalReached, onChange }: SleepDialProps) {
  const center = size / 2;
  const radius = center - HANDLE - 2;
  const inner = radius - RING / 2;
  const hoursSize = Math.min(Math.max(inner * HOURS_SHARE, SMALLEST_HOURS), LARGEST_HOURS);
  const [held, setHeld] = useState<keyof SleepTimes>();
  const drag = useRef<Drag>(undefined);
  const latest = useRef({ times, center, radius, onChange });
  latest.current = { times, center, radius, onChange };

  function handleUnder(finger: Point) {
    const dial = latest.current;
    const [nearest] = HANDLES.map((time) => {
      const handle = pointAt(dial.times[time], dial.radius, dial.center);
      return { time, distance: Math.hypot(finger.x - handle.x, finger.y - handle.y) };
    }).sort((first, second) => first.distance - second.distance);
    return nearest && nearest.distance <= TOUCH_REACH ? nearest.time : undefined;
  }

  function grab(start: Point) {
    const time = handleUnder(start);
    if (!time) return;
    const dial = latest.current;
    const minutesFromFinger = dial.times[time] - minutesAt(start, dial.center);
    drag.current = { time, start, minutesFromFinger, sentMinutes: dial.times[time] };
    setHeld(time);
  }

  function follow(dx: number, dy: number) {
    if (!drag.current) return;
    const { time, start, minutesFromFinger } = drag.current;
    const dial = latest.current;
    const finger = { x: start.x + dx, y: start.y + dy };
    const minutes = snapMinutes(
      minutesAt(finger, dial.center) + minutesFromFinger,
      DRAG_STEP_MINUTES,
    );
    const next = { ...dial.times, [time]: minutes };
    if (minutes === drag.current.sentMinutes || next.bedMinutes === next.wakeMinutes) return;
    drag.current.sentMinutes = minutes;
    void Haptics.selectionAsync();
    dial.onChange(next);
  }

  function drop() {
    drag.current = undefined;
    setHeld(undefined);
  }

  // One instance for the whole life of the dial: a new one per render forgets how far the finger went.
  const [panResponder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: ({ nativeEvent }) =>
        handleUnder({ x: nativeEvent.locationX, y: nativeEvent.locationY }) !== undefined,
      // Keeps the tab pager from taking the drag as a swipe to the next tab.
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: ({ nativeEvent }) =>
        grab({ x: nativeEvent.locationX, y: nativeEvent.locationY }),
      onPanResponderMove: (_, { dx, dy }) => follow(dx, dy),
      onPanResponderRelease: drop,
      onPanResponderTerminate: drop,
    }),
  );

  const slept = (times.wakeMinutes - times.bedMinutes + DAY_MINUTES) % DAY_MINUTES;

  function arcAt(arcRadius: number) {
    const from = pointAt(times.bedMinutes, arcRadius, center);
    const to = pointAt(times.wakeMinutes, arcRadius, center);
    const largeArc = slept > DAY_MINUTES / 2 ? 1 : 0;
    return `M ${from.x} ${from.y} A ${arcRadius} ${arcRadius} 0 ${largeArc} 1 ${to.x} ${to.y}`;
  }

  return (
    <View style={{ width: size, height: size }} {...panResponder.panHandlers}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <SleepDialFace size={size} radius={radius} ring={RING} />
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Path
            d={arcAt(radius)}
            stroke={goalReached ? colors.sleep : "#6B5B9E"}
            strokeWidth={RING}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d={arcAt(radius + RING / 2 - 8)}
            stroke={goalReached ? "#C9B6FF" : "#8274B5"}
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
        {HANDLES.map((time) => {
          const { x, y } = pointAt(times[time], radius, center);
          return (
            <Animated.View
              key={time}
              style={[
                styles.handle,
                { left: x - HANDLE, top: y - HANDLE },
                time === "bedMinutes" ? styles.bed : styles.wake,
                held === time && styles.held,
              ]}
            >
              <SleepMarker time={time} size={MARKER_SIZE} />
            </Animated.View>
          );
        })}
        <View style={[StyleSheet.absoluteFill, styles.middle]}>
          <Text style={[styles.hours, { fontSize: hoursSize }]}>
            {formatHoursAndMinutes(hours)}
          </Text>
          <Text style={styles.verdict}>{goalReached ? "meta batida" : "de sono"}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  handle: {
    position: "absolute",
    width: HANDLE * 2,
    height: HANDLE * 2,
    borderRadius: HANDLE,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#3A2C75",
    boxShadow: "0px 4px 0px #120B2A",
    transform: [{ scale: 1 }],
    transitionProperty: "transform",
    transitionDuration: 120,
  },
  bed: { borderColor: "#FFFFFF" },
  wake: { borderColor: "#FFD78A" },
  held: { transform: [{ scale: 1.16 }] },
  middle: { alignItems: "center", justifyContent: "center" },
  hours: {
    alignSelf: "stretch",
    textAlign: "center",
    fontFamily: fonts.extraBold,
    letterSpacing: -2,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  verdict: { fontFamily: fonts.bold, fontSize: 15, color: "#C7B8FF" },
});
