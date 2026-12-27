export const VICTORY = {
  fill: 0.75,
  burst: 1.1,
  leap: 1.5,
  title: 2,
  land: 2.4,
  reward: 2.75,
  rewardBar: 3.1,
  end: 5,
} as const;

export function clamp(value: number) {
  "worklet";
  return Math.min(Math.max(value, 0), 1);
}

export function share(moment: number, start: number, end: number) {
  "worklet";
  return clamp((moment - start) / (end - start));
}

export function easeOut(progress: number) {
  "worklet";
  return 1 - (1 - progress) ** 3;
}

export function settle(age: number) {
  "worklet";
  return age <= 0 ? 0 : 1 - Math.exp(-6 * age) * Math.cos(9 * age);
}
