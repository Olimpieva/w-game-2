import type { GuestLook } from "./Guest.types";

export const DEFAULT_GUEST: GuestLook = {
  model: "woman",
  hair: "mahogany",
  tone: "light",
  color: null,
};

export const SKIN = {
  light: [255, 255, 255],
  tan: [235, 206, 172],
  dark: [180, 146, 113],
};

export const OUTFIT_COLORS = ["teal", "brown", "sage", "terracotta"] as const;

const outfits = {
  woman: {
    teal: "Бирюзовое ципао",
    brown: "Коричневое ципао",
    sage: "Шалфейное ципао",
    terracotta: "Терракотовое ципао",
  },
  man: {
    teal: "Бирюзовый жилет",
    brown: "Коричневый костюм",
    sage: "Светло-зелёная рубашка",
    terracotta: "Терракотовая рубашка под графитовым пиджаком",
  },
};

export const getOutfitLabel = ({ model, color }: GuestLook) => (color ? outfits[model][color] : "");
