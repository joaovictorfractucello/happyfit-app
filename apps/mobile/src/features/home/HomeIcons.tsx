import Svg, { Path } from "react-native-svg";

const GLYPHS = {
  flame: "M13 2c.5 5 7 6.5 7 12.5a8 7.5 0 0 1-16 0C4 11 6 9 7 7c1 1.5 2 2 3 2.5C9.5 6 11 3.5 13 2z",
  drop: "M12 2s7.5 8 7.5 13a7.5 7.5 0 0 1-15 0C4.5 10 12 2 12 2z",
  moon: "M21 14.5A9.5 9.5 0 1 1 9.5 3a8 8 0 0 0 11.5 11.5z",
  cutlery:
    "M5 2h1.6v6h1V2h1.8v6h1V2H12v7a3 3 0 0 1-2 2.8V22H7V11.8A3 3 0 0 1 5 9zM20 2v20h-3v-7h-3V9c0-4 2.5-7 6-7z",
  meat: "M14.5 2.5a7 7 0 0 1 1 13.5c-2 .3-3 .8-4 2L6 12.5c1.2-1 1.8-2 2-4a7 7 0 0 1 6.5-6zM5.8 14.5l3.7 3.7-2 1.5a2.3 2.3 0 1 1-3.2 1.1 2.3 2.3 0 1 1 .2-4.4z",
  bread: "M7 3h10a5 5 0 0 1 2.5 9.3V21h-15v-8.7A5 5 0 0 1 7 3z",
  plus: "M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z",
  minus: "M4 10h16v4H4z",
  trash: "M9 2h6v2h5v3H4V4h5zM5.5 8.5h13L17.5 22h-11z",
  check: "M9.5 19.5 2.5 12.5l3-3 4 4 9-9 3 3z",
} as const;

export type GlyphName = keyof typeof GLYPHS;

export function Glyph({
  name,
  color,
  size = 20,
}: {
  name: GlyphName;
  color: string;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden>
      <Path d={GLYPHS[name]} fill={color} />
    </Svg>
  );
}

const STROKES = {
  previous: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
} as const;

export function Stroke({
  name,
  color,
  size = 22,
}: {
  name: keyof typeof STROKES;
  color: string;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden>
      <Path
        d={STROKES[name]}
        fill="none"
        stroke={color}
        strokeWidth={2.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
