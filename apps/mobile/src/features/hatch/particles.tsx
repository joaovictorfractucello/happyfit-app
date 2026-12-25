import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { LightImage, WHITE, type Point } from "./light";
import type { Drift } from "./rarity";
import { ramp } from "./timeline";

const FULL_TURN = Math.PI * 2;
const ORBIT_COUNT = 10;
const ORBIT_MS = 1500;
const MOTE_COUNT = 16;
const BURST_MS = 950;
const SHELL = { fill: "#FFFCF0", shade: "#D5E2EA", outline: "#191C3A" } as const;
const SHELL_PIECES = [
  "M4 10 Q20 0 36 12 L29 19 L32 27 L21 24 L15 34 L12 21 Z",
  "M3 30 Q8 9 27 4 L25 14 L34 18 L22 24 L20 33 L12 27 Z",
  "M5 6 Q25 6 35 24 L25 22 L22 32 L14 22 L6 21 Z",
] as const;

const DRIFTS: Record<Drift, { count: number; loopMs: number; rises: boolean; size: number }> = {
  stars: { count: 16, loopMs: 9000, rises: true, size: 30 },
  gold: { count: 24, loopMs: 5200, rises: false, size: 9 },
  embers: { count: 24, loopMs: 5200, rises: true, size: 7 },
};

type Palette = { color: string; light: string };

function scatter(index: number, salt: number) {
  "worklet";
  const noise = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return noise - Math.floor(noise);
}

type DriftingParticlesProps = Palette & {
  kind: Drift;
  center: Point;
  width: number;
  height: number;
  visibility: SharedValue<number>;
  clock: SharedValue<number>;
};

export function DriftingParticles({
  kind,
  center,
  width,
  height,
  visibility,
  clock,
  ...palette
}: DriftingParticlesProps) {
  const { count, loopMs, rises, size } = DRIFTS[kind];
  return Array.from({ length: count }, (_, index) => (
    <DriftingParticle
      key={index}
      index={index}
      kind={kind}
      size={size * (0.6 + scatter(index, 3) * 0.8)}
      origin={{ x: center.x + (scatter(index, 1) - 0.5) * width, y: center.y }}
      travel={rises ? -height : height}
      loopMs={loopMs}
      clock={clock}
      visibility={visibility}
      {...palette}
    />
  ));
}

type DriftingParticleProps = Palette & {
  index: number;
  kind: Drift;
  size: number;
  origin: Point;
  travel: number;
  loopMs: number;
  clock: SharedValue<number>;
  visibility: SharedValue<number>;
};

function DriftingParticle({
  index,
  kind,
  size,
  origin,
  travel,
  loopMs,
  clock,
  visibility,
  color,
  light,
}: DriftingParticleProps) {
  const phase = scatter(index, 2);
  const laps = 1 + (index % 2);
  const style = useAnimatedStyle(() => {
    const progress = ((clock.value / loopMs) * laps + phase) % 1;
    const wave = Math.sin((progress + phase) * FULL_TURN);
    return {
      opacity: Math.min(1, visibility.value) * Math.sin(progress * Math.PI),
      transform: [
        { translateX: wave * 14 },
        { translateY: (progress - 0.5) * travel },
        { rotate: `${wave * 90}deg` },
      ],
    };
  });
  const tint = index % 3 === 0 ? light : color;
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.layer,
        { width: size, height: size, left: origin.x - size / 2, top: origin.y - size / 2 },
        style,
      ]}
    >
      <ParticleShape kind={kind} size={size} color={tint} />
    </Animated.View>
  );
}

function ParticleShape({ kind, size, color }: { kind: Drift; size: number; color: string }) {
  if (kind === "stars") return <LightImage shape="spark" color={color} />;
  const isGold = kind === "gold";
  return (
    <View
      style={{
        width: isGold ? size * 0.6 : size,
        height: size,
        borderRadius: isGold ? 2 : size / 2,
        backgroundColor: color,
      }}
    />
  );
}

type OrbitingStarsProps = Palette & {
  center: Point;
  radius: number;
  visibility: SharedValue<number>;
  clock: SharedValue<number>;
};

export function OrbitingStars({
  center,
  radius,
  visibility,
  clock,
  color,
  light,
}: OrbitingStarsProps) {
  return Array.from({ length: ORBIT_COUNT }, (_, index) => (
    <OrbitingStar
      key={index}
      index={index}
      center={center}
      radius={radius}
      clock={clock}
      visibility={visibility}
      color={index % 2 === 0 ? color : light}
    />
  ));
}

type OrbitingStarProps = {
  index: number;
  center: Point;
  radius: number;
  clock: SharedValue<number>;
  visibility: SharedValue<number>;
  color: string;
};

function OrbitingStar({ index, center, radius, clock, visibility, color }: OrbitingStarProps) {
  const size = 26 + (index % 3) * 10;
  const height = (scatter(index, 4) - 0.5) * radius;
  const style = useAnimatedStyle(() => {
    const angle = (clock.value / ORBIT_MS + index / ORBIT_COUNT) * FULL_TURN;
    const nearness = (Math.sin(angle) + 1) / 2;
    return {
      opacity: visibility.value * (0.25 + nearness * 0.75),
      transform: [
        { translateX: Math.cos(angle) * radius * (1.6 - visibility.value * 0.6) },
        { translateY: Math.sin(angle) * radius * 0.3 + height },
        { scale: 0.6 + nearness * 0.6 },
      ],
    };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.layer,
        { width: size, height: size, left: center.x - size / 2, top: center.y - size / 2 },
        style,
      ]}
    >
      <LightImage shape="spark" color={color} />
    </Animated.View>
  );
}

type RisingMotesProps = {
  from: Point;
  spread: number;
  rise: number;
  colors: string[];
  level: SharedValue<number>;
  power: SharedValue<number>;
  clock: SharedValue<number>;
};

export function RisingMotes(props: RisingMotesProps) {
  return Array.from({ length: MOTE_COUNT }, (_, index) => (
    <RisingMote key={index} index={index} {...props} />
  ));
}

function RisingMote({
  index,
  from,
  spread,
  rise,
  colors,
  level,
  power,
  clock,
}: RisingMotesProps & { index: number }) {
  const size = 2 + scatter(index, 5) * 3;
  const loopMs = 750 + scatter(index, 6) * 700;
  const lane = scatter(index, 7) - 0.5;
  const style = useAnimatedStyle(() => {
    const progress = (clock.value / loopMs + scatter(index, 8)) % 1;
    const climbed = 1 - (1 - progress) ** 2;
    return {
      opacity: Math.min(1, power.value) * Math.sin(Math.sqrt(progress) * Math.PI),
      backgroundColor: index % 3 === 0 ? WHITE : (colors[Math.round(level.value)] ?? WHITE),
      transform: [
        { translateX: lane * spread * (1 + climbed * 1.3) },
        { translateY: -climbed * rise * 0.8 },
        { scaleY: 1 + (1 - progress) * 5 },
      ],
    };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.layer,
        { width: size, height: size, left: from.x - size / 2, top: from.y, borderRadius: size },
        style,
      ]}
    />
  );
}

type BurstTiming = { startsAt: number; clock: SharedValue<number> };
type BurstProps = Palette &
  BurstTiming & { kind: "shell" | "spark"; count: number; center: Point; reach: number };

export function Burst({ kind, count, color, light, ...burst }: BurstProps) {
  return Array.from({ length: count }, (_, index) => (
    <BurstPiece
      key={index}
      index={index}
      isShell={kind === "shell"}
      angle={(index / count) * FULL_TURN + scatter(index, 9) * 0.5}
      color={index % 2 === 0 ? light : color}
      {...burst}
    />
  ));
}

type BurstPieceProps = BurstTiming & {
  index: number;
  isShell: boolean;
  angle: number;
  center: Point;
  reach: number;
  color: string;
};

function BurstPiece({
  index,
  isShell,
  angle,
  center,
  reach,
  startsAt,
  clock,
  color,
}: BurstPieceProps) {
  const size = isShell ? 13 + scatter(index, 10) ** 2 * 30 : 22 + scatter(index, 10) * 26;
  const speed = reach * (0.7 + scatter(index, 11) * 1.5);
  const spin = (scatter(index, 12) - 0.5) * 900;
  const fall = isShell ? reach * 1.7 : reach * 0.3;
  const style = useAnimatedStyle(() => {
    const progress = ramp(clock.value, startsAt, BURST_MS);
    const flown = 1 - (1 - progress) ** 2.4;
    return {
      opacity: progress > 0 ? Math.min(1, (1 - progress) * 2.5) : 0,
      transform: [
        { translateX: Math.cos(angle) * (reach * 0.4 + speed * flown) },
        {
          translateY: Math.sin(angle) * (reach * 0.4 + speed * flown) + progress * progress * fall,
        },
        { rotate: `${progress * spin}deg` },
        { scale: isShell ? 1 : 1.2 - progress * 0.9 },
      ],
    };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.layer,
        { width: size, height: size, left: center.x - size / 2, top: center.y - size / 2 },
        style,
      ]}
    >
      {isShell ? (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Path
            d={SHELL_PIECES[index % SHELL_PIECES.length]}
            fill={index % 3 === 0 ? SHELL.shade : SHELL.fill}
            stroke={SHELL.outline}
            strokeWidth={3}
            strokeLinejoin="round"
          />
        </Svg>
      ) : (
        <LightImage shape="spark" color={color} />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({ layer: { position: "absolute" } });
