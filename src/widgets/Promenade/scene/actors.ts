import type { GuestFrame } from "entities/guest";
import type { Direction } from "entities/stage";

import type { Camera } from "./camera";
import { drawShadow } from "./sprites";

export type SceneFrame = {
  position: number;
  direction: Direction | 0;
  facing: Direction;
  reducedMotion: boolean;
  guest: GuestFrame[] | null;
};

export const drawActors = (ctx: CanvasRenderingContext2D, camera: Camera, frame: SceneFrame) => {
  const { width, unit, stageWidth, feet } = camera;
  const { position, direction, facing, reducedMotion, guest } = frame;
  if (!guest) return;

  const walking = direction !== 0 && !reducedMotion;
  const pose = walking ? 1 + (Math.floor(position * 8) % 4) : 0;
  const x = width / 2 - stageWidth * 0.336;
  const size = unit * 0.294;
  const actor = guest[pose];
  const scale = size / actor.height;

  drawShadow(ctx, x + size * 0.035, feet - unit * 0.008, size * 0.27, 0.19, 0.45);
  drawShadow(ctx, x, feet - unit * 0.006, size * (walking ? 0.25 : 0.145));
  ctx.save();
  ctx.translate(x, feet);
  ctx.scale(facing * scale, scale);
  ctx.drawImage(actor.canvas, -actor.canvas.width / 2, -actor.canvas.height);
  ctx.restore();
};
