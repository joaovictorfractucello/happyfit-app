export type WaterLayer = {
  color: string;
  lift: number;
  wavelength: number;
  duration: number;
  reverse: boolean;
};

export const FRONT_LAYER: WaterLayer = {
  color: "#1A7DB3",
  lift: -8,
  wavelength: 250,
  duration: 3800,
  reverse: true,
};

export const BACK_LAYERS: WaterLayer[] = [
  { color: "#8AD3F3", lift: 18, wavelength: 230, duration: 6000, reverse: true },
  { color: "#3FA9DC", lift: 6, wavelength: 290, duration: 5500, reverse: false },
];

export const WATER_LAYERS = [...BACK_LAYERS, FRONT_LAYER];
