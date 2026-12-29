import type { StopId } from "entities/stage";

import { drawShadow } from "./sprites";

// Для каждой опоры — центр по ширине, отступ от низа и радиус в долях рисунка.
type Foot = [x: number, inset: number, radius: number];

const feet: Partial<Record<StopId | "coach", Foot[]>> = {
  mirror: [
    [0.07, 0.02, 0.105],
    [0.47, 0.012, 0.12],
    [0.59, 0.035, 0.08],
    [0.75, 0.021, 0.15],
    [0.815, 0.012, 0.115],
  ],
  silk: [
    [0.22, 0.049, 0.26],
    [0.61, 0.025, 0.39],
    [0.826, 0.024, 0.16],
  ],
  drinks: [
    [0.23, 0.04, 0.24],
    [0.56, 0.019, 0.36],
    [0.81, 0.014, 0.14],
  ],
  salad: [
    [0.24, 0.045, 0.21],
    [0.55, 0.026, 0.31],
    [0.805, 0.023, 0.14],
  ],
  "main-course": [
    [0.21, 0.06, 0.2],
    [0.56, 0.025, 0.31],
    [0.82, 0.024, 0.16],
  ],
  cake: [
    [0.12, 0.044, 0.1],
    [0.485, 0.023, 0.17],
    [0.81, 0.078, 0.12],
  ],
  letter: [[0.5, 0.019, 0.66]],
  transfer: [
    [0.21, 0.031, 0.18],
    [0.74, 0.024, 0.18],
  ],
  coach: [
    [0.16, 0.106, 0.12],
    [0.581, 0.014, 0.14],
    [0.86, 0.056, 0.117],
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
  const inset = id === "coach" ? 0.085 : 0.035;
  const radius = id === "letter" ? width * 1.18 : width * 0.62;
  drawShadow(ctx, x + height * 0.079, base - height * inset, radius, 0.24, 0.5);

  for (const [center, offset, size] of feet[id] ?? []) {
    drawShadow(ctx, x + (center - 0.5) * width, base - height * offset, size * width, 0.16, 0.8);
  }
};
