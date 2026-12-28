import type { Stage } from "../day/camp-layout";

const ROCKET = { ratio: 1.7966, screenShare: 0.72, windowX: 0.5, windowY: 0.943 };
const SKY = { ratio: 2560 / 1440, zoom: 1.05, firstTop: -0.071, lastTop: 0.444 };

export type LaunchLayout = ReturnType<typeof layOutLaunch>;

export function layOutLaunch(screen: { width: number; height: number }, stage: Stage) {
  const rocketWidth = Math.min(screen.width * ROCKET.screenShare, stage.height / ROCKET.ratio);
  const rocketHeight = rocketWidth * ROCKET.ratio;
  const rocket = {
    left: (screen.width - rocketWidth) / 2,
    top: stage.y + (stage.height - rocketHeight) / 2,
    width: rocketWidth,
    height: rocketHeight,
  };
  const skyWidth = Math.max((screen.height * SKY.zoom) / SKY.ratio, screen.width);

  return {
    screen,
    floor: stage.y + stage.height,
    rocket,
    window: {
      x: rocket.left + rocketWidth * ROCKET.windowX,
      y: rocket.top + rocketWidth * ROCKET.windowY,
    },
    sky: {
      left: (screen.width - skyWidth) / 2,
      width: skyWidth,
      height: skyWidth * SKY.ratio,
      firstTop: screen.height * SKY.firstTop,
      lastTop: screen.height * SKY.lastTop,
    },
  };
}
