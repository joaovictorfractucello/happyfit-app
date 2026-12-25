import { Image } from "expo-image";
import type { ComponentProps, ReactNode } from "react";
import { StyleSheet } from "react-native";
import Animated from "react-native-reanimated";
import burst from "../../../assets/hatch/light/burst.webp";
import fan from "../../../assets/hatch/light/fan.webp";
import glow from "../../../assets/hatch/light/glow.webp";
import ring from "../../../assets/hatch/light/ring.webp";
import spark from "../../../assets/hatch/light/spark.webp";

export const LIGHTS = { burst, fan, glow, ring, spark } as const;
export const WHITE = "#FFFFFF";

export type Point = { x: number; y: number };

type CenteredProps = {
  at: Point;
  width: number;
  height?: number;
  style?: ComponentProps<typeof Animated.View>["style"];
  children?: ReactNode;
};

export function Centered({ at, width, height = width, style, children }: CenteredProps) {
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.layer,
        { width, height, left: at.x - width / 2, top: at.y - height / 2 },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}

type LightProps = Omit<CenteredProps, "children"> & {
  shape: keyof typeof LIGHTS;
  color: string;
};

export function Light({ shape, color, ...placement }: LightProps) {
  return (
    <Centered {...placement}>
      <LightImage shape={shape} color={color} />
    </Centered>
  );
}

export function LightImage({ shape, color }: Pick<LightProps, "shape" | "color">) {
  return (
    <Image
      source={LIGHTS[shape]}
      tintColor={color}
      contentFit="fill"
      style={StyleSheet.absoluteFill}
    />
  );
}

const styles = StyleSheet.create({ layer: { position: "absolute" } });
