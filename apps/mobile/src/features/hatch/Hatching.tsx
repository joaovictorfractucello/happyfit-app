import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Penguin } from "../penguin/Penguin";
import { BreakingEgg } from "./BreakingEgg";
import { ClimbingLight } from "./ClimbingLight";
import { Egg } from "./Egg";
import { EGG_CENTER_Y, EGG_SPRITE_ASPECT_RATIO } from "./egg-sprites";
import { HATCHLINGS } from "./hatchlings";
import { Centered, Light, LightImage, WHITE } from "./light";
import { Burst, DriftingParticles, OrbitingStars, RisingMotes } from "./particles";
import { RARITIES, RARITY_LOOKS, type Rarity } from "./rarity";
import { ShockRings } from "./ShockRings";
import {
  afterglow,
  BREAK_AT,
  climbedLevel,
  CLOCK_MS,
  easeOut,
  HEARTBEATS_AT,
  hop,
  NOT_YET,
  ramp,
  recoil,
  springIn,
} from "./timeline";

const REDUCED_REVEAL_MS = 150;
const NAME_AFTER_BREAK_MS = 450;
const BIRTH_DELAY_MS = 60;
const FLASH_HOLD_MS = 80;
const LEVITATION = 0.14;
const SHELL_PIECE_COUNT = 14;
const HIGHEST_LEVEL = RARITIES.length - 1;

const { Light: Soft, Medium, Heavy } = Haptics.ImpactFeedbackStyle;

type HatchingProps = {
  width: number;
  penguinSize: number;
  rarity: Rarity;
  crackStage: number;
  leftNest: boolean;
  centered: boolean;
  centerTaps: number;
  path: Rarity[];
  onEggShown: () => void;
  onHatched: () => void;
};

export function Hatching({
  width,
  penguinSize,
  rarity,
  crackStage,
  leftNest,
  centered,
  centerTaps,
  path,
  onEggShown,
  onHatched,
}: HatchingProps) {
  const reducedMotion = useReducedMotion();
  const look = RARITY_LOOKS[rarity];
  const height = width * EGG_SPRITE_ASPECT_RATIO;
  const [hatched, setHatched] = useState(false);
  const onHatchedRef = useRef(onHatched);
  onHatchedRef.current = onHatched;
  const climb = [...new Set<Rarity>(["common", ...path])];
  const climbColors = climb.map((step) => RARITY_LOOKS[step].color);
  const isSpecial = rarity !== "common";
  const levitates = look.suspense === "levitate";
  const heartbeatsAt = look.suspense === "heartbeat" ? HEARTBEATS_AT : [];
  const { suspenseMs } = look;
  const reachedRarity = centered && centerTaps === path.length;

  const clock = useSharedValue(0);
  const tapsAt = useSharedValue<number[]>([]);
  const climbsAt = useSharedValue<number[]>([]);
  const topAt = useSharedValue(NOT_YET);
  const suspenseClock = useDerivedValue(() => Math.max(0, clock.value - topAt.value));
  const openClock = useDerivedValue(() => Math.max(0, suspenseClock.value - suspenseMs));

  useEffect(() => {
    if (!centered) return;
    clock.value = withTiming(CLOCK_MS, { duration: CLOCK_MS, easing: Easing.linear });
  }, [centered, clock]);

  useEffect(() => {
    if (centerTaps === 0) return;
    const now = reducedMotion ? 0 : clock.value;
    const climbed = path[centerTaps - 1] !== (path[centerTaps - 2] ?? "common");
    tapsAt.value = [...tapsAt.value, now];
    if (climbed) climbsAt.value = [...climbsAt.value, now];
    void Haptics.impactAsync(climbed ? Heavy : Soft);
  }, [centerTaps]);

  useEffect(() => {
    if (!reachedRarity) return;
    topAt.value = reducedMotion ? 0 : clock.value;
    const timers = reducedMotion ? [] : openingHaptics(suspenseMs, heartbeatsAt);
    timers.push(
      setTimeout(
        () => {
          setHatched(true);
          onHatchedRef.current();
        },
        reducedMotion ? REDUCED_REVEAL_MS : suspenseMs + BREAK_AT + NAME_AFTER_BREAK_MS,
      ),
    );
    return () => timers.forEach(clearTimeout);
  }, [reachedRarity]);

  const eggCenter = { x: width / 2, y: height * EGG_CENTER_Y };
  const penguinCenter = { x: width / 2, y: height - penguinSize / 2 };
  const beamHeight = height * 2.3;

  const level = useDerivedValue(() => climbedLevel(clock.value, climbsAt.value));
  const shine = useDerivedValue(() => easeOut(ramp(openClock.value, BREAK_AT, 520)));
  const hush = useDerivedValue(() =>
    openClock.value < BREAK_AT ? ramp(openClock.value, 0, BREAK_AT) ** 2 : 0,
  );
  const beat = useDerivedValue(() => {
    const time = suspenseClock.value;
    let strongest = 0;
    for (const beatAt of heartbeatsAt) {
      const thump = time < beatAt ? ramp(time, beatAt - 70, 70) : afterglow(time, beatAt, 260);
      strongest = Math.max(strongest, thump);
    }
    return strongest;
  });
  const surge = useDerivedValue(() => {
    let total = 0;
    for (const tapAt of tapsAt.value) total += afterglow(clock.value, tapAt, 480) * 0.4;
    for (const climbAt of climbsAt.value) total += afterglow(clock.value, climbAt, 480) * 0.6;
    return total;
  });
  const reach = useDerivedValue(() => {
    const waiting =
      (0.3 +
        easeOut(ramp(clock.value, 0, 400)) * 0.25 +
        (level.value / HIGHEST_LEVEL) * 0.2 +
        surge.value * 0.16 +
        beat.value * 0.22) *
      (1 - hush.value * 0.45);
    return waiting + (1 - waiting) * springIn(openClock.value, BREAK_AT);
  });
  const motePower = useDerivedValue(() =>
    openClock.value < BREAK_AT ? ramp(clock.value, 0, 400) * (1 - hush.value) : 0,
  );
  const orbitVisibility = useDerivedValue(() =>
    openClock.value < BREAK_AT ? ramp(suspenseClock.value, 0, 700) * (1 - hush.value) : 0,
  );

  const quakeStyle = useAnimatedStyle(() => {
    const force =
      surge.value * 2 +
      beat.value * 3 +
      afterglow(openClock.value, BREAK_AT, 620) * (look.quakes ? 15 : 5);
    return {
      transform: [
        { translateX: Math.sin(clock.value * 0.085) * force },
        { translateY: Math.cos(clock.value * 0.067) * force * 0.7 },
      ],
    };
  });
  const beamStyle = useAnimatedStyle(() => {
    const opened = easeOut(ramp(suspenseClock.value, 0, 700));
    return {
      opacity: opened * (1 - shine.value * 0.45),
      transform: [{ rotate: "180deg" }, { scaleX: 0.35 + opened * 0.65 }],
    };
  });
  const lightStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: (penguinCenter.y - eggCenter.y) * easeOut(ramp(openClock.value, BREAK_AT, 400)),
      },
    ],
  }));
  const eggStyle = useAnimatedStyle(() => {
    const time = suspenseClock.value;
    const lift = levitates ? easeOut(ramp(time, 0, 900)) * (1 - hush.value) : 0;
    const unrest =
      ramp(time, 0, suspenseMs) * (levitates ? 1 : 3) * (1 - ramp(openClock.value, 0, 80));
    let squash = 0;
    let jump = 0;
    for (const tapAt of tapsAt.value) {
      squash += recoil(clock.value, tapAt) * 0.12;
      jump += hop(clock.value, tapAt, 260);
    }
    const pulse = 1 + surge.value * 0.05 + beat.value * 0.09;
    return {
      transform: [
        {
          translateY:
            -height * (jump * 0.05 + lift * (LEVITATION + Math.sin(clock.value / 260) * 0.015)),
        },
        { rotate: `${Math.sin(clock.value * 0.062) * unrest}deg` },
        { scaleX: pulse * (1 + squash * 0.8) },
        { scaleY: pulse * (1 - squash) },
      ],
    };
  });
  const closedStyle = useAnimatedStyle(() => ({ opacity: openClock.value > 0 ? 0 : 1 }));
  const breakingStyle = useAnimatedStyle(() => ({ opacity: openClock.value > 0 ? 1 : 0 }));
  const penguinStyle = useAnimatedStyle(() => {
    const born = springIn(openClock.value, BREAK_AT + BIRTH_DELAY_MS);
    return {
      opacity: Math.min(1, born * 4),
      transform: [{ translateY: (1 - born) * penguinSize * 0.25 }, { scale: 0.4 + born * 0.6 }],
    };
  });
  const flashStyle = useAnimatedStyle(() => {
    const heldUntil = BREAK_AT + FLASH_HOLD_MS;
    if (openClock.value < BREAK_AT) return { opacity: 0 };
    return { opacity: afterglow(Math.max(openClock.value, heldUntil), heldUntil, 300) };
  });

  return (
    <Animated.View style={[{ width, height }, quakeStyle]}>
      {look.beam ? (
        <Centered
          at={{ x: width / 2, y: height - beamHeight / 2 }}
          width={width * 3}
          height={beamHeight}
          style={beamStyle}
        >
          <LightImage shape="fan" color={look.light} />
        </Centered>
      ) : null}
      <Animated.View style={[StyleSheet.absoluteFill, lightStyle]}>
        <ClimbingLight
          climb={climb}
          climbsAt={climbsAt}
          center={eggCenter}
          size={penguinSize}
          clock={clock}
          level={level}
          reach={reach}
        />
      </Animated.View>
      {reducedMotion ? null : (
        <>
          {look.drift ? (
            <DriftingParticles
              kind={look.drift}
              center={eggCenter}
              width={width * 2.4}
              height={height * 3.6}
              visibility={shine}
              clock={clock}
              color={look.color}
              light={look.light}
            />
          ) : null}
          <RisingMotes
            from={{ x: width / 2, y: height }}
            spread={penguinSize}
            rise={penguinSize * 1.5}
            colors={climbColors}
            level={level}
            power={motePower}
            clock={clock}
          />
        </>
      )}

      <Animated.View style={[StyleSheet.absoluteFill, styles.fromBase, eggStyle]}>
        <Animated.View style={[StyleSheet.absoluteFill, closedStyle]}>
          <Egg width={width} stage={crackStage} still={leftNest} onShown={onEggShown} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, breakingStyle]}>
          <BreakingEgg width={width} breakAt={BREAK_AT} clock={openClock} />
        </Animated.View>
      </Animated.View>
      <Animated.View
        style={[
          styles.penguin,
          styles.fromBase,
          { width, height: penguinSize, top: height - penguinSize },
          penguinStyle,
        ]}
      >
        <Penguin
          stage="filhote"
          look={HATCHLINGS[rarity].look}
          size={penguinSize}
          reactionKey={hatched ? 1 : 0}
        />
      </Animated.View>

      {reducedMotion ? null : (
        <>
          {levitates ? (
            <OrbitingStars
              center={eggCenter}
              radius={width * 0.9}
              visibility={orbitVisibility}
              clock={clock}
              color={look.color}
              light={look.light}
            />
          ) : null}
          <ShockRings
            look={look}
            startsAt={BREAK_AT}
            clock={openClock}
            center={penguinCenter}
            size={width * 4}
          />
          <Burst
            kind="shell"
            count={SHELL_PIECE_COUNT}
            center={eggCenter}
            reach={width}
            startsAt={BREAK_AT}
            clock={openClock}
            color={RARITY_LOOKS.common.color}
            light={RARITY_LOOKS.common.light}
          />
          {isSpecial ? (
            <Burst
              kind="spark"
              count={look.shards}
              center={penguinCenter}
              reach={width * 1.1}
              startsAt={BREAK_AT}
              clock={openClock}
              color={look.color}
              light={look.light}
            />
          ) : null}
        </>
      )}
      <Light
        shape="glow"
        color={WHITE}
        at={eggCenter}
        width={width * (isSpecial ? 8 : 5)}
        style={flashStyle}
      />
    </Animated.View>
  );
}

function openingHaptics(shakesAt: number, heartbeatsAt: number[]) {
  const impacts = [
    ...heartbeatsAt.map((at) => [at, Heavy] as const),
    [shakesAt, Soft] as const,
    [shakesAt + BREAK_AT * 0.4, Medium] as const,
    [shakesAt + BREAK_AT * 0.75, Medium] as const,
    [shakesAt + BREAK_AT, Heavy] as const,
  ];
  return [
    ...impacts.map(([at, style]) => setTimeout(() => void Haptics.impactAsync(style), at)),
    setTimeout(
      () => void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
      shakesAt + BREAK_AT + 300,
    ),
  ];
}

const styles = StyleSheet.create({
  fromBase: { transformOrigin: "50% 100%" },
  penguin: { position: "absolute", left: 0, alignItems: "center" },
});
