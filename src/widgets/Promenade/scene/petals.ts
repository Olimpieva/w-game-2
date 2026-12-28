import layout from "assets/game/river/layout.json";

import { floorScale, type Camera } from "./camera";

export const scatterPetals = (camera: Camera) => {
  const { stageWidth, ground, height, interval } = camera;
  const depth = height - ground;
  const end = interval * (layout.stops.length - 1) + stageWidth;
  const petals = [];

  // Один и тот же узор при развороте, изменении ориентации и повторном входе в игру.
  let seed = 17072027;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let start = -stageWidth; start < end; start += stageWidth / 10) {
    const x = start + (stageWidth * random()) / 10;
    const y = ground + (0.06 + 0.91 * random()) * depth;
    const count = 1 + Math.floor(random() ** 2 * 4);

    for (let index = 0; index < count; index++) {
      const rect = layout.petalRects[Math.floor(random() * layout.petalRects.length)];
      const py = y + (random() - 0.5) * depth * 0.085;
      const scale = floorScale(camera, py);
      const w = stageWidth * (0.02 + 0.016 * random()) * scale;

      petals.push({
        x: x + (random() - 0.5) * stageWidth * 0.11,
        y: py,
        scale,
        rect,
        w,
        h: ((w * rect[3]) / rect[2]) * 0.92,
        angle: random() * Math.PI - Math.PI / 2,
      });
    }
  }

  return petals;
};

export const createPetals = (
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  image: HTMLImageElement,
) => {
  const { width, height, stageWidth, interval } = camera;
  const petals = scatterPetals(camera);

  return (position: number) => {
    ctx.save();
    ctx.shadowColor = "#59283b88";
    ctx.shadowOffsetY = height * 0.0014;
    ctx.shadowBlur = stageWidth * 0.003;

    for (const petal of petals) {
      const { w, h, scale, angle, rect } = petal;
      const x = width / 2 + (petal.x - position * interval) * scale;
      if (x < -w || x > width + w) continue;

      const [sx, sy, sw, sh] = rect;
      ctx.save();
      ctx.translate(x, petal.y);
      ctx.rotate(angle);
      ctx.drawImage(image, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
      ctx.restore();
    }
    ctx.restore();
  };
};
