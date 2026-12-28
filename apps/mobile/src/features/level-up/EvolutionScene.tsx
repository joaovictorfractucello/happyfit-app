import type { Evolution, PenguinStage } from "@happyfit/shared";
import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  type SharedValue,
} from "react-native-reanimated";
import floe from "../../../assets/home/floe.jpg";
import { colors } from "../../ui/theme";
import { Light, WHITE } from "../hatch/light";
import { Burst, RisingMotes } from "../hatch/particles";
import { ShockRings } from "../hatch/ShockRings";
import { afterglow, easeOut, ramp, springIn } from "../hatch/timeline";
import { Penguin } from "../penguin/Penguin";
import { GROWTH, STAGE_LOOKS } from "../penguin/penguin-stages";
import { hushAt, REVEAL_AT, swapAt, tensionAt, WHITE_AT } from "./evolution-moment";

const ART_RATIO = 2560 / 1440;
const ART_OVERSIZE = 1.06;
const FLOE_AT_ART = 0.585;
const FEET_AT_SCREEN = 0.635;
const EVOLVED_SHARE = 0.385;
const EVOLVED_WIDEST = 0.86;
const GLOW = "#5FB4F2";
const COLOR_RETURNS_MS = 520;
const SPARKS = 22;
const RINGS = 3;

type EvolutionSceneProps = {
  evolution: Evolution;
  size: { width: number; height: number };
  clock: SharedValue<number>;
  time: SharedValue<number>;
  calm: boolean;
};

export function EvolutionScene({ evolution, size, clock, time, calm }: EvolutionSceneProps) {
  const { width, height } = size;
  const evolvedHeight = Math.min(height * EVOLVED_SHARE, width * EVOLVED_WIDEST);
  const oldHeight = (evolvedHeight * GROWTH[evolution.from.id]) / GROWTH[evolution.to.id];
  const feet = { x: width / 2, y: height * FEET_AT_SCREEN };
  const center = { x: feet.x, y: feet.y - evolvedHeight * 0.42 };
  const artHeight = Math.max(height * ART_OVERSIZE, width * ART_RATIO);
  const artWidth = artHeight / ART_RATIO;

  const shine = useDerivedValue(() => {
    const waiting = 0.32 + 0.05 * Math.sin(clock.value / 260) + tensionAt(time.value) * 0.5;
    if (time.value < REVEAL_AT) return waiting * (1 - hushAt(time.value) * 0.75);
    return 0.72 + 0.6 * afterglow(time.value, REVEAL_AT, 900);
  });
  const moteColor = useDerivedValue(() => 0);
  const motePower = useDerivedValue(() =>
    time.value < REVEAL_AT ? ramp(time.value, 0, 700) * (1 - hushAt(time.value)) : 0,
  );

  const quakeStyle = useAnimatedStyle(() => {
    const force = tensionAt(time.value) * 2.5 + afterglow(time.value, REVEAL_AT, 650) * 11;
    const still = 1 - hushAt(time.value);
    return {
      transform: [
        { translateX: Math.sin(clock.value * 0.085) * force * still },
        { translateY: Math.cos(clock.value * 0.067) * force * still * 0.7 },
      ],
    };
  });
  const dimStyle = useAnimatedStyle(() => {
    if (time.value >= REVEAL_AT) return { opacity: 0.12 };
    return { opacity: 0.45 + tensionAt(time.value) * 0.3 + hushAt(time.value) * 0.2 };
  });
  const glowStyle = useAnimatedStyle(() => ({
    opacity: Math.min(shine.value * 1.2, 1),
    transform: [{ scale: 0.5 + shine.value * 0.6 }],
  }));
  const raysStyle = useAnimatedStyle(() => ({
    opacity: Math.min(shine.value, 1) * 0.8,
    transform: [{ rotate: `${clock.value * 0.014}deg` }, { scale: 0.25 + shine.value * 0.8 }],
  }));
  const paleRaysStyle = useAnimatedStyle(() => ({
    opacity: Math.min(shine.value, 1) * 0.4,
    transform: [{ rotate: `${-clock.value * 0.01}deg` }, { scale: 0.25 + shine.value * 0.8 }],
  }));
  const flashStyle = useAnimatedStyle(() => {
    const held = REVEAL_AT + 70;
    return {
      opacity: time.value < REVEAL_AT ? 0 : afterglow(Math.max(time.value, held), held, 420),
    };
  });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View style={[StyleSheet.absoluteFill, quakeStyle]}>
        <Image
          source={floe}
          style={{
            position: "absolute",
            width: artWidth,
            height: artHeight,
            left: (width - artWidth) / 2,
            top: feet.y - artHeight * FLOE_AT_ART,
          }}
        />
        <Animated.View style={[styles.dim, dimStyle]} />
        <Light
          shape="glow"
          color={GLOW}
          at={center}
          width={evolvedHeight * 2.8}
          style={glowStyle}
        />
        <Light
          shape="burst"
          color={GLOW}
          at={center}
          width={evolvedHeight * 2.7}
          style={raysStyle}
        />
        <Light
          shape="burst"
          color={colors.level}
          at={center}
          width={evolvedHeight * 2.1}
          style={paleRaysStyle}
        />
        {calm ? null : (
          <RisingMotes
            from={feet}
            spread={evolvedHeight * 0.9}
            rise={evolvedHeight * 1.4}
            colors={[colors.level]}
            level={moteColor}
            power={motePower}
            clock={clock}
          />
        )}
        <OldForm stage={evolution.from} feet={feet} height={oldHeight} clock={clock} time={time} />
        <NewForm stage={evolution.to} feet={feet} height={evolvedHeight} time={time} />
        {calm ? null : (
          <>
            <ShockRings
              look={{ rings: RINGS, color: GLOW, light: colors.level }}
              startsAt={REVEAL_AT}
              clock={time}
              center={center}
              size={width * 2.4}
            />
            <Burst
              kind="spark"
              count={SPARKS}
              center={center}
              reach={evolvedHeight * 0.58}
              startsAt={REVEAL_AT}
              clock={time}
              color={GLOW}
              light={WHITE}
            />
          </>
        )}
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, styles.flash, flashStyle]} />
    </View>
  );
}

type FormProps = {
  stage: PenguinStage;
  feet: { x: number; y: number };
  height: number;
  time: SharedValue<number>;
};

function placeForm({ stage, feet, height }: Omit<FormProps, "time">) {
  const width = height * STAGE_LOOKS[stage.id].aspectRatio;
  return {
    position: "absolute",
    width,
    height,
    left: feet.x - width / 2,
    top: feet.y - height,
  } as const;
}

function silhouetteScale(time: number, age: number) {
  "worklet";
  const pop = 1 + 0.14 * afterglow(age, 0, 200);
  return pop * (1 - hushAt(time) * 0.28);
}

function OldForm({ clock, ...form }: FormProps & { clock: SharedValue<number> }) {
  const { stage, time } = form;
  const { source } = STAGE_LOOKS[stage.id];

  const formStyle = useAnimatedStyle(() => {
    const { showsNew, age } = swapAt(time.value);
    const tremble = (1 + tensionAt(time.value) * 1.5) * (1 - hushAt(time.value));
    return {
      opacity: showsNew ? 0 : 1,
      transform: [
        { translateX: Math.sin(clock.value * 0.07) * tremble },
        { scale: silhouetteScale(time.value, time.value < WHITE_AT ? 1000 : age) },
      ],
    };
  });
  const whiteStyle = useAnimatedStyle(() => ({ opacity: easeOut(ramp(time.value, 0, WHITE_AT)) }));

  return (
    <Animated.View style={[placeForm(form), styles.fromFeet, formStyle]}>
      <Image source={source} style={StyleSheet.absoluteFill} contentFit="contain" />
      <Animated.View style={[StyleSheet.absoluteFill, whiteStyle]}>
        <Silhouette stage={stage} />
      </Animated.View>
    </Animated.View>
  );
}

function NewForm(form: FormProps) {
  const { stage, height, time } = form;

  const formStyle = useAnimatedStyle(() => {
    const { showsNew, age } = swapAt(time.value);
    const born = springIn(time.value, REVEAL_AT);
    const scale = time.value < REVEAL_AT ? silhouetteScale(time.value, age) : 0.72 + born * 0.28;
    return { opacity: showsNew ? 1 : 0, transform: [{ scale }] };
  });
  const colorStyle = useAnimatedStyle(() => ({ opacity: time.value >= REVEAL_AT ? 1 : 0 }));
  const whiteStyle = useAnimatedStyle(() => ({
    opacity: 1 - easeOut(ramp(time.value, REVEAL_AT + 160, COLOR_RETURNS_MS)),
  }));

  return (
    <Animated.View style={[placeForm(form), styles.fromFeet, formStyle]}>
      <Animated.View style={[StyleSheet.absoluteFill, colorStyle]}>
        <Penguin stage={stage.id} size={height / STAGE_LOOKS[stage.id].heightScale} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, whiteStyle]}>
        <Silhouette stage={stage} />
      </Animated.View>
    </Animated.View>
  );
}

function Silhouette({ stage }: { stage: PenguinStage }) {
  return (
    <Image
      source={STAGE_LOOKS[stage.id].source}
      tintColor={WHITE}
      style={StyleSheet.absoluteFill}
      contentFit="contain"
    />
  );
}

const styles = StyleSheet.create({
  dim: { ...StyleSheet.absoluteFill, backgroundColor: "#040B13" },
  flash: { backgroundColor: WHITE },
  fromFeet: { transformOrigin: "50% 100%" },
});
