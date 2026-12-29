import { petalRects } from "assets/game/river/layout.json";
import type { StopId } from "entities/stage";

import type { Sprite } from "./images";
import { eveningAt } from "./lighting";
import { drawContact } from "./shadows";
import { drawShadow, drawSprite } from "./sprites";

// Размеры в пикселях вырезки. Отсчет вверх от нижней границы, включая прозрачное поле.
type Contact = [x: number, inset: number, radius: number];
type Shop = {
  inset: number;
  slope: number;
  closedFit?: [number, number, number, number, number, number];
  contacts?: Contact[];
  lanterns?: boolean;
  petals?: [x: number, inset: number, angle: number][];
};

export const shopBases: Partial<Record<StopId, Shop>> = {
  silk: {
    inset: 31,
    slope: 0.07,
    // Матрица Canvas от нижнего левого угла. Совмещает порог, козырек и фонарь.
    closedFit: [1.04, -0.003, -0.012, 1.006, -23, 5],
    petals: [
      [489, 16, 0.22],
      [464, 8, -0.4],
      [96, 42, 0.34],
    ],
  },
  drinks: {
    inset: 19,
    slope: 0.077,
    lanterns: true,
    petals: [
      [125, 31, 0.38],
      [103, 26, -0.5],
    ],
  },
  "main-course": {
    inset: 24,
    slope: 0.106,
    petals: [
      [172, 49, -0.38],
      [198, 40, 0.27],
      [605, 11, 0.16],
    ],
  },
  salad: {
    inset: 24,
    slope: 0.056,
    // Колесо и две корзины.
    contacts: [
      [184, 33, 75],
      [349, 25, 72],
      [518, 13, 105],
    ],
  },
  cake: {
    inset: 13,
    slope: 0.067,
    contacts: [
      [86, 37, 39],
      [198, 71, 54],
      [335, 13, 84],
      [496, 54, 66],
    ],
  },
};

// Все тени рисуются до лавки. Нижний край изображения повторяет ступени,
// камни и кувшины, а прозрачный запас оставляет место для полутени справа.
const edges = new WeakMap<Sprite, HTMLCanvasElement>();
const edgeHeight = 128;
const padding = 40;
const getEdge = (sprite: Sprite) => {
  const cached = edges.get(sprite);
  if (cached) return cached;

  const [x, y, width, height] = sprite.rect;
  const strip = document.createElement("canvas");
  strip.width = width + padding * 2;
  strip.height = edgeHeight + padding;
  const ctx = strip.getContext("2d");
  if (!ctx) throw new Error("Не удалось подготовить тень лавки");
  const sourceY = y + height - edgeHeight;
  ctx.drawImage(sprite.image, x, sourceY, width, edgeHeight, padding, 0, width, edgeHeight);
  ctx.globalCompositeOperation = "source-in";
  const fade = ctx.createLinearGradient(0, 0, 0, edgeHeight);
  fade.addColorStop(0, "#37283d00");
  fade.addColorStop(0.58, "#37283dee");
  fade.addColorStop(1, "#37283d");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, strip.width, edgeHeight);
  ctx.globalCompositeOperation = "destination-over";
  ctx.shadowColor = "#302237dc";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  ctx.drawImage(strip, 0, 0);
  ctx.shadowColor = "#48354a94";
  ctx.shadowBlur = 21;
  ctx.shadowOffsetX = 12;
  ctx.shadowOffsetY = 3;
  ctx.drawImage(strip, 0, 0);
  edges.set(sprite, strip);
  return strip;
};

// Центры плафонов в координатах вырезки drinks-open.
const lanterns = [
  [106, 454],
  [171, 445],
  [242, 437],
  [320, 427],
  [405, 416],
  [489, 418],
];

const lightDrinks = (ctx: CanvasRenderingContext2D, height: number) => {
  ctx.translate(0, -height);
  ctx.globalCompositeOperation = "screen";
  const radius = 59;
  for (const [cx, cy] of lanterns) {
    const glow = ctx.createRadialGradient(cx, cy, 5, cx, cy, radius);
    glow.addColorStop(0, "#ffe7ad52");
    glow.addColorStop(0.35, "#ffaf5628");
    glow.addColorStop(1, "#ff9d2500");
    ctx.fillStyle = glow;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  }
};

const drawGround = (
  ctx: CanvasRenderingContext2D,
  { slope, inset, contacts }: Shop,
  width: number,
) => {
  ctx.save();
  ctx.transform(1, slope, 0, 1, width / 2, -inset);
  drawShadow(ctx, 55, -60, width * 0.7, 0.23, 0.32);
  if (contacts) drawShadow(ctx, 12, -38, width * 0.54, 0.19, 0.33);
  ctx.restore();
  for (const [cx, dy, radius] of contacts ?? []) {
    drawContact(ctx, cx, -dy, radius);
  }
};

export const drawShop = (
  ctx: CanvasRenderingContext2D,
  shop: Shop,
  closed: Sprite,
  open: Sprite,
  petals: HTMLImageElement,
  {
    x,
    base,
    scale,
    position,
    light,
  }: { x: number; base: number; scale: number; position: number; light: number },
) => {
  const width = closed.rect[2];
  ctx.save();
  ctx.translate(x - (width * scale) / 2, base);
  ctx.scale(scale, scale);
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  drawGround(ctx, shop, width);
  if (!shop.contacts) {
    if (light < 1) {
      ctx.save();
      if (shop.closedFit) ctx.transform(...shop.closedFit);
      ctx.globalAlpha = (1 - light) * 0.8;
      ctx.drawImage(getEdge(closed), -padding, 1 - edgeHeight);
      ctx.restore();
    }
    if (light) {
      ctx.globalAlpha = light * 0.8;
      ctx.drawImage(getEdge(open), -padding, 1 - edgeHeight);
    }
  }
  ctx.restore();

  if (light < 1) {
    ctx.save();
    if (shop.closedFit) ctx.transform(...shop.closedFit);
    drawSprite(ctx, closed, width / 2, 0, 1);
    ctx.restore();
  }
  if (light) {
    ctx.save();
    ctx.globalAlpha = light;
    drawSprite(ctx, open, width / 2, 0, 1);
    if (shop.lanterns) lightDrinks(ctx, open.rect[3]);
    ctx.restore();
  }

  // Лепестки в тени ступени чуть темнее тех, что лежат на открытой дорожке.
  ctx.globalAlpha = 0.62 - eveningAt(position) * 0.24;
  shop.petals?.forEach(([cx, dy, angle], i) => {
    const [sx, sy, sw, sh] = petalRects[i];
    ctx.save();
    ctx.translate(cx, -dy);
    ctx.rotate(angle);
    drawShadow(ctx, 1, 4, 13, 0.3, 0.7);
    ctx.drawImage(petals, sx, sy, sw, sh, -12, -6, 24, 12);
    ctx.restore();
  });
  ctx.restore();
};
