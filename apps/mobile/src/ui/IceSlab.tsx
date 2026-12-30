import { StyleSheet } from "react-native";
import Svg, { Defs, Ellipse, LinearGradient, Path, Rect, Stop } from "react-native-svg";

export const SNOW_OVERHANG = 10;
const SNOW_HEIGHT = 48;
const SLAB_RADIUS = 24;
const SLAB_STEP = 5;

const MOUNDS = [
  { end: 0.16, peak: -11, edge: -2 },
  { end: 0.25, peak: -5, edge: -3 },
  { end: 0.47, peak: -9, edge: 1 },
  { end: 0.56, peak: -3, edge: 0 },
  { end: 0.7, peak: -11, edge: -3 },
  { end: 0.79, peak: -4, edge: -1 },
];

const DRIPS = [
  { shift: -2, halfWidth: 12, base: 8, tip: 24 },
  { shift: 3, halfWidth: 8, base: 6, tip: 15 },
  { shift: -1, halfWidth: 10, base: 9, tip: 31 },
  { shift: 2, halfWidth: 9, base: 7, tip: 19 },
];

const SAGS = [13, 5, 11, 6, 12];

const SPARKLES = [
  { at: 0.09, y: -3, rx: 7 },
  { at: 0.36, y: -2, rx: 9 },
  { at: 0.64, y: -4, rx: 6 },
  { at: 0.9, y: -1, rx: 5 },
];

function snowPath(width: number, columns: number) {
  const column = width / columns;
  const top: string[] = [];
  let from = SLAB_RADIUS;
  for (const { end, peak, edge } of [...MOUNDS, { end: 1, peak: -8, edge: 0 }]) {
    const to = end === 1 ? width - SLAB_RADIUS : end * width;
    const span = to - from;
    top.push(`C${from + span * 0.2} ${peak} ${from + span * 0.7} ${peak} ${to} ${edge}`);
    from = to;
  }

  const bottom: string[] = [];
  let right = width - 26;
  for (let gap = columns - 1; gap > 0; gap -= 1) {
    const { shift, halfWidth, base, tip } = DRIPS[(gap - 1) % DRIPS.length]!;
    const x = gap * column + shift;
    const sag = SAGS[gap % SAGS.length]!;
    bottom.push(
      `Q${(right + x + halfWidth) / 2} ${sag} ${x + halfWidth} ${base}`,
      `C${x + 3} ${base + 2} ${x + 5} ${tip} ${x} ${tip}`,
      `C${x - 5} ${tip} ${x - 2} ${base + 3} ${x - halfWidth} ${base + 1}`,
    );
    right = x - halfWidth;
  }

  return [
    `M0 24C-1 9 8 -1 ${SLAB_RADIUS} -2`,
    ...top,
    `C${width - 9} -1 ${width + 1} 7 ${width} 17`,
    `C${width} 23 ${width - 6} 22 ${width - 7} 17`,
    `C${width - 9} 11 ${width - 16} 9 ${width - 26} 9`,
    ...bottom,
    `Q${(right + 22) / 2} ${SAGS[0]} 22 9`,
    "C13 10 10 17 9 24C8 33 0 32 0 24Z",
  ].join("");
}

type IceSlabProps = { width: number; height: number; columns: number };

export function IceSlab({ width, height, columns }: IceSlabProps) {
  const snow = snowPath(width, columns);
  return (
    <>
      <Svg width={width} height={height + SLAB_STEP} style={styles.slab}>
        <Defs>
          <LinearGradient id="slab" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#17364F" />
            <Stop offset="1" stopColor="#0E2438" />
          </LinearGradient>
        </Defs>
        <Rect y={SLAB_STEP} width={width} height={height} rx={SLAB_RADIUS} fill="#06131F" />
        <Rect width={width} height={height} rx={SLAB_RADIUS} fill="url(#slab)" />
      </Svg>
      <Svg
        width={width}
        height={SNOW_HEIGHT}
        viewBox={`0 ${-SNOW_OVERHANG} ${width} ${SNOW_HEIGHT}`}
        style={styles.snow}
      >
        <Defs>
          <LinearGradient id="snow" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#EEF8FF" />
            <Stop offset="1" stopColor="#8FBFDD" />
          </LinearGradient>
        </Defs>
        <Path d={snow} fill="#06131F" opacity={0.4} translateY={3} />
        <Path d={snow} fill="url(#snow)" />
        {SPARKLES.map(({ at, y, rx }) => (
          <Ellipse key={at} cx={at * width} cy={y} rx={rx} ry={1.6} fill="#FFFFFF" opacity={0.8} />
        ))}
      </Svg>
    </>
  );
}

const styles = StyleSheet.create({
  slab: { position: "absolute", top: 0, left: 0 },
  snow: { position: "absolute", top: -SNOW_OVERHANG, left: 0 },
});
