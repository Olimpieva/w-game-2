import type { StopId } from "entities/stage";

import { drawShadow } from "./sprites";

// Для каждой опоры — центр по ширине, отступ от низа и радиус в долях рисунка.
type Foot = [x: number, inset: number, radius: number];

const feet: Partial<Record<StopId | "coach", Foot[]>> = {
  mirror: [
    [0.07, 0.018, 0.083],
    [0.18, 0.052, 0.06],
    [0.47, 0.01, 0.088],
    [0.58, 0.034, 0.064],
    [0.69, 0.019, 0.071],
    [0.815, 0.01, 0.073],
  ],
  letter: [[0.5, 0.008, 0.58]],
  transfer: [
    [0.232, 0.029, 0.122],
    [0.388, 0.049, 0.04],
    [0.696, 0.026, 0.044],
    [0.83, 0.018, 0.115],
  ],
  coach: [
    [0.16, 0.103, 0.101],
    [0.581, 0.007, 0.103],
    [0.86, 0.05, 0.084],
  ],
};

export const drawContact = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
) => {
  drawShadow(ctx, x + radius * 0.16, y - radius * 0.05, radius * 1.54, 0.21, 0.36);
  drawShadow(ctx, x, y, radius, 0.126, 0.7);
};

export const drawFootprint = (
  ctx: CanvasRenderingContext2D,
  id: StopId | "coach",
  x: number,
  base: number,
  width: number,
  height: number,
) => {
  // Свет сверху слева. Мягкая тень уходит вправо, плотная остаётся под опорой.
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  const inset = id === "coach" ? 0.098 : 0.054;
  const radius = id === "letter" ? width * 1.06 : width * 0.61;
  drawShadow(ctx, x + height * 0.071, base - height * inset, radius, 0.18, 0.31);

  for (const [center, offset, size] of feet[id] ?? []) {
    drawContact(ctx, x + (center - 0.5) * width, base - height * offset, size * width);
  }
  ctx.restore();
};
