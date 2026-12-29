import layout from "assets/game/river/layout.json";

import { floorScale, type Camera } from "./camera";
import type { Images } from "./images";

export const createQuay = (ctx: CanvasRenderingContext2D, camera: Camera, images: Images) => {
  const { width, height, stageWidth, ground, railHeight, interval } = camera;
  const [railX, railY, railW, railH] = layout.railRect;
  const [x, y, w, h] = layout.pavingRect;
  const tile = Math.round((railHeight * railW) / railH / layout.farScale);
  const depth = height - ground;
  const strip = Math.max(1, Math.round(height / 840));
  const halfDeck = (stageWidth * layout.deckWidth) / 2;
  const deckRow = (top: number) =>
    ((top / depth) * layout.nearScale) / floorScale(camera, ground + top);
  const shade = ctx.createLinearGradient(0, ground, 0, ground + depth * 0.13);

  shade.addColorStop(0, "#291e2880");
  shade.addColorStop(1, "#291e2800");

  // Выпрямляем швы исходника и считаем перспективу для каждого ряда только при resize.
  const rows = Array.from({ length: Math.ceil(depth / strip) }, (_, index) => {
    const top = index * strip;
    const inset = layout.pavingInset * (1 - top / depth);

    return {
      x: x + inset,
      y: y + (top * h) / depth,
      w: w - inset * 2,
      h: (strip * h) / depth,
      top,
      sy: deckRow(top),
      end: deckRow(Math.min(top + strip, depth)),
      scale: floorScale(camera, ground + top),
    };
  });

  const drawDeck = (distance: number, reach: number) => {
    const { deck } = images;
    if (!deck || Math.abs(distance) > reach + halfDeck) return;

    // У плитки сужение рядов уже есть в рисунке, у настила задаём его в проекции.
    const left = -distance - halfDeck;
    const right = -distance + halfDeck;
    ctx.save();
    ctx.translate(Math.round(width / 2), ground);
    ctx.fillStyle = "#492b26ad";
    for (const { top, scale, sy, end } of rows) {
      const a = Math.round(left * scale);
      const b = Math.round(right * scale);
      ctx.drawImage(
        deck,
        0,
        sy * deck.height,
        deck.width,
        (end - sy) * deck.height,
        a,
        top,
        b - a,
        strip,
      );
      ctx.fillRect(a - 1, top, 2, strip);
      ctx.fillRect(b - 1, top, 2, strip);
    }
    ctx.restore();
  };

  return (position: number, evening: number) => {
    const image = images.quay(evening);
    // Как в разметке набережной, центр нулевой плитки находится под аркой.
    const distance = (position - layout.ceremonyIndex) * interval;
    const offset = distance + tile / 2;
    const reach = (width / 2 + 1) / layout.farScale;
    const first = Math.floor((offset - reach) / tile);

    for (let i = first; i * tile < offset + reach; i++) {
      const start = i * tile - offset;
      const mirror = i % 2 !== 0;
      const left = mirror ? -start - tile : start;
      const right = left + tile;
      const railStart = Math.round(left * layout.farScale);
      const railEnd = Math.round(right * layout.farScale);

      ctx.save();
      ctx.translate(Math.round(width / 2), ground);
      if (mirror) ctx.scale(-1, 1);
      ctx.drawImage(
        image,
        railX,
        railY,
        railW,
        railH,
        railStart,
        -railHeight,
        railEnd - railStart,
        railHeight,
      );

      for (const row of rows) {
        const a = Math.round(left * row.scale);
        const b = Math.round(right * row.scale);
        ctx.drawImage(image, row.x, row.y, row.w, row.h, a, row.top, b - a, strip);
      }
      ctx.restore();
    }

    drawDeck(distance, reach);
    ctx.fillStyle = shade;
    ctx.fillRect(0, ground, width, depth * 0.13);
  };
};
