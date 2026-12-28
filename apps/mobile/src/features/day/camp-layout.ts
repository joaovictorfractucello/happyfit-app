const LANDSCAPE = { ratio: 2560 / 1440, sunX: 0.301, sunTop: 0.42, floorY: 0.77 };
const CAMP = {
  ratio: 1200 / 1548,
  screenShare: 0.86,
  smallestShare: 0.48,
  left: 0.05,
  headX: 0.367,
};
const FIRE = { x: 0.8259, y: 0.862 };

export type Stage = { y: number; height: number };

export type CampLayout = ReturnType<typeof layOutCamp>;

export function layOutCamp(width: number, stage: Stage) {
  const floor = stage.y + stage.height;
  const campWidth = Math.max(
    Math.min(width * CAMP.screenShare, stage.height / CAMP.ratio),
    width * CAMP.smallestShare,
  );
  const campHeight = campWidth * CAMP.ratio;
  const camp = {
    left: width * CAMP.left,
    top: floor - campHeight,
    width: campWidth,
    height: campHeight,
  };

  const sunX = camp.left + campWidth * CAMP.headX;
  const landscapeWidth = Math.max(
    sunX / LANDSCAPE.sunX,
    (width - sunX) / (1 - LANDSCAPE.sunX),
    floor / (LANDSCAPE.floorY * LANDSCAPE.ratio),
  );
  const landscapeHeight = landscapeWidth * LANDSCAPE.ratio;
  const landscapeTop = Math.max(
    floor - landscapeHeight * LANDSCAPE.floorY,
    stage.y - landscapeHeight * LANDSCAPE.sunTop,
  );

  return {
    floor,
    camp,
    landscape: {
      left: sunX - landscapeWidth * LANDSCAPE.sunX,
      top: Math.min(landscapeTop, 0),
      width: landscapeWidth,
      height: landscapeHeight,
    },
    fire: { x: camp.left + camp.width * FIRE.x, y: camp.top + camp.height * FIRE.y },
  };
}
