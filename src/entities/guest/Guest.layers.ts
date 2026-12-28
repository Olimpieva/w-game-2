import brown from "assets/game/avatars/brown.json";
import face from "assets/game/avatars/face.json";
import headsMan from "assets/game/avatars/heads-man.json";
import headsWoman from "assets/game/avatars/heads-woman.json";
import man from "assets/game/avatars/man.json";
import skinMan from "assets/game/avatars/skin-man.json";
import skinWoman from "assets/game/avatars/skin-woman.json";
import woman from "assets/game/avatars/woman.json";
import { sprites as guests } from "assets/game/guests/atlas.json";

import type { Body, GuestLook, Head, OutfitColor } from "./Guest.types";

const poses = ["idle", "walk-1", "walk-2", "walk-3", "walk-4"] as const;
const bodies = { ...man, ...woman, ...brown };
const sprites = { ...guests, ...brown };
const heads = { ...headsMan, ...headsWoman };
const masks = { ...skinMan, ...skinWoman };

const sheets = import.meta.glob<string>(
  [
    "/src/assets/game/guests/man-casual.png",
    "/src/assets/game/guests/woman-mirror.png",
    "/src/assets/game/guests/man-suit*.png",
    "/src/assets/game/guests/woman-qipao*.png",
    "!/src/assets/game/guests/woman-qipao-brown.png",
    "/src/assets/game/avatars/brown-walk.png",
    "/src/assets/game/avatars/heads-*.png",
  ],
  { eager: true, import: "default" },
);

export const getHead = ({ model, hair }: GuestLook): Head => {
  const key = `${model}-side-${hair}` as const;
  const head = heads[key];

  return {
    ...head,
    url: sheets[`/src/assets/game/avatars/${head.file}`],
    mask: face[key],
    split: key === "woman-side-blonde" ? 247 : undefined,
  };
};

const getBody = (key: keyof typeof bodies): Body => {
  const body = bodies[key];
  const mask = masks[key];
  const { file, rect } = sprites[key];
  const folder = key in brown ? "avatars" : "guests";

  return { ...body, mask, rect, url: sheets[`/src/assets/game/${folder}/${file}`] };
};

const getSuffix = (color: OutfitColor) => (color === "teal" ? "" : (`-${color}` as const));

export const getBodies = ({ model, color }: GuestLook): Body[] => {
  const casual = model === "woman" ? "woman-mirror" : "man-casual";
  const outfit = model === "woman" ? "woman-qipao" : "man-suit";
  const key = color ? (`${outfit}${getSuffix(color)}` as const) : casual;

  return poses.map(pose => getBody(`${key}-${pose}`));
};
