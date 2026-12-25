import azulBlink from "../../../assets/penguin/filhotes/azul-piscando.webp";
import azul from "../../../assets/penguin/filhotes/azul.webp";
import gentooBlink from "../../../assets/penguin/filhotes/gentoo-piscando.webp";
import gentoo from "../../../assets/penguin/filhotes/gentoo.webp";
import inkayacuBlink from "../../../assets/penguin/filhotes/inkayacu-piscando.webp";
import inkayacu from "../../../assets/penguin/filhotes/inkayacu.webp";
import olhoAmareloBlink from "../../../assets/penguin/filhotes/olho-amarelo-piscando.webp";
import olhoAmarelo from "../../../assets/penguin/filhotes/olho-amarelo.webp";
import saltadorBlink from "../../../assets/penguin/filhotes/saltador-piscando.webp";
import saltador from "../../../assets/penguin/filhotes/saltador.webp";
import { STAGE_LOOKS, type StageLook } from "../penguin/penguin-stages";
import type { Rarity } from "./rarity";

type Hatchling = { name: string; look: StageLook };

export const HATCHLINGS: Record<Rarity, Hatchling> = {
  common: { name: "Pinguim-imperador", look: STAGE_LOOKS.filhote },
  uncommon: {
    name: "Pinguim-gentoo",
    look: { source: gentoo, blinkSource: gentooBlink, aspectRatio: 654 / 949, heightScale: 1 },
  },
  rare: {
    name: "Pinguim-azul",
    look: { source: azul, blinkSource: azulBlink, aspectRatio: 654 / 929, heightScale: 1 },
  },
  epic: {
    name: "Saltador-das-rochas",
    look: { source: saltador, blinkSource: saltadorBlink, aspectRatio: 659 / 969, heightScale: 1 },
  },
  legendary: {
    name: "Pinguim-hoiho",
    look: {
      source: olhoAmarelo,
      blinkSource: olhoAmareloBlink,
      aspectRatio: 653 / 964,
      heightScale: 1,
    },
  },
  mythic: {
    name: "Pinguim-inkayacu",
    look: { source: inkayacu, blinkSource: inkayacuBlink, aspectRatio: 663 / 923, heightScale: 1 },
  },
};
