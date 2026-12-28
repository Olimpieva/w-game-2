import type { Sprite } from "./images";

export const drawShadow = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  depth = 0.17,
  opacity = 0.66,
) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, depth);
  ctx.globalAlpha *= opacity;
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  gradient.addColorStop(0, "#1c1420");
  gradient.addColorStop(0.45, "#201625b0");
  gradient.addColorStop(1, "#26151900");
  ctx.fillStyle = gradient;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.restore();
};

export const spriteScale = ({ rect }: Sprite, height: number, maxWidth: number) =>
  Math.min(height / rect[3], maxWidth / rect[2]);

export const drawSprite = (
  ctx: CanvasRenderingContext2D,
  { image, rect }: Sprite,
  x: number,
  bottom: number,
  scale: number,
) => {
  const [sx, sy, w, h] = rect;
  const width = w * scale;
  const height = h * scale;

  ctx.drawImage(image, sx, sy, w, h, x - width / 2, bottom - height, width, height);
};
