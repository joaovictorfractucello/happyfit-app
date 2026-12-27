import Svg, { Path } from "react-native-svg";

const ICONS = {
  camera:
    "M8.5 3h7l2 3H22v15H2V6h4.5zM12 8.5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 10.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6z",
  gallery:
    "M3 4h18v16H3zM6 16h12l-4-5.5-3 4-2-2.5zM8.5 7.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z",
  pencil:
    "M3 21l1.2-5.6L15.4 4.2l4.4 4.4L8.6 19.8zM16.8 2.8l1.2-1.2a1.8 1.8 0 0 1 2.5 0l1.9 1.9a1.8 1.8 0 0 1 0 2.5L21.2 7.2z",
  lock: "M7 10V7a5 5 0 0 1 10 0v3h2v11H5V10zM9.5 10h5V7a2.5 2.5 0 0 0-5 0z",
  send: "M8.5 4 6 6.5l5.5 5.5L6 17.5 8.5 20l8-8z",
  close: "M6.5 4 12 9.5 17.5 4 20 6.5 14.5 12l5.5 5.5-2.5 2.5-5.5-5.5L6.5 20 4 17.5 9.5 12 4 6.5z",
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
