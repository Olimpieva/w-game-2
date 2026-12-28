import { stops } from "entities/stage";

import type { SceneFrame } from "./actors";
import { getStandX, type Camera } from "./camera";
import type { Images } from "./images";
import { drawFootprint } from "./shadows";
import { drawSprite, spriteScale } from "./sprites";

export const drawStops = (
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  images: Images,
  { position, active, light }: SceneFrame,
) => {
  const { stageWidth, unit, base } = camera;

  const lit = active ?? Math.floor(position + 0.18);
  for (let index = Math.floor(position); index <= Math.ceil(position); index++) {
    const { id, height, maxWidth } = stops[index];
    if (id !== "mirror" && id !== "silk") continue;

    const main = images[id];
    const x = getStandX(camera, position, index);
    const scale = spriteScale(main, height * unit, maxWidth * stageWidth);
    drawFootprint(ctx, id, x, base, main.rect[2] * scale, main.rect[3] * scale);
    const level = id === "silk" && index === lit ? light : 0;
    if (level < 1) drawSprite(ctx, main, x, base, scale);
    if (level) {
      ctx.save();
      ctx.globalAlpha = level;
      drawSprite(ctx, images.silkOpen, x, base, scale);
      ctx.restore();
    }
  }
};
