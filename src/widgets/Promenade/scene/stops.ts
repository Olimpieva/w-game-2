import { stops } from "entities/stage";

import type { SceneFrame } from "./actors";
import { drawCalendar } from "./calendar";
import { getStandX, type Camera } from "./camera";
import { drawCeremony } from "./ceremony";
import type { Images } from "./images";
import { drawPortal } from "./portal";
import { drawFootprint } from "./shadows";
import { drawShop, shopBases } from "./shops";
import { drawSprite, spriteScale } from "./sprites";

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
    const scale = spriteScale(main, height * unit, maxWidth * stageWidth);
    const shop = shopBases[id];
    const support = base - (shop?.inset ?? 0) * scale;
    const x = getStandX(camera, position, index, stops[index].center, support);
    if (id === "gate" && extra && backdrop) {
      drawPortal(ctx, camera, x, main, extra, backdrop, frame.portalReveal, frame.reducedMotion);
      continue;
    }

    // Остановка всегда стоит у перил, автобус проявляется перед ней на дороге.
    const shelter = id === "transfer";
    const bottom = shelter ? camera.ground + unit * 0.036 : base;
    const center = shelter ? getStandX(camera, position, index, 0.524, bottom) : x;
    const mainWidth = main.rect[2] * scale;
    const reach = stageWidth * maxWidth * 0.74;
    if (center < -reach || center > width + reach) continue;

    if (shop && extra) {
      drawShop(ctx, shop, main, extra, images.petals, { x, base, scale, position, light: level });
      continue;
    }

    drawFootprint(ctx, id, center, bottom, mainWidth, main.rect[3] * scale);
    if (id === "date") {
      drawCalendar(
        ctx,
        camera,
        main,
        calendar,
        x,
        scale,
        frame.reducedMotion ? 0 : frame.calendarTime,
      );
      dateVisible = true;
      continue;
    }

    drawSprite(ctx, main, center, bottom, scale);
    if (shelter && level && extra) {
      ctx.save();
      ctx.globalAlpha = level;
      const size = spriteScale(extra, 0.337 * unit, maxWidth * stageWidth);
      drawFootprint(ctx, "coach", x, base, extra.rect[2] * size, extra.rect[3] * size);
      drawSprite(ctx, extra, x, base, size);
      ctx.restore();
    }
  }

  calendar.hidden = !dateVisible;
};
