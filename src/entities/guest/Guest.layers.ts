import brown from "assets/game/avatars/brown.json";
import face from "assets/game/avatars/face.json";
import farewell from "assets/game/avatars/farewell.json";
import headsMan from "assets/game/avatars/heads-man.json";
import headsWoman from "assets/game/avatars/heads-woman.json";
import man from "assets/game/avatars/man.json";
import skinFarewell from "assets/game/avatars/skin-farewell.json";
import skinMan from "assets/game/avatars/skin-man.json";
import skinWoman from "assets/game/avatars/skin-woman.json";
import woman from "assets/game/avatars/woman.json";
import { sprites as guests } from "assets/game/guests/atlas.json";
import { sprites as props } from "assets/game/props/atlas.json";

import type { Body, GuestLook, Head, OutfitColor } from "./Guest.types";

const poses = ["idle", "walk-1", "walk-2", "walk-3", "walk-4"] as const;
const bodies = { ...man, ...woman, ...brown, ...farewell };
const heads = { ...headsMan, ...headsWoman };
const masks = { ...skinMan, ...skinWoman, ...skinFarewell };
const sprites: Record<string, { file: string; rect: number[] }> = { ...guests, ...props };

const sheets = import.meta.glob<string>(
  [
    "/src/assets/game/guests/man-casual.png",
    "/src/assets/game/guests/woman-mirror.png",
    "/src/assets/game/guests/man-suit*.png",
    "/src/assets/game/guests/woman-qipao*.png",
    "!/src/assets/game/guests/woman-qipao-brown.png",
    "/src/assets/game/avatars/brown-walk.png",
    "/src/assets/game/avatars/heads-*.png",
    "/src/assets/game/avatars/farewell-*.png",
    "/src/assets/game/props/farewell.png",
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

  // У коричневого ципао и части жестов с письмом собственные листы поверх старого атласа.
  if ("file" in body)
    return { ...body, mask, url: sheets[`/src/assets/game/avatars/${body.file}`] };

  const { file, rect } = sprites[key];
  const folder = "arm" in body ? "props" : "guests";

  return { ...body, mask, rect, url: sheets[`/src/assets/game/${folder}/${file}`] };
};

const getSuffix = (color: OutfitColor) => (color === "teal" ? "" : (`-${color}` as const));

export const getBodies = ({ model, color }: GuestLook): Body[] => {
  const casual = model === "woman" ? "woman-mirror" : "man-casual";
  const outfit = model === "woman" ? "woman-qipao" : "man-suit";
  const key = color ? (`${outfit}${getSuffix(color)}` as const) : casual;

  return poses.map(pose => getBody(`${key}-${pose}`));
};

export const getFarewell = (model: GuestLook["model"], color: OutfitColor, sent: boolean) =>
  getBody(`${model}-${sent ? "wave" : "letter"}${getSuffix(color)}`);
