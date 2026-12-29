import layout from "assets/game/river/layout.json";
import { stops } from "entities/stage";

import type { SceneFrame } from "./actors";
import { getStandX, type Camera } from "./camera";
import type { Sprite } from "./images";
import { drawContact } from "./shadows";
import { drawShadow, drawSprite, spriteScale } from "./sprites";

const { ceremonyIndex, petalRects } = layout;
const stop = stops[ceremonyIndex];

// Координаты макета относительно левого верхнего угла арки.
const width = 319;
const height = 392;
const lanterns = [93, 154, 217];
const poseEnds = [0.14, 0.34, 0.51, 0.64, 0.8, Infinity];
const pillars = [
  [44, 368, 30],
  [266, 389, 39],
];
const blossoms = [
  // Начало на ветке, задержка, время падения, снос ветром, размах, ширина.
  [55, 28, 0, 2.45, 93, 18, 8],
  [60, 31, 0.28, 2.7, 112, 23, 10],
  [44, 32, 0.66, 2.54, 54, 11, 6],
  [35, 26, 0.19, 2.8, -80, 15, 8],
  [44, 41, 0.94, 2.7, 129, 19, 9],
  [77, 32, 0.46, 2.65, 157, 24, 6],
  [64, 32, 0.76, 2.55, 228, 17, 7],
  [17, 40, 0.81, 2.75, 28, 21, 9],
  [33, 41, 1.13, 2.6, 151, 23, 9],
  [31, 36, 1.35, 2.85, 79, 11, 5],
];

export const ceremonyDuration = Math.max(...blossoms.map(([, , delay, fall]) => delay + fall));

const drawLights = (ctx: CanvasRenderingContext2D, time: number) => {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (const [index, x] of lanterns.entries()) {
    const elapsed = time - index * 0.1;
    if (elapsed <= 0) continue;

    const glow = ctx.createRadialGradient(x, 103, 1, x, 103, 29);
    glow.addColorStop(0, "#ffec9a");
    glow.addColorStop(0.21, "#ffd77c95");
    glow.addColorStop(0.51, "#ffac433f");
    glow.addColorStop(1, "#ff983600");
    ctx.globalAlpha = Math.min(1, elapsed / 0.52) * (0.72 + 0.14 * Math.sin(elapsed * 4));
    ctx.fillStyle = glow;
    ctx.fillRect(x - 29, 74, 58, 58);
  }
  ctx.restore();
};

const drawPetals = (
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  time: number,
  foreground: boolean,
) => {
  for (const [index, [sx, sy, delay, fall, wind, sway, w]] of blossoms.entries()) {
    const t = (time - delay) / fall;
    if (t <= 0 || t >= 1 || foreground !== (index % 2 === 1)) continue;

    const phase = index * 1.7;
    const x = sx + wind * t + sway * (Math.sin(t * 11 + phase) - Math.sin(phase));
    const y = sy + t ** 1.16 * (foreground ? 380 : 340) + Math.sin(t * 13 + phase) * 5;
    const [left, top, sw, sh] = petalRects[index % petalRects.length];
    const h = ((w * sh) / sw) * (0.3 + 0.7 * Math.abs(Math.cos(phase + t * 8)));

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(phase + t * 5 - Math.cos(t * 14 + phase) * 0.91);
    ctx.globalAlpha = Math.min(1, t / 0.08, (1 - t) / 0.16) * (foreground ? 0.92 : 0.74);
    ctx.drawImage(image, left, top, sw, sh, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
};

const drawCouple = (ctx: CanvasRenderingContext2D, couple: Sprite, time: number) => {
  // Шесть поз в двух рядах. После поцелуя пара выпрямляется в обратном порядке.
  const bend = Math.min(time, 2.4 - time);
  const pose = poseEnds.findIndex(end => bend < end);
  const [left, top, w, h] = couple.rect;
  const rect = [left + (pose % 3) * w, top + Math.floor(pose / 3) * h, w, h];

  // Общая полутень и отдельные точки опоры под шлейфом и туфлями.
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  drawShadow(ctx, 142, 376, 94, 0.16, 0.3);
  drawContact(ctx, 120, 383, 62);
  drawContact(ctx, 181, 384, 25);
  ctx.restore();
  drawSprite(ctx, { image: couple.image, rect }, 137, 387, 233 / h);
};

export const drawCeremony = (
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  {
    position,
    ceremonyTime,
    reducedMotion,
  }: Pick<SceneFrame, "position" | "ceremonyTime" | "reducedMotion">,
  arch: Sprite,
  couple: Sprite,
  petals: HTMLImageElement,
) => {
  const { archBase, archUnit, stageWidth } = camera;
  const center = getStandX(camera, position, ceremonyIndex, stop.center, archBase);
  const scale = spriteScale(arch, archUnit * stop.height, stageWidth * stop.maxWidth);
  const size = arch.rect[3] * scale;
  const time = reducedMotion && ceremonyTime > 0 ? 1 : ceremonyTime;

  ctx.save();
  ctx.translate(center, archBase);
  ctx.scale(size / height, size / height);
  ctx.translate(-width / 2, -height);
  // Левая опора чуть глубже правой. Обе тени движутся вместе с настилом.
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  for (const [x, y, radius] of pillars) drawContact(ctx, x, y, radius);
  ctx.restore();
  drawSprite(ctx, arch, width / 2, height, height / arch.rect[3]);
  drawLights(ctx, time);
  if (!reducedMotion) drawPetals(ctx, petals, time, false);
  drawCouple(ctx, couple, time);
  if (!reducedMotion) drawPetals(ctx, petals, time, true);
  ctx.restore();
};
