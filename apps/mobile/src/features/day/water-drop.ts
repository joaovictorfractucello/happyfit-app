export const DROP_PATH =
  "M180 92C212 176 324 226 324 336A144 144 0 0 1 36 336C36 226 148 176 180 92Z";
const DROP_TOP = 92;
export const DROP_BOTTOM = 480;
export const DROP_BULB_CENTER = 336;
export const DROP_CENTER_X = 180;
export const DROP_FRAME = { x: 28, y: 84, width: 304, height: 404 };

// Waves crest above the level, so an empty drop needs it well below the bottom.
const EMPTIED = DROP_BOTTOM + 30;
const OVERFILLED = DROP_TOP - 24;
const BULB = { centerY: DROP_BULB_CENTER, radius: 144 };
const SIDE = { x: [0, 32, 144, 144], y: [92, 176, 226, 336] } as const;
const SIDE_SAMPLES = 400;

type Curve = readonly [number, number, number, number];

function bezier([start, first, second, end]: Curve, t: number) {
  const rest = 1 - t;
  return rest ** 3 * start + 3 * rest ** 2 * t * first + 3 * rest * t ** 2 * second + t ** 3 * end;
}

function halfWidthsByRow() {
  const halfWidths: number[] = [];
  let sample = 0;
  for (let y = DROP_TOP; y <= DROP_BOTTOM; y++) {
    if (y >= BULB.centerY) {
      halfWidths.push(Math.sqrt(Math.max(BULB.radius ** 2 - (y - BULB.centerY) ** 2, 0)));
      continue;
    }
    while (bezier(SIDE.y, sample / SIDE_SAMPLES) < y) sample++;
    halfWidths.push(bezier(SIDE.x, sample / SIDE_SAMPLES));
  }
  return halfWidths;
}

const HALF_WIDTHS = halfWidthsByRow();
const DROP_AREA = HALF_WIDTHS.reduce((sum, halfWidth) => sum + halfWidth, 0);

export function dropHalfWidthAt(y: number) {
  "worklet";
  return HALF_WIDTHS[Math.round(y) - DROP_TOP] ?? 0;
}

export function waterLevelFor(progress: number) {
  if (progress <= 0) return EMPTIED;
  if (progress >= 1) return OVERFILLED;
  let filled = 0;
  for (let row = HALF_WIDTHS.length - 1; row >= 0; row--) {
    if (filled >= progress * DROP_AREA) return DROP_TOP + row + 1;
    filled += HALF_WIDTHS[row] ?? 0;
  }
  return DROP_TOP;
}
