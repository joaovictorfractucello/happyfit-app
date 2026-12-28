import { useEffect } from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { colors, fonts } from "../../ui/theme";
import { useCountUp } from "../home/useCountUp";
import { AuroraSky } from "./AuroraSky";
import { Bubbles, createBubbles } from "./Bubbles";
import { FloatingPenguin, PENGUIN_ABOVE_WATER } from "./FloatingPenguin";
import { formatInteger } from "./format";
import { useVictory } from "./useVictory";
import { clamp, easeOut, share, VICTORY } from "./victory-moment";
import { VictoryTitle } from "./VictoryTitle";
import {
  DROP_BOTTOM,
  DROP_BULB_CENTER,
  DROP_CENTER_X,
  DROP_FRAME,
  dropHalfWidthAt,
  waterLevelFor,
} from "./water-drop";
import { BACK_LAYERS, FRONT_LAYER, type WaterLayer } from "./water-layers";
import { WaterDrop } from "./WaterDrop";
import { GoalReward } from "./GoalReward";
import { Wave } from "./Wave";

const SEA_LIFT = 1.5;
const SEA_WAVELENGTH = 1.4;
const SEA_SURFACE = "#218FC8";
const SEA_MIDDLE = "#12679C";
const SEA_FLOOR = "#083A60";
const SEA_ABOVE_BUTTONS = 187;
const SEA_SURGE = 1.4;
const REWARD_BELOW_SEA = 68;
const AMOUNT_HEIGHT = 96;
const AMOUNT_IN_SEA = 0.44;
const TITLE_HEIGHT = 60;
const TITLE_AND_AMOUNT_HEIGHT = 104;
const GAP = 12;
const PENGUIN_SHARE = 0.78;
const PENGUIN_SMALLEST = 120;
const JUMP = 58;
const JUMP_LEAN = -0.34;
const LEVEL_SPRING = { damping: 9, stiffness: 55 };
const RING_SIZE = 240;
const RING_SECONDS = 0.7;
const BOB_MS = 1700;
const BOB_DISTANCE = 6;
const BUBBLE_RANGE_IN_DROP = 400;
const BUBBLE_RANGE_IN_SEA = 250;
const DROP_BUBBLES = createBubbles(22, 3, 7);
const SEA_BUBBLES = createBubbles(16, 4, 10);

type WaterSceneProps = {
  progress: number;
  height: number;
  top: number;
  bottom: number;
  reactionKey: number;
  waterMl: number;
  missingMl: number;
  xpBefore: number | undefined;
  celebrate?: boolean;
};

export function WaterScene({
  progress,
  height,
  top,
  bottom,
  reactionKey,
  waterMl,
  missingMl,
  xpBefore,
  celebrate = false,
}: WaterSceneProps) {
  const { width } = useWindowDimensions();
  const met = progress >= 1;
  const full = celebrate && met;
  const status = met ? "meta batida" : `faltam ${formatInteger(missingMl)} ml`;
  const level = useSharedValue(waterLevelFor(progress));
  const victory = useVictory(full, { alreadySeen: false });
  const { release, moment } = victory;
  const bob = useBob();

  useEffect(() => {
    level.value = withSpring(waterLevelFor(progress), LEVEL_SPRING);
  }, [level, progress]);

  const room = bottom - top - GAP * 2;
  const scale = Math.max(Math.min(room / DROP_FRAME.height, (width - 16) / DROP_FRAME.width), 0.1);
  const drop = { width: DROP_FRAME.width * scale, height: DROP_FRAME.height * scale };
  const dropTop = top + GAP + (room - drop.height) / 2;
  const dropFrame = { ...drop, top: dropTop, left: (width - drop.width) / 2 };
  const bulbY = dropTop + (DROP_BULB_CENTER - DROP_FRAME.y) * scale;
  const amountInDrop = bulbY - AMOUNT_HEIGHT / 2;
  const titleTop = top + GAP;

  const seaY = bottom - SEA_ABOVE_BUTTONS;
  const penguinRoom = seaY - titleTop - TITLE_AND_AMOUNT_HEIGHT;
  const penguinWidth = Math.max(
    Math.min(width * PENGUIN_SHARE, penguinRoom / PENGUIN_ABOVE_WATER),
    PENGUIN_SMALLEST,
  );
  const hiddenSeaY = height + penguinWidth * PENGUIN_ABOVE_WATER + 60;
  const seaDepth = height - seaY;

  const dropHidden = useDerivedValue(() => release.value >= 0.6);
  const seaHidden = useDerivedValue(() => release.value <= 0);
  const surge = useDerivedValue(() =>
    moment.value < VICTORY.land
      ? 1
      : 1 + SEA_SURGE * Math.exp(-1.8 * (moment.value - VICTORY.land)),
  );

  const skyStyle = useAnimatedStyle(() => ({ opacity: clamp(release.value) }));
  const dropStyle = useAnimatedStyle(() => {
    const strain = share(moment.value, VICTORY.fill, VICTORY.burst);
    const squeeze = Math.sin(Math.PI * strain);
    const grow = clamp(release.value) * 0.35;
    const shake = strain < 1 ? Math.sin(moment.value * 60) * 2.5 * strain : 0;
    return {
      opacity: interpolate(release.value, [0, 0.6], [1, 0], "clamp"),
      transform: [
        { translateX: shake },
        { scaleX: 1 + squeeze * 0.05 + grow },
        { scaleY: 1 - squeeze * 0.07 + grow },
      ],
    };
  });
  const ringStyle = useAnimatedStyle(() => {
    const spread = share(moment.value, VICTORY.burst, VICTORY.burst + RING_SECONDS);
    return {
      opacity: spread > 0 ? (1 - spread) * 0.9 : 0,
      transform: [{ scale: 1 + easeOut(spread) * 1.6 }],
    };
  });
  const seaStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(release.value, [0, 1], [hiddenSeaY, seaY]) }],
  }));
  const penguinStyle = useAnimatedStyle(() => {
    const flight = share(moment.value, VICTORY.leap, VICTORY.land);
    const landed = Math.max(moment.value - VICTORY.land, 0);
    const jump = Math.sin(Math.PI * clamp(flight * 1.06 - 0.06)) * JUMP;
    const emerging = (1 - clamp(flight * 5)) * 300;
    const plop = 30 * Math.exp(-3.2 * landed) * Math.sin(landed * 8.5);
    const sea = interpolate(release.value, [0, 1], [hiddenSeaY, seaY]);
    return {
      opacity: moment.value > VICTORY.leap ? 1 : 0,
      transform: [
        { translateY: sea - jump + emerging + plop + bob.value },
        { rotate: `${(0.5 - flight) * JUMP_LEAN * Math.exp(-6 * landed)}rad` },
      ],
    };
  });
  const amountStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          release.value,
          [0, 1],
          [amountInDrop, titleTop + TITLE_HEIGHT],
          "clamp",
        ),
      },
      { scale: interpolate(release.value, [0, 1], [1, AMOUNT_IN_SEA], "clamp") },
    ],
  }));
  const missingStyle = useAnimatedStyle(() => ({ opacity: 1 - clamp(release.value * 3) }));

  function visibilityInDrop(x: number, rise: number) {
    "worklet";
    const y = DROP_BOTTOM - rise / scale;
    const fromCenter = Math.abs(DROP_FRAME.x + x / scale - DROP_CENTER_X);
    return clamp((y - level.value - 12) / 50) * clamp((dropHalfWidthAt(y) - fromCenter - 10) / 14);
  }

  function visibilityInSea(_x: number, rise: number) {
    "worklet";
    return clamp((BUBBLE_RANGE_IN_SEA - rise) / 50);
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View style={[StyleSheet.absoluteFill, skyStyle]}>
        <AuroraSky height={seaY + 40} />
      </Animated.View>
      <Animated.View style={[styles.layer, { height }, seaStyle]}>
        {BACK_LAYERS.map((layer) => (
          <SeaWave key={layer.color} layer={layer} surge={surge} />
        ))}
      </Animated.View>
      <Animated.View
        style={[styles.layer, styles.penguin, penguinStyle]}
        importantForAccessibility={full ? "auto" : "no-hide-descendants"}
      >
        <FloatingPenguin width={penguinWidth} reactionKey={reactionKey} />
      </Animated.View>
      <Animated.View style={[styles.layer, { height }, seaStyle]}>
        <View style={[StyleSheet.absoluteFill, styles.seaFront]}>
          <SeaWave
            layer={{ ...FRONT_LAYER, color: SEA_SURFACE }}
            surge={surge}
            gradient={seaGradient(seaDepth / height)}
          />
        </View>
        <View style={[styles.layer, { height: seaDepth }]}>
          <Bubbles
            bubbles={SEA_BUBBLES}
            width={width}
            range={BUBBLE_RANGE_IN_SEA}
            hidden={seaHidden}
            visibility={visibilityInSea}
          />
        </View>
      </Animated.View>
      <Animated.View
        style={[
          styles.ring,
          { top: bulbY - RING_SIZE / 2, left: (width - RING_SIZE) / 2 },
          ringStyle,
        ]}
      />
      <Animated.View style={[styles.drop, dropFrame, dropStyle]}>
        <WaterDrop level={level} size={drop} />
        <View style={[styles.layer, { height: (DROP_BOTTOM - DROP_FRAME.y) * scale }]}>
          <Bubbles
            bubbles={DROP_BUBBLES}
            width={drop.width}
            range={BUBBLE_RANGE_IN_DROP * scale}
            hidden={dropHidden}
            visibility={visibilityInDrop}
          />
        </View>
      </Animated.View>
      <View style={[styles.layer, { top: titleTop }]}>
        <VictoryTitle text="Meta batida!" {...victory} />
      </View>
      <Animated.View
        style={[styles.layer, styles.amount, amountStyle]}
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={`${formatInteger(waterMl)} ml, ${status}`}
      >
        <Text style={styles.amountText}>
          <CountedNumber value={waterMl} />
          {full ? <Text style={styles.unit}> ml</Text> : null}
        </Text>
        <Animated.Text style={[styles.missing, missingStyle]}>{full ? " " : status}</Animated.Text>
      </Animated.View>
      {full && xpBefore !== undefined ? (
        <View style={[styles.reward, { top: seaY + REWARD_BELOW_SEA }]}>
          <GoalReward pillar="water" xpBefore={xpBefore} {...victory} />
        </View>
      ) : null}
    </View>
  );
}

// Counts on its own so each step does not redraw the whole scene.
function CountedNumber({ value }: { value: number }) {
  return formatInteger(Math.round(useCountUp(value)));
}

function seaGradient(visibleShare: number) {
  const middle = Math.round(visibleShare * 40);
  const floor = Math.round(visibleShare * 100);
  return `linear-gradient(to bottom, ${SEA_SURFACE} 0%, ${SEA_MIDDLE} ${middle}%, ${SEA_FLOOR} ${floor}%)`;
}

type SeaWaveProps = {
  layer: WaterLayer;
  surge: ReturnType<typeof useDerivedValue<number>>;
  gradient?: string;
};

function SeaWave({ layer, surge, gradient }: SeaWaveProps) {
  return (
    <Wave
      color={layer.color}
      gradient={gradient}
      surge={surge}
      wavelength={layer.wavelength * SEA_WAVELENGTH}
      duration={layer.duration * SEA_WAVELENGTH}
      lift={layer.lift * SEA_LIFT}
      reverse={layer.reverse}
    />
  );
}

function useBob() {
  const reducedMotion = useReducedMotion();
  const bob = useSharedValue(0);
  useEffect(() => {
    if (reducedMotion) return;
    const easing = Easing.inOut(Easing.sin);
    bob.value = withRepeat(withTiming(BOB_DISTANCE, { duration: BOB_MS, easing }), -1, true);
  }, [bob, reducedMotion]);
  return bob;
}

const styles = StyleSheet.create({
  layer: { position: "absolute", top: 0, left: 0, right: 0 },
  seaFront: { opacity: 0.95 },
  drop: { position: "absolute" },
  ring: {
    position: "absolute",
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    borderWidth: 6,
    borderColor: "#CFF1FF",
  },
  penguin: { alignItems: "center", transformOrigin: "50% 0%" },
  amount: { height: AMOUNT_HEIGHT, justifyContent: "center", transformOrigin: "50% 0%" },
  amountText: {
    fontFamily: fonts.extraBold,
    fontSize: 64,
    lineHeight: 70,
    letterSpacing: -3,
    textAlign: "center",
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  unit: { fontSize: 40, letterSpacing: -1 },
  missing: { fontFamily: fonts.bold, fontSize: 18, textAlign: "center", color: colors.text },
  reward: { position: "absolute", left: 20, right: 20 },
});
