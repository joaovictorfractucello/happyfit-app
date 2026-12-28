import type { PenguinStage } from "@happyfit/shared";
import ADULTO_BLINK from "../../../assets/penguin/adulto-piscando.png";
import ADULTO from "../../../assets/penguin/adulto.png";
import FILHOTE_BLINK from "../../../assets/penguin/filhote-piscando.png";
import FILHOTE from "../../../assets/penguin/filhote.png";
import JOVEM_BLINK from "../../../assets/penguin/jovem-piscando.png";
import JOVEM from "../../../assets/penguin/jovem.png";

export type StageLook = {
  source: number;
  blinkSource: number;
  aspectRatio: number;
  heightScale: number;
};

// Heights when two stages share a scene, in every species: the head must never shrink with age.
export const GROWTH: Record<PenguinStage["id"], number> = { filhote: 0.6, jovem: 1, adulto: 1.25 };

export const STAGE_LOOKS: Record<PenguinStage["id"], StageLook> = {
  filhote: {
    source: FILHOTE,
    blinkSource: FILHOTE_BLINK,
    aspectRatio: 329 / 488,
    heightScale: 1,
  },
  jovem: {
    source: JOVEM,
    blinkSource: JOVEM_BLINK,
    aspectRatio: 320 / 590,
    heightScale: 1.1,
  },
  adulto: {
    source: ADULTO,
    blinkSource: ADULTO_BLINK,
    aspectRatio: 351 / 668,
    heightScale: 1.2,
  },
};
