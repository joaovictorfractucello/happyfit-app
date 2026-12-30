import { StyleSheet, View } from "react-native";
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from "react-native-svg";

const GRID = 48;

const OUTLINE = {
  stroke: "#05131F",
  strokeWidth: 2.2,
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const;

const SHINE = {
  fill: "none",
  stroke: "#FFFFFF",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  opacity: 0.85,
} as const;

const GRADIENTS = {
  ice: ["#FFFFFF", "#9FD0EE"],
  pink: ["#FF9BCF", "#D9478E"],
  steel: ["#F2F7FA", "#8FA9BB"],
  blue: ["#8FE0FF", "#1E9ACB"],
  green: ["#A9F0C6", "#2FA46C"],
  gold: ["#FFE58A", "#E5A100"],
  shell: ["#FFFDF2", "#EAD9A8"],
  body: ["#F4FAFF", "#A8C6DC"],
  lens: ["#7FE3FF", "#0F6E9E"],
} as const;

type Gradient = keyof typeof GRADIENTS;

const fill = (gradient: Gradient) => `url(#${gradient})`;

function Gradients({ names }: { names: Gradient[] }) {
  return (
    <Defs>
      {names.map((name) => (
        <LinearGradient key={name} id={name} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={GRADIENTS[name][0]} />
          <Stop offset="1" stopColor={GRADIENTS[name][1]} />
        </LinearGradient>
      ))}
    </Defs>
  );
}

type Motion = {
  at: number[];
  y?: number[];
  rotate?: number[];
  scaleX?: number[];
  scaleY?: number[];
  opacity?: number[];
  pivot?: [number, number];
};

type Part = { motion?: Motion; art: React.ReactNode };

type Drawing = { durationMs?: number; motion?: Motion; parts: Part[] };

const IGLOO_DOME = "M5 39a19 22 0 0 1 38 0z";

const igloo: Drawing = {
  motion: {
    at: [0, 0.2, 0.45, 0.65, 1],
    scaleX: [1, 1.14, 0.93, 1.03, 1],
    scaleY: [1, 0.84, 1.1, 0.97, 1],
    pivot: [24, 39],
  },
  parts: [
    {
      art: (
        <>
          <Gradients names={["ice"]} />
          <Path d={IGLOO_DOME} fill={fill("ice")} />
          <Path
            d="M6.3 31h35.4M10.1 24h27.8M17 19v5M31 19v5M12 24v7M24 24v4M36 24v7M8 31v8M40 31v8"
            stroke="#5E9EC6"
            strokeWidth={1.5}
            fill="none"
          />
          <Path d={IGLOO_DOME} fill="none" {...OUTLINE} />
          <Path d="M17 39v-6a7 8 0 0 1 14 0v6z" fill="#14324A" {...OUTLINE} />
          <Path d="M11 29c1-5 4-8 8-9" {...SHINE} />
          <Path d="M24 17V5" fill="none" {...OUTLINE} />
        </>
      ),
    },
    {
      motion: {
        at: [0, 0.3, 0.5, 0.7, 1],
        scaleX: [1, 1.5, 1, 1.35, 1],
        scaleY: [1, 1.4, 1, 1.25, 1],
        pivot: [24, 39],
      },
      art: <Path d="M20 39v-5a4 5 0 0 1 8 0v5z" fill="#FFCB45" />,
    },
    {
      motion: {
        at: [0, 0.2, 0.35, 0.5, 0.65, 0.8, 1],
        scaleX: [1, 0.45, 1.25, 0.6, 1.15, 0.85, 1],
        pivot: [25, 8.5],
      },
      art: <Path d="M25 5l11 3.5-11 4z" fill="#FF8A3D" {...OUTLINE} />,
    },
  ],
};

const dumbbell: Drawing = {
  durationMs: 850,
  motion: {
    at: [0, 0.12, 0.34, 0.4, 0.46, 0.52, 0.58, 0.7, 0.82, 1],
    y: [0, 2, -7, -8, -9, -9, -9, 5, -2, 0],
    rotate: [0, 0, -4, 4, -4, 4, 0, 0, 0, 0],
    scaleX: [1, 1, 1, 1, 1, 1, 1, 1.15, 0.96, 1],
    scaleY: [1, 0.92, 1, 1, 1, 1, 1, 0.75, 1.06, 1],
  },
  parts: [
    {
      art: (
        <>
          <Gradients names={["steel", "pink"]} />
          <Rect x={14} y={21} width={20} height={6} fill={fill("steel")} {...OUTLINE} />
          <G fill={fill("pink")} {...OUTLINE}>
            <Rect x={8} y={10} width={9} height={28} rx={3.5} />
            <Rect x={31} y={10} width={9} height={28} rx={3.5} />
            <Rect x={3} y={15} width={6} height={18} rx={2.5} />
            <Rect x={39} y={15} width={6} height={18} rx={2.5} />
          </G>
          <Path d="M11 14v9M34 14v9" {...SHINE} />
        </>
      ),
    },
  ],
};

const camera: Drawing = {
  motion: {
    at: [0, 0.15, 0.35, 0.55, 1],
    scaleX: [1, 0.85, 1.12, 1, 1],
    scaleY: [1, 0.85, 1.12, 1, 1],
  },
  parts: [
    {
      art: (
        <>
          <Gradients names={["body"]} />
          <Path
            d="M16 8h16l3 6h6a4 4 0 0 1 4 4v19a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4h6z"
            fill={fill("body")}
            {...OUTLINE}
          />
          <Circle cx={39} cy={20} r={2} fill="#FF8A3D" />
        </>
      ),
    },
    {
      motion: {
        at: [0, 0.15, 0.4, 0.6, 1],
        scaleX: [1, 0.55, 1.25, 1, 1],
        scaleY: [1, 0.55, 1.25, 1, 1],
        pivot: [24, 27],
      },
      art: (
        <>
          <Gradients names={["lens"]} />
          <Circle cx={24} cy={27} r={10.5} fill={OUTLINE.stroke} />
          <Circle cx={24} cy={27} r={8} fill={fill("lens")} />
          <Circle cx={21} cy={24} r={2.6} fill="#FFFFFF" />
        </>
      ),
    },
    {
      motion: {
        at: [0, 0.2, 0.34, 0.65, 1],
        opacity: [0, 0, 1, 0, 0],
        scaleX: [0.3, 0.3, 1.4, 1.8, 0.3],
        scaleY: [0.3, 0.3, 1.4, 1.8, 0.3],
        pivot: [38, 11],
      },
      art: <Path d="M38 0l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#FFFFFF" />,
    },
  ],
};

function chartBar(x: number, y: number, gradient: Gradient, delay: number): Part {
  return {
    motion: {
      at: [0, delay, delay + 0.3, delay + 0.45, 1],
      scaleY: [1, 0.2, 1.2, 1, 1],
      pivot: [24, 43],
    },
    art: (
      <>
        <Gradients names={[gradient]} />
        <Rect x={x} y={y} width={10} height={43 - y} rx={2.5} fill={fill(gradient)} {...OUTLINE} />
        <Path d={`M${x + 3} ${y + 4}v6`} {...SHINE} />
      </>
    ),
  };
}

const chart: Drawing = {
  parts: [
    chartBar(5, 26, "blue", 0.05),
    chartBar(19, 18, "green", 0.2),
    chartBar(33, 9, "gold", 0.35),
  ],
};

const egg: Drawing = {
  motion: {
    at: [0, 0.12, 0.28, 0.44, 0.6, 0.76, 1],
    rotate: [0, -20, 17, -13, 9, -4, 0],
    pivot: [24, 44],
  },
  parts: [
    {
      art: (
        <>
          <Gradients names={["shell"]} />
          <Path
            d="M24 4c9 0 16 15 16 25a16 15 0 0 1-32 0c0-10 7-25 16-25z"
            fill={fill("shell")}
            {...OUTLINE}
          />
          <Circle cx={17} cy={25} r={4} fill="#A98BFA" />
          <Circle cx={30} cy={34} r={5} fill="#A98BFA" />
          <Circle cx={29} cy={16} r={2.6} fill="#A98BFA" />
          <Path d="M15 20c2-6 4-9 7-11" {...SHINE} />
        </>
      ),
    },
    {
      motion: {
        at: [0, 0.35, 0.6, 0.8, 1],
        scaleX: [1, 0.2, 1.9, 1, 1],
        scaleY: [1, 0.2, 1.9, 1, 1],
        rotate: [0, -45, 45, 0, 0],
        pivot: [41, 12],
      },
      art: (
        <Path
          d="M41 6l1.6 4.4L47 12l-4.4 1.6L41 18l-1.6-4.4L35 12l4.4-1.6z"
          fill="#FFCB45"
          {...OUTLINE}
          strokeWidth={1.4}
        />
      ),
    },
  ],
};

const DRAWINGS: Record<string, Drawing> = {
  index: igloo,
  training: dumbbell,
  register: camera,
  progress: chart,
  collection: egg,
};

export const iconAnimationMs = (name: string) => DRAWINGS[name]?.durationMs ?? 650;

type MovingProps = {
  motion?: Motion;
  progress: SharedValue<number>;
  size: number;
  children: React.ReactNode;
};

function Moving({ motion, progress, size, children }: MovingProps) {
  const [pivotX, pivotY] = motion?.pivot ?? [GRID / 2, GRID / 2];
  const movement = useAnimatedStyle(() => {
    if (!motion) return {};
    const value = (track: number[] | undefined, rest: number) =>
      track ? interpolate(progress.value, motion.at, track) : rest;
    return {
      opacity: value(motion.opacity, 1),
      transform: [
        { translateY: (value(motion.y, 0) * size) / GRID },
        { rotate: `${value(motion.rotate, 0)}deg` },
        { scaleX: value(motion.scaleX, 1) },
        { scaleY: value(motion.scaleY, 1) },
      ],
    };
  });
  const transformOrigin = `${(pivotX / GRID) * 100}% ${(pivotY / GRID) * 100}%`;

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin }, movement]}>
      {children}
    </Animated.View>
  );
}

type TabIconProps = { name: string; size: number; progress: SharedValue<number> };

export function TabIcon({ name, size, progress }: TabIconProps) {
  const drawing = DRAWINGS[name] ?? egg;
  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden>
      <Moving motion={drawing.motion} progress={progress} size={size}>
        {drawing.parts.map((part, index) => (
          <Moving key={index} motion={part.motion} progress={progress} size={size}>
            <Svg width={size} height={size} viewBox={`0 0 ${GRID} ${GRID}`}>
              {part.art}
            </Svg>
          </Moving>
        ))}
      </Moving>
    </View>
  );
}
