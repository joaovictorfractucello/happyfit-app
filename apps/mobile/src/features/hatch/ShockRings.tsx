import { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { Light, type Point } from "./light";
import type { RarityLook } from "./rarity";
import { easeOut, ramp } from "./timeline";

const RING_GAP_MS = 130;
const RING_MS = 760;

type RingScene = { startsAt: number; clock: SharedValue<number>; center: Point; size: number };

type RingLook = Pick<RarityLook, "rings" | "color" | "light">;

export function ShockRings({ look, startsAt, ...scene }: RingScene & { look: RingLook }) {
  return Array.from({ length: look.rings }, (_, index) => (
    <ShockRing
      key={index}
      startsAt={startsAt + index * RING_GAP_MS}
      color={index % 2 === 0 ? look.color : look.light}
      {...scene}
    />
  ));
}

function ShockRing({ startsAt, clock, center, size, color }: RingScene & { color: string }) {
  const style = useAnimatedStyle(() => {
    const progress = ramp(clock.value, startsAt, RING_MS);
    return {
      opacity: progress > 0 ? (1 - progress) ** 1.5 : 0,
      transform: [{ scale: 0.1 + easeOut(progress) * 0.9 }],
    };
  });
  return <Light shape="ring" color={color} at={center} width={size} style={style} />;
}
