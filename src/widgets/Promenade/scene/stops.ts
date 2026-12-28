import { stops } from "entities/stage";

import { getStandX, type Camera } from "./camera";
import type { Images } from "./images";
import { drawFootprint } from "./shadows";
import { drawSprite, spriteScale } from "./sprites";

export const drawStops = (
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  images: Images,
  position: number,
) => {
  const { stageWidth, unit, base } = camera;

  for (let index = Math.floor(position); index <= Math.ceil(position); index++) {
    const { id, height, maxWidth } = stops[index];
    if (id !== "mirror" && id !== "silk") continue;

    const main = images[id];
    const x = getStandX(camera, position, index);
    const scale = spriteScale(main, height * unit, maxWidth * stageWidth);
    drawFootprint(ctx, id, x, base, main.rect[2] * scale, main.rect[3] * scale);
    drawSprite(ctx, main, x, base, scale);
  }
};
