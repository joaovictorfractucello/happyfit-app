import Svg, { Path } from "react-native-svg";

const GLYPHS = {
  flame: "M13 2c.5 5 7 6.5 7 12.5a8 7.5 0 0 1-16 0C4 11 6 9 7 7c1 1.5 2 2 3 2.5C9.5 6 11 3.5 13 2z",
  drop: "M12 2s7.5 8 7.5 13a7.5 7.5 0 0 1-15 0C4.5 10 12 2 12 2z",
  moon: "M21 14.5A9.5 9.5 0 1 1 9.5 3a8 8 0 0 0 11.5 11.5z",
  sun: "M12 6.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zM10.8 1h2.4v3.6h-2.4zM10.8 19.4h2.4V23h-2.4zM1 10.8h3.6v2.4H1zM19.4 10.8H23v2.4h-3.6zM5 3.3l2.6 2.6-1.7 1.7L3.3 5zM19 3.3 20.7 5l-2.6 2.6-1.7-1.7zM3.3 19l2.6-2.6 1.7 1.7L5 20.7zM20.7 19 19 20.7l-2.6-2.6 1.7-1.7z",
  cutlery:
    "M5 2h1.6v6h1V2h1.8v6h1V2H12v7a3 3 0 0 1-2 2.8V22H7V11.8A3 3 0 0 1 5 9zM20 2v20h-3v-7h-3V9c0-4 2.5-7 6-7z",
  meat: "M14.5 2.5a7 7 0 0 1 1 13.5c-2 .3-3 .8-4 2L6 12.5c1.2-1 1.8-2 2-4a7 7 0 0 1 6.5-6zM5.8 14.5l3.7 3.7-2 1.5a2.3 2.3 0 1 1-3.2 1.1 2.3 2.3 0 1 1 .2-4.4z",
  bread: "M7 3h10a5 5 0 0 1 2.5 9.3V21h-15v-8.7A5 5 0 0 1 7 3z",
  plus: "M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z",
  minus: "M4 10h16v4H4z",
  trash: "M9 2h6v2h5v3H4V4h5zM5.5 8.5h13L17.5 22h-11z",
  check: "M9.5 19.5 2.5 12.5l3-3 4 4 9-9 3 3z",
  barbell:
    "M8 10h8v4H8zM5.5 4.5h2A1.5 1.5 0 0 1 9 6v12a1.5 1.5 0 0 1-1.5 1.5h-2A1.5 1.5 0 0 1 4 18V6a1.5 1.5 0 0 1 1.5-1.5zM16.5 4.5h2A1.5 1.5 0 0 1 20 6v12a1.5 1.5 0 0 1-1.5 1.5h-2A1.5 1.5 0 0 1 15 18V6a1.5 1.5 0 0 1 1.5-1.5zM2 7.5h1.5v9H2a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1zM20.5 7.5H22a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-1.5z",
  scale:
    "M11 3h2v16h-2zM4 5h16v2.2H4zM7 19h10a1.5 1.5 0 0 1 0 3H7a1.5 1.5 0 0 1 0-3zM12 1.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM5 5.5l4 8.5H7.2L5 9.2 2.8 14H1zM19 5.5l4 8.5h-1.8L19 9.2 16.8 14H15zM.8 13.5h8.4a4.2 4.2 0 0 1-8.4 0zM14.8 13.5h8.4a4.2 4.2 0 0 1-8.4 0z",
  walk: "M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9 7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3C14.8 12 16.8 13 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6z",
  run: "M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.9 19.4l1-4.4 2.1 2v6h2v-7.5l-2.1-2 .6-3c1.3 1.5 3.3 2.5 5.5 2.5v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6l1.8-.7-1.6 8.1-4.9-1-.4 2z",
  bolt: "M13 1 4 14h6l-1 9 11-14h-7z",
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
  exit: "M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M9 16.5 4.5 12 9 7.5M5 12h10",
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
