import Svg, { Path } from "react-native-svg";

const ICONS = {
  camera:
    "M8.5 3h7l2 3H22v15H2V6h4.5zM12 8.5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 10.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6z",
  gallery:
    "M3 4h18v16H3zM6 16h12l-4-5.5-3 4-2-2.5zM8.5 7.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z",
  text: "M4 4h16v13H9l-5 4zM7 8v2h10V8zm0 4v2h7v-2z",
  lock: "M7 10V7a5 5 0 0 1 10 0v3h2v11H5V10zM9.5 10h5V7a2.5 2.5 0 0 0-5 0z",
} as const;

export type CaptureIconName = keyof typeof ICONS;

export function CaptureIcon({
  name,
  size,
  color,
}: {
  name: CaptureIconName;
  size: number;
  color: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden>
      <Path d={ICONS[name]} fill={color} fillRule="evenodd" />
    </Svg>
  );
}
