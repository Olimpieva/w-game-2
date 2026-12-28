import { drawShadow } from "./sprites";

// Для каждой опоры — центр по ширине, отступ от низа и радиус в долях рисунка.
type Foot = [x: number, inset: number, radius: number];

const feet: Record<"mirror" | "silk", Foot[]> = {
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
};

export const drawFootprint = (
  ctx: CanvasRenderingContext2D,
  id: "mirror" | "silk",
  x: number,
  base: number,
  width: number,
  height: number,
) => {
  // Свет сверху слева. Мягкая тень уходит вправо, плотная остаётся под опорой.
  drawShadow(ctx, x + height * 0.079, base - height * 0.035, width * 0.62, 0.24, 0.5);

  for (const [center, offset, size] of feet[id]) {
    drawShadow(ctx, x + (center - 0.5) * width, base - height * offset, size * width, 0.16, 0.8);
  }
};
