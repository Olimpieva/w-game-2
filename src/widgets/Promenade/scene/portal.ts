import { sprites } from "assets/game/shops/atlas.json";
import { stops } from "entities/stage";

import type { Camera } from "./camera";
import type { PortalBackdrop, Sprite } from "./images";
import { drawContact } from "./shadows";
import { drawShadow, drawSprite, spriteScale } from "./sprites";

export const gateIndex = stops.findIndex(({ id }) => id === "gate");
const gate = stops[gateIndex];

// Текстура, центр x/y, размер, непрозрачность, путь до края проема.
const wisps = [
  ["cloud", 365, 591, 612, 305, 0.12, -230],
  ["cloud", 625, 655, 684, 327, 0.14, 252],
  ["mist", 414, 629, 563, 313, 0.42, -315],
  ["mist", 632, 722, 670, 412, 0.52, 288],
  ["mist", 369, 830, 710, 480, 0.48, -328],
  ["mist", 610, 929, 562, 261, 0.38, 315],
  ["cloud", 678, 1104, 691, 374, 0.13, 253],
  ["mist", 395, 1098, 626, 464, 0.46, -285],
  ["mist", 627, 1152, 672, 408, 0.56, 292],
  ["mist", 428, 1223, 617, 208, 0.44, -323],
] as const;

// Общий контур для зала и дымки проходит по внутренней кромке камня,
// огибает фонари и повторяет наклон порога.
const clipOpening = (ctx: CanvasRenderingContext2D) => {
  ctx.beginPath();
  ctx.moveTo(282, 1270);
  ctx.lineTo(278, 738);
  ctx.lineTo(279, 630);
  ctx.lineTo(288, 536);
  ctx.quadraticCurveTo(295, 487, 330, 430);
  ctx.quadraticCurveTo(404, 321, 522, 319);
  ctx.quadraticCurveTo(630, 315, 700, 393);
  ctx.quadraticCurveTo(727, 440, 734, 488);
  ctx.lineTo(719, 494);
  ctx.lineTo(719, 505);
  ctx.quadraticCurveTo(674, 546, 719, 581);
  ctx.lineTo(719, 595);
  ctx.quadraticCurveTo(731, 601, 745, 600);
  ctx.lineTo(751, 853);
  ctx.lineTo(748, 1294);
  ctx.closePath();
  ctx.clip();
};

const drawMist = (
  ctx: CanvasRenderingContext2D,
  cloud: Sprite,
  reveal: number,
  reducedMotion: boolean,
) => {
  if (reveal >= 1) return;

  const t = reveal * reveal * (3 - 2 * reveal);
  const travel = reducedMotion ? 0 : t;
  const density = 1 - t * t;
  // Рассеянный свет связывает отдельные облака в туман.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(512 + side * (147 + travel * 247), 886);
    ctx.scale(330, 490);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    glow.addColorStop(0, "#c8d6ff40");
    glow.addColorStop(1, "#b3c2ff00");
    ctx.globalAlpha = density;
    ctx.fillStyle = glow;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  for (const [key, x, y, w, h, opacity, drift] of wisps) {
    const [sx, sy, sw, sh] = sprites[key].rect;
    ctx.save();
    ctx.translate(x + drift * travel, y);
    if (drift > 0) ctx.scale(-1, 1);
    ctx.globalAlpha = opacity * density;
    ctx.drawImage(cloud.image, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
};

const drawLamps = (ctx: CanvasRenderingContext2D, light: number) => {
  if (light <= 0) return;

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = light;
  for (const [x, y] of [
    [245, 522],
    [742, 548],
  ]) {
    const glow = ctx.createRadialGradient(x, y, 10, x, y, 148);
    glow.addColorStop(0, "#ffe9939e");
    glow.addColorStop(0.35, "#ffae395c");
    glow.addColorStop(1, "#ff902000");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 148, y - 148, 296, 296);
  }
  ctx.restore();
};

export const drawPortal = (
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  x: number,
  portal: Sprite,
  stork: Sprite,
  { cloud, interior }: PortalBackdrop,
  reveal: number,
  reducedMotion: boolean,
) => {
  const { unit, stageWidth, base } = camera;
  const scale = spriteScale(portal, unit * gate.height, stageWidth * gate.maxWidth);
  const [left, top, width, height] = portal.rect;
  const bottom = base + unit * 0.01;
  const span = width * scale;
  if (x + span * 0.65 < 0 || x - span * 0.55 > camera.width) return;

  // Край каменной ступени слегка под углом к набережной.
  ctx.save();
  ctx.translate(x, bottom - height * scale * 0.032);
  ctx.transform(1, 0.078, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "multiply";
  drawShadow(ctx, span * 0.04, -span * 0.032, span * 0.6, 0.155, 0.36);
  drawShadow(ctx, 0, 0, span * 0.53, 0.036, 0.62);
  drawContact(ctx, -span * 0.38, 0, span * 0.15);
  drawContact(ctx, span * 0.34, span * 0.008, span * 0.155);
  ctx.restore();
  drawSprite(ctx, portal, x, bottom, scale);

  ctx.save();
  ctx.translate(x - (left + width / 2) * scale, bottom - (top + height) * scale);
  ctx.scale(scale, scale);
  ctx.save();
  clipOpening(ctx);
  drawSprite(ctx, interior, 514, 1300, 1);
  drawMist(ctx, cloud, reveal, reducedMotion);
  ctx.restore();
  drawLamps(ctx, reveal);
  ctx.restore();

  // Оба кадра имеют одинаковую опору. Карта разворачивается перед облаками.
  const bird = reveal >= 0.45 ? { image: stork.image, rect: sprites["stork-map"].rect } : stork;
  const size = spriteScale(bird, unit * 0.3, stageWidth * 0.36);
  const center = x - span * 0.161;
  const ground = base + unit * 0.016;
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  drawContact(ctx, center + 35 * size, ground - 13 * size, 70 * size);
  drawContact(ctx, center + 118 * size, ground - 8 * size, 81 * size);
  ctx.restore();
  drawSprite(ctx, bird, center, ground, size);
};
