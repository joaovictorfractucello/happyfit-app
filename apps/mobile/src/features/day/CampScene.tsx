import { useRef } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { layOutCamp, type Stage } from "./camp-layout";
import { CAMP_LOOP_MS } from "./camp-moment";
import { Campfire, FireGlow } from "./Campfire";
import { Ground, Landscape } from "./CampLandscape";
import { CampSparks } from "./CampSparks";
import { SlidingPenguin } from "./SlidingPenguin";
import { Snowfall } from "./Snowfall";
import { VICTORY } from "./victory-moment";
import { useWavePhase } from "./Wave";

const SCENE_IMAGES = 4;

type CampSceneProps = { stage: Stage; moment: SharedValue<number>; onReady: () => void };

export function CampScene({ stage, moment, onReady }: CampSceneProps) {
  const { width } = useWindowDimensions();
  const layout = layOutCamp(width, stage);
  const { camp, fire } = layout;
  const clock = useWavePhase(CAMP_LOOP_MS);
  const loadedImages = useRef(0);

  function countLoadedImage() {
    loadedImages.current += 1;
    if (loadedImages.current === SCENE_IMAGES) onReady();
  }

  const joltStyle = useAnimatedStyle(() => {
    const age = moment.value - VICTORY.burst;
    const jolt = age <= 0 ? 0 : Math.exp(-6 * age);
    return {
      transform: [{ translateY: 4 * jolt * Math.sin(age * 48) }, { scale: 1 + 0.035 * jolt }],
    };
  });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View style={[StyleSheet.absoluteFill, joltStyle]}>
        <Landscape layout={layout} onImageLoad={countLoadedImage} />
        <View style={[styles.camp, camp]}>
          <FireGlow moment={moment} clock={clock} />
        </View>
        <Ground layout={layout} />
        <View style={[styles.camp, camp]}>
          <Campfire moment={moment} onImageLoad={countLoadedImage} />
          <SlidingPenguin
            width={camp.width}
            moment={moment}
            clock={clock}
            onImageLoad={countLoadedImage}
          />
        </View>
        <CampSparks fire={fire} moment={moment} clock={clock} />
      </Animated.View>
      <Snowfall width={width} height={layout.floor} moment={moment} clock={clock} />
    </View>
  );
}

const styles = StyleSheet.create({ camp: { position: "absolute" } });
