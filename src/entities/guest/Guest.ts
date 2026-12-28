import { loadImage } from "shared/lib";

import { DEFAULT_GUEST, OUTFIT_COLORS, SKIN } from "./Guest.config";
import type { Body, GuestFrame, GuestLook, Head, Layer } from "./Guest.types";

const createContext = (width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Не удалось создать холст персонажа");

  return context;
};

const loadLayer = async ({ url, rect, mask }: Layer, tone: GuestLook["tone"]) => {
  const sheet = await loadImage(url);
  const [x, y, width, height] = rect;
  const context = createContext(width, height);
  const draw = () => context.drawImage(sheet, x, y, width, height, 0, 0, width, height);

  draw();
  if (tone !== "light") {
    context.globalCompositeOperation = "multiply";
    context.fillStyle = `rgb(${SKIN[tone].join(",")})`;
    context.fill(new Path2D(mask), "evenodd");
    context.globalCompositeOperation = "destination-in";
    draw();
  }

  return context.canvas;
};

const drawNeck = (context: CanvasRenderingContext2D, body: Body, tone: GuestLook["tone"]) => {
  const [x, y, width] = body.neck;
  const top = y - body.height * 0.13;
  const cut = body.cut ?? y;
  const tint = (...rgb: number[]) =>
    `rgb(${rgb.map((value, i) => Math.round((value * SKIN[tone][i]) / 255)).join(",")})`;

  const gradient = context.createLinearGradient(0, y, 0, cut + 2);
  gradient.addColorStop(0, tint(205, 142, 100));
  gradient.addColorStop(1, tint(254, 199, 151));
  context.fillStyle = gradient;
  context.fillRect(x - width / 2, top, width, cut - top + 3);

  context.strokeStyle = "#462619";
  context.lineWidth = Math.max(1.6, body.height / 60);
  context.beginPath();
  for (const edge of [x - width / 2, x + width / 2]) {
    context.moveTo(edge, top);
    context.lineTo(edge, cut + 2);
  }
  context.stroke();
};

const compose = (
  body: Body,
  outfit: HTMLCanvasElement,
  head: Head,
  portrait: HTMLCanvasElement,
  tone: GuestLook["tone"],
): GuestFrame => {
  const { width, height } = outfit;
  const [x, y] = body.neck;
  const [hx, hy] = head.neck;
  const scale = body.height / head.height;
  const cut = body.cut ?? y;
  const [left, right, bottom] = body.trim ?? [0, width, cut];

  // Запас для пучка не меняет рост гостя и линию опоры.
  const padding = 44;
  const context = createContext(width + padding * 2, height + padding);
  context.translate(padding, padding);

  const drawHead = (start: number, end: number) => {
    context.save();
    context.translate(x, y);
    if (body.arm) context.rotate(-0.16);
    context.scale(scale, scale);
    const w = portrait.width;
    const h = end - start;
    context.drawImage(portrait, 0, start, w, h, -hx, start - hy, w, h);
    context.restore();
  };

  // Длинные пряди за плечами, лицо и чёлка поверх воротника.
  if (head.split) drawHead(head.split, portrait.height);
  drawNeck(context, body, tone);
  if (body.arm) {
    const w = width - body.arm;
    context.drawImage(outfit, body.arm, 0, w, bottom, body.arm, 0, w, bottom);
  }
  if (bottom > cut) {
    const w = right - left;
    const h = bottom - cut;
    context.drawImage(outfit, left, cut, w, h, left, cut, w, h);
  }
  context.drawImage(outfit, 0, bottom, width, height - bottom, 0, bottom, width, height - bottom);
  drawHead(0, head.split ?? portrait.height);

  return { canvas: context.canvas, width, height };
};

const composeFrames = async (look: GuestLook, bodies: Body[], head: Head) => {
  const [portrait, outfits] = await Promise.all([
    loadLayer(head, look.tone),
    Promise.all(bodies.map(body => loadLayer(body, look.tone))),
  ]);

  return bodies.map((body, i) => compose(body, outfits[i], head, portrait, look.tone));
};

// В памяти остаются только пять собранных поз текущего образа.
let current: { key: string; frames: Promise<GuestFrame[]> } | undefined;

export const loadGuestFrames = (look: GuestLook = DEFAULT_GUEST) => {
  const key = [look.model, look.color, look.hair, look.tone].join("/");
  if (current?.key === key) return current.frames;

  const frames = import("./Guest.layers")
    .then(({ getBodies, getHead }) => composeFrames(look, getBodies(look), getHead(look)))
    .catch(error => {
      if (current?.frames === frames) current = undefined;
      throw error;
    });
  current = { key, frames };

  return frames;
};

export const preloadOutfits = async (look: GuestLook) => {
  const { getBodies } = await import("./Guest.layers");

  // Все пять поз одного наряда лежат на одном листе. Холсты соберём только для выбранного.
  await Promise.all(OUTFIT_COLORS.map(color => loadImage(getBodies({ ...look, color })[0].url)));
};

export const loadFarewell = async (look: GuestLook, sent: boolean) => {
  // У повседневных нарядов нет поз с письмом. Сохраняем выбранный образ.
  if (!look.color) return (await loadGuestFrames(look))[0];

  const { getFarewell, getHead } = await import("./Guest.layers");
  const [frame] = await composeFrames(
    look,
    [getFarewell(look.model, look.color, sent)],
    getHead(look),
  );
  return frame;
};
