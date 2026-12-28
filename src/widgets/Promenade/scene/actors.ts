import { sprites as props } from "assets/game/props/atlas.json";
import type { GuestFrame } from "entities/guest";
import type { Direction } from "entities/stage";

import type { Camera } from "./camera";
import type { Images } from "./images";
import { drawShadow } from "./sprites";

export type SceneFrame = {
  position: number;
  direction: Direction | 0;
  facing: Direction;
  active: number | null;
  light: number;
  reducedMotion: boolean;
  guest: GuestFrame[] | null;
};

const wings = ["sparrow-up", "sparrow-level", "sparrow-down", "sparrow-level"] as const;

const drawBird = (
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  rect: number[],
  x: number,
  y: number,
  h: number,
  facing: Direction,
) => {
  const [sx, sy, sw, sh] = rect;
  const w = (sw * h) / sh;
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
  const { width, unit, stageWidth, feet } = camera;
  const { position, direction, facing, reducedMotion, guest } = frame;
  const walking = direction !== 0 && !reducedMotion;
  const pose = walking ? 1 + (Math.floor(position * 24) % 4) : 0;
  const x = width / 2 - stageWidth * 0.336;
  const size = unit * 0.294;

  if (guest) {
    const actor = guest[pose];
    const scale = size / actor.height;

    drawShadow(ctx, x + size * 0.035, feet - unit * 0.008, size * 0.27, 0.19, 0.45);
    drawShadow(ctx, x, feet - unit * 0.006, size * (walking ? 0.25 : 0.145));
    ctx.save();
    ctx.translate(x, feet);
    ctx.scale(facing * scale, scale);
    ctx.drawImage(actor.canvas, -actor.canvas.width / 2, -actor.canvas.height);
    ctx.restore();
  }

  const wing = walking ? Math.floor(position * 16) % 4 : 1;
  const key = position === 0 ? "sparrow-letter" : wings[wing];
  drawBird(
    ctx,
    sparrow,
    props[key].rect,
    x + facing * stageWidth * 0.065,
    feet - size - unit * 0.031,
    unit * 0.06,
    facing,
  );
};
