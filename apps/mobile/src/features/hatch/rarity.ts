export const RARITIES = ["common", "uncommon", "rare", "epic", "legendary", "mythic"] as const;
export type Rarity = (typeof RARITIES)[number];

export type Suspense = "shake" | "levitate" | "heartbeat";
export type Drift = "stars" | "gold" | "embers";

export type RarityLook = {
  label: string;
  color: string;
  light: string;
  suspense: Suspense;
  suspenseMs: number;
  shards: number;
  rings: number;
  drift: Drift | null;
  beam: boolean;
  quakes: boolean;
};

const CALM = {
  suspense: "shake",
  drift: null,
  beam: false,
  quakes: false,
} as const;

export const RARITY_LOOKS: Record<Rarity, RarityLook> = {
  common: {
    ...CALM,
    label: "Comum",
    color: "#C3D2DD",
    light: "#F1F7FB",
    suspenseMs: 500,
    shards: 14,
    rings: 0,
  },
  uncommon: {
    ...CALM,
    label: "Incomum",
    color: "#3FD67A",
    light: "#CFFBDD",
    suspenseMs: 700,
    shards: 14,
    rings: 1,
  },
  rare: {
    ...CALM,
    label: "Raro",
    color: "#3B9DFF",
    light: "#CFE6FF",
    suspenseMs: 800,
    shards: 16,
    rings: 2,
  },
  epic: {
    ...CALM,
    label: "Épico",
    color: "#AE5CFF",
    light: "#EBD9FF",
    suspense: "levitate",
    suspenseMs: 1500,
    shards: 18,
    rings: 2,
    drift: "stars",
  },
  legendary: {
    ...CALM,
    label: "Lendário",
    color: "#FFC22E",
    light: "#FFF3D1",
    suspenseMs: 1800,
    shards: 20,
    rings: 3,
    drift: "gold",
    beam: true,
  },
  mythic: {
    label: "Mítico",
    color: "#FF3344",
    light: "#FFD3CF",
    suspense: "heartbeat",
    suspenseMs: 2300,
    shards: 24,
    rings: 3,
    drift: "embers",
    beam: false,
    quakes: true,
  },
};

export function tapPath(target: Rarity): Rarity[] {
  const climbs = RARITIES.slice(1, RARITIES.indexOf(target) + 1);
  return target === "mythic" ? climbs : [...climbs, target];
}

export function parseRarity(value: unknown): Rarity | undefined {
  return RARITIES.find((rarity) => rarity === value);
}
