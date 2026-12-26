export const INTRO_MS = 2400;
export const ZOOM_MS = 550;
export const REVEAL_MS = 300;
export const EXIT_MS = ZOOM_MS + REVEAL_MS;

export const SLIDE = { startsAt: 950, lasts: 520 };
export const FLASH = { startsAt: ZOOM_MS * 0.5, lasts: ZOOM_MS * 0.5 };

export type StrokeTiming = {
  traceStartsAt: number;
  traceLasts: number;
  fillStartsAt: number;
  fillLasts: number;
  fadesAt: number;
  fadeLasts: number;
};

export function symbolTiming(index: number): StrokeTiming {
  return {
    traceStartsAt: 100 + index * 140,
    traceLasts: 680,
    fillStartsAt: 640 + index * 80,
    fillLasts: 260,
    fadesAt: 820,
    fadeLasts: 200,
  };
}

export function letterTiming(index: number): StrokeTiming {
  return {
    traceStartsAt: 1250 + index * 50,
    traceLasts: 450,
    fillStartsAt: 1600 + index * 50,
    fillLasts: 240,
    fadesAt: 1780 + index * 50,
    fadeLasts: 200,
  };
}

export function easeInOut(progress: number) {
  "worklet";
  return progress < 0.5 ? 8 * progress ** 4 : 1 - (2 - 2 * progress) ** 4 / 2;
}
