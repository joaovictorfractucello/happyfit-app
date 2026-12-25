import { useAnimatedStyle, useDerivedValue, type SharedValue } from "react-native-reanimated";
import { Light, type Point } from "./light";
import { RARITY_LOOKS, type Rarity } from "./rarity";
import { easeOut, layerVisibility, NOT_YET, ramp } from "./timeline";

type ClimbingLightProps = {
  climb: Rarity[];
  climbsAt: SharedValue<number[]>;
  center: Point;
  size: number;
  clock: SharedValue<number>;
  level: SharedValue<number>;
  reach: SharedValue<number>;
};

export function ClimbingLight({ climb, ...scene }: ClimbingLightProps) {
  return climb.map((rarity, index) => (
    <ColorLight
      key={rarity}
      index={index}
      isTop={index === climb.length - 1}
      rarity={rarity}
      {...scene}
    />
  ));
}

type ColorLightProps = Omit<ClimbingLightProps, "climb"> & {
  index: number;
  isTop: boolean;
  rarity: Rarity;
};

function ColorLight({
  index,
  isTop,
  rarity,
  climbsAt,
  center,
  size,
  clock,
  level,
  reach,
}: ColorLightProps) {
  const { color, light } = RARITY_LOOKS[rarity];
  const visibility = useDerivedValue(
    () => easeOut(ramp(clock.value, 0, 260)) * layerVisibility(level.value, index, isTop),
  );
  const raysStyle = useAnimatedStyle(() => ({
    opacity: visibility.value * 0.9,
    transform: [{ rotate: `${clock.value * 0.014}deg` }, { scale: reach.value }],
  }));
  const paleRaysStyle = useAnimatedStyle(() => ({
    opacity: visibility.value * 0.45,
    transform: [{ rotate: `${-clock.value * 0.01}deg` }, { scale: reach.value }],
  }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: visibility.value,
    transform: [{ scale: 0.35 + reach.value * 0.65 }],
  }));
  const ringStyle = useAnimatedStyle(() => {
    const progress = ramp(clock.value, climbsAt.value[index - 1] ?? NOT_YET, 650);
    return {
      opacity: progress > 0 ? (1 - progress) ** 1.4 : 0,
      transform: [{ scale: 0.2 + easeOut(progress) * 0.8 }],
    };
  });

  return (
    <>
      <Light shape="glow" color={color} at={center} width={size * 2.9} style={glowStyle} />
      <Light shape="burst" color={color} at={center} width={size * 2.7} style={raysStyle} />
      <Light shape="burst" color={light} at={center} width={size * 2.1} style={paleRaysStyle} />
      <Light shape="glow" color={light} at={center} width={size * 1.6} style={glowStyle} />
      {index > 0 ? (
        <Light shape="ring" color={color} at={center} width={size * 2.4} style={ringStyle} />
      ) : null}
    </>
  );
}
