import { useRef } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { useAnimatedStyle, useDerivedValue, type SharedValue } from "react-native-reanimated";
import { colors } from "../../ui/theme";
import type { Stage } from "../day/camp-layout";
import { VICTORY } from "../day/victory-moment";
import { useWavePhase } from "../day/Wave";
import { Light, WHITE } from "../hatch/light";
import { Burst } from "../hatch/particles";
import { ShockRings } from "../hatch/ShockRings";
import { layOutLaunch } from "./launch-layout";
import { LAUNCH_LOOP_MS, shock } from "./launch-moment";
import { LaunchClouds } from "./LaunchClouds";
import { LaunchSky, ShootingStar, SPACE, Sparkles, SpeedLines, Stars } from "./LaunchSky";
import { Rocket } from "./Rocket";

const SCENE_IMAGES = 3;
const BURST_AT_MS = VICTORY.burst * 1000;
const RINGS = { rings: 2, color: colors.level, light: WHITE };
const STAR_GOLD = "#FFD25E";

type LaunchSceneProps = {
  stage: Stage;
  levels: { before: number; after: number };
  moment: SharedValue<number>;
  onReady: () => void;
};

export function LaunchScene({ stage, levels, moment, onReady }: LaunchSceneProps) {
  const { width, height } = useWindowDimensions();
  const layout = layOutLaunch({ width, height }, stage);
  const clock = useWavePhase(LAUNCH_LOOP_MS);
  const elapsedMs = useDerivedValue(() => moment.value * 1000);
  const loadedImages = useRef(0);

  function countLoadedImage() {
    loadedImages.current += 1;
    if (loadedImages.current === SCENE_IMAGES) onReady();
  }

  const flashStyle = useAnimatedStyle(() => ({ opacity: 0.12 + 0.6 * shock(moment.value, 2) }));

  return (
    <View style={[StyleSheet.absoluteFill, styles.scene]} pointerEvents="none">
      <LaunchSky layout={layout} moment={moment} onImageLoad={countLoadedImage} />
      <Stars layout={layout} moment={moment} clock={clock} />
      <Sparkles layout={layout} moment={moment} clock={clock} />
      <ShootingStar layout={layout} moment={moment} clock={clock} />
      <SpeedLines layout={layout} moment={moment} />
      <LaunchClouds depth="behind" layout={layout} moment={moment} />
      <Light
        shape="glow"
        color={colors.brand}
        at={layout.window}
        width={width * 1.4}
        style={flashStyle}
      />
      <Rocket
        layout={layout}
        levels={levels}
        moment={moment}
        clock={clock}
        onImageLoad={countLoadedImage}
      />
      <LaunchClouds depth="front" layout={layout} moment={moment} />
      <ShockRings
        look={RINGS}
        startsAt={BURST_AT_MS}
        clock={elapsedMs}
        center={layout.window}
        size={width * 1.8}
      />
      <Burst
        kind="spark"
        count={18}
        center={layout.window}
        reach={width * 0.3}
        startsAt={BURST_AT_MS}
        clock={elapsedMs}
        color={STAR_GOLD}
        light={WHITE}
      />
      <View style={[styles.ground, { top: layout.floor - 60 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { overflow: "hidden", backgroundColor: SPACE },
  ground: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    experimental_backgroundImage: `linear-gradient(to bottom, ${colors.background}00 0px, ${colors.background}CC 80px, ${colors.background} 130px)`,
  },
});
