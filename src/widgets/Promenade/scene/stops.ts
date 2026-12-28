import { stops } from "entities/stage";

import type { SceneFrame } from "./actors";
import { getStandX, type Camera } from "./camera";
import { drawCeremony } from "./ceremony";
import type { Images } from "./images";
import { drawPortal } from "./portal";
import { drawFootprint } from "./shadows";
import { drawSprite, spriteScale } from "./sprites";

// Центры плафонов в координатах вырезки drinks-open.
const lanterns = [
  [106, 454],
  [171, 445],
  [242, 437],
  [320, 427],
  [405, 416],
  [489, 418],
];

const lightDrinks = (ctx: CanvasRenderingContext2D, x: number, base: number, scale: number) => {
  ctx.translate(x - 362 * scale, base - 887 * scale);
  ctx.scale(scale, scale);
  ctx.globalCompositeOperation = "screen";
  for (const [cx, cy] of lanterns) {
    const glow = ctx.createRadialGradient(cx, cy, 5, cx, cy, 100);
    glow.addColorStop(0, "#ffe37960");
    glow.addColorStop(0.35, "#ffa72b3b");
    glow.addColorStop(1, "#ff9d2500");
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 100, cy - 100, 200, 200);
  }

  ctx.translate(286, 877);
  ctx.scale(1, 0.2);
  const reflection = ctx.createRadialGradient(0, 0, 0, 0, 0, 450);
  reflection.addColorStop(0, "#ffae4877");
  reflection.addColorStop(1, "#ff9d2500");
  ctx.fillStyle = reflection;
  ctx.fillRect(-450, -450, 900, 900);
};

const positionDate = (calendar: HTMLTimeElement, camera: Camera, x: number, scale: number) => {
  const { base, ratio } = camera;
  // Центр чистого листа (441, 533) от верхнего левого угла вырезки.
  calendar.style.setProperty("--date-x", `${(x - 59 * scale) / ratio}px`);
  calendar.style.setProperty("--date-y", `${(base - 699 * scale) / ratio}px`);
  calendar.style.fontSize = `${(264 * scale) / ratio}px`;
};

export const drawStops = (
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  images: Images,
  frame: SceneFrame,
  calendar: HTMLTimeElement,
) => {
  const { width, stageWidth, unit, base } = camera;
  const { position, active, light } = frame;
  let dateVisible = false;

  // После выхода из зоны лавка ещё ненадолго остаётся освещённой.
  const lit = active ?? Math.floor(position + 0.18);
  for (let index = Math.floor(position); index <= Math.ceil(position); index++) {
    const art = images.locations.get(index);
    if (!art) continue;

    const { id, height, maxWidth } = stops[index];
    const { main, extra, backdrop } = art;
    if (id === "ceremony" && extra) {
      drawCeremony(ctx, camera, frame, main, extra, images.petals);
      continue;
    }

    const level = index === lit ? light : 0;
    const x = getStandX(camera, position, index);
    if (id === "gate" && extra && backdrop) {
      drawPortal(ctx, camera, x, main, extra, backdrop, frame.portalReveal, frame.reducedMotion);
      continue;
    }

    // Остановка всегда стоит у перил, автобус проявляется перед ней на дороге.
    const shelter = id === "transfer";
    const bottom = shelter ? camera.ground + unit * 0.036 : base;
    const center = shelter ? getStandX(camera, position, index, 0.524, bottom) : x;
    const scale = spriteScale(main, height * unit, maxWidth * stageWidth);
    const mainWidth = main.rect[2] * scale;
    const reach = stageWidth * maxWidth * 0.74;
    if (center < -reach || center > width + reach) continue;

    drawFootprint(ctx, id, center, bottom, mainWidth, main.rect[3] * scale);
    if (!extra || shelter || level < 1) drawSprite(ctx, main, center, bottom, scale);

    if (id === "date") {
      positionDate(calendar, camera, x, scale);
      dateVisible = true;
    }

    if (level && extra) {
      ctx.save();
      ctx.globalAlpha = level;
      const size = spriteScale(extra, (shelter ? 0.337 : height) * unit, maxWidth * stageWidth);
      if (shelter) drawFootprint(ctx, "coach", x, base, extra.rect[2] * size, extra.rect[3] * size);
      drawSprite(ctx, extra, x, base, size);
      if (id === "drinks") lightDrinks(ctx, x, base, size);
      ctx.restore();
    }
  }

  calendar.hidden = !dateVisible;
};
