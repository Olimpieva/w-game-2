import { sprites as props } from "assets/game/props/atlas.json";
import type { GuestFrame } from "entities/guest";
import { stops, walkEnd, type Direction } from "entities/stage";

import { getStandX, type Camera } from "./camera";
import type { Images } from "./images";
import { createTransition, eveningAt } from "./lighting";
import { gateIndex } from "./portal";
import { drawShadow } from "./sprites";

export type SceneFrame = {
  position: number;
  direction: Direction | 0;
  facing: Direction;
  active: number | null;
  light: number;
  portalReveal: number;
  calendarTime?: number;
  ceremonyTime: number;
  reducedMotion: boolean;
  guest: GuestFrame[] | null;
  goodbye: GuestFrame | null;
  fireworks?: number;
};

const wings = ["sparrow-up", "sparrow-level", "sparrow-down", "sparrow-level"] as const;
const transfer = stops.findIndex(({ id }) => id === "transfer");
const poses = new WeakMap<HTMLCanvasElement, ReturnType<typeof createTransition>>();

const drawBird = (
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  rect: number[],
  x: number,
  y: number,
  scale: number,
  facing: Direction,
) => {
  const [sx, sy, sw, sh] = rect;
  const w = sw * scale;
  const h = sh * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // Тёплая кайма по силуэту отделяет птицу от пёстрых цветов на другом берегу.
  ctx.shadowColor = "#38190dd9";
  ctx.shadowOffsetY = h * 0.04;
  ctx.shadowBlur = h * 0.1;
  ctx.drawImage(image, sx, sy, sw, sh, -w / 2, -h, w, h);
  ctx.shadowColor = "#fff1b7ed";
  ctx.shadowOffsetY = 0;
  ctx.shadowBlur = h * 0.05;
  ctx.drawImage(image, sx, sy, sw, sh, -w / 2, -h, w, h);
  ctx.restore();
};

export const drawActors = (
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  { sparrow }: Images,
  frame: SceneFrame,
) => {
  const { width, unit, stageWidth, feet, base } = camera;
  const { position, direction, facing, reducedMotion, guest, goodbye } = frame;
  const walking = direction !== 0 && !reducedMotion;
  const pose = walking ? 1 + (Math.floor(position * 24) % 4) : 0;
  const proximity = (index: number) => Math.max(0, 1 - 2 * Math.abs(position - index));
  const inset = 0.336 + 0.038 * proximity(transfer) + 0.027 * proximity(gateIndex);
  const x = width / 2 - stageWidth * inset;
  const size = unit * 0.294;
  const atLetter = position === walkEnd && !direction;

  if (guest) {
    const actor = atLetter && goodbye ? goodbye : guest[pose];
    const scale = size / actor.height;
    let poseImage = poses.get(actor.canvas);
    if (!poseImage) {
      poseImage = createTransition(actor.canvas, "guest");
      poses.set(actor.canvas, poseImage);
    }

    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    drawShadow(ctx, x + size * 0.045, feet - unit * 0.009, size * 0.25, 0.18, 0.35);
    drawShadow(ctx, x, feet - unit * 0.005, size * (walking ? 0.24 : 0.145), 0.13, 0.7);
    ctx.restore();
    ctx.save();
    ctx.translate(x, feet);
    ctx.scale(facing * scale, scale);
    ctx.drawImage(poseImage(eveningAt(position)), -actor.canvas.width / 2, -actor.canvas.height);
    ctx.restore();
  }

  if (stops[Math.round(position)].id === "ceremony") return;

  // В атласе воробей одного размера, у кадров разный запас под крылья и фонарь.
  const birdScale = (unit * 0.06) / props["sparrow-level"].rect[3];
  if (atLetter) {
    const boxX = getStandX(camera, position, walkEnd);
    // В сидячей позе лапки на 35 пикселей правее центра кадра.
    drawBird(
      ctx,
      sparrow,
      props["sparrow-rest"].rect,
      boxX - 35 * birdScale,
      base - unit * (stops[walkEnd].height - 0.006),
      birdScale,
      1,
    );
    return;
  }

  const wing = walking ? Math.floor(position * 16) % 4 : 1;
  drawBird(
    ctx,
    sparrow,
    props[wings[wing]].rect,
    x + facing * stageWidth * (0.065 - 0.052 * proximity(gateIndex) - 0.06 * proximity(transfer)),
    feet - size - unit * 0.031,
    birdScale,
    facing,
  );
};
