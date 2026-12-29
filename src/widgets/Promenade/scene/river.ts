import layout from "assets/game/river/layout.json";

import { getBankView, type Camera } from "./camera";
import type { Images } from "./images";
import { eveningAt, type Texture } from "./lighting";
import { createPetals } from "./petals";
import { createQuay } from "./quay";

// По два пикселя по краям
const bleed = 2;

// Смешиваем края двух рисунков
const makeSeam = (left: Texture, right: Texture, width: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = width + bleed * 2;
  canvas.height = left.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Не удалось соединить панораму");

  const mask = ctx.createLinearGradient(bleed, 0, bleed + width, 0);
  mask.addColorStop(0, "transparent");
  mask.addColorStop(1, "black");
  ctx.drawImage(right, bleed, 0);
  ctx.globalCompositeOperation = "destination-in";
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = "destination-over";
  ctx.drawImage(left, bleed + width - left.width, 0);

  return canvas;
};

const drawBranches = (
  ctx: CanvasRenderingContext2D,
  { width, height, stageWidth }: Camera,
  image: Texture,
  progress: number,
) => {
  const [x, y, w, h] = layout.blossom;
  const [lx, ly, lw, lh] = layout.leaves;
  const shift = Math.sin(progress * Math.PI * 4);
  const drift = Math.cos(progress * Math.PI * 3);

  ctx.drawImage(
    image,
    x,
    y,
    w,
    h,
    stageWidth * (-0.055 - 0.025 * shift),
    height * (-0.028 + drift * 0.006),
    stageWidth * 0.56,
    height * 0.16,
  );
  ctx.drawImage(
    image,
    lx,
    ly,
    lw,
    lh,
    width - stageWidth * (0.32 + drift * 0.02 - 0.27 * progress ** 3),
    height * (-0.024 - 0.006 * shift),
    stageWidth * 0.4,
    height * 0.135,
  );
};

export const createRiver = (ctx: CanvasRenderingContext2D, camera: Camera, images: Images) => {
  const { width, height } = camera;
  const { bank, eveningBank, bankLeft, bankRight, canopy, petals } = images;
  const drawQuay = createQuay(ctx, camera, images);
  const drawPetals = createPetals(ctx, camera, petals);
  const morning = makeSeam(bankLeft, bank, layout.morningOverlap);
  const eveningLeft = makeSeam(bankLeft, eveningBank, layout.morningOverlap);
  const dayRight = makeSeam(bank, bankRight, layout.nightOverlap);
  const night = makeSeam(eveningBank, bankRight, layout.nightOverlap);
  const nightX = bank.width - layout.nightOverlap;

  // Дальний берег рисуется позади перил, поэтому первым идет полупрозрачный вечер.
  const drawBank = (day: Texture, dusk: Texture, x: number, evening: number) => {
    if (evening > 0) {
      ctx.globalAlpha = evening;
      ctx.drawImage(dusk, x, 0);
      ctx.globalAlpha = 1;
    }
    if (evening < 1) ctx.drawImage(day, x, 0);
  };

  return (position: number) => {
    const progress = position / (layout.stops.length - 1);
    const distance = position - layout.ceremonyIndex;
    const evening = eveningAt(position);
    const amber = Math.exp(-((distance / 1.5) ** 2));
    const twilight = Math.min(1, Math.max(0, distance / 4));
    const blue = twilight * twilight * (3 - 2 * twilight);
    const view = getBankView(camera, bank, position);

    ctx.clearRect(0, 0, width, height);
    drawQuay(position, evening);
    drawPetals(position);
    drawBranches(ctx, camera, canopy, progress);

    // Тонируем ближний план
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = `rgba(228,117,43,${amber * 0.2})`;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = `rgba(5,26,64,${blue * 0.55})`;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "destination-over";
    const scale = width / view.width;
    ctx.scale(scale, scale);
    ctx.translate(-view.x, -view.y);
    if (view.x < layout.morningOverlap) {
      drawBank(morning, eveningLeft, -bleed, evening);
      ctx.drawImage(bankLeft, layout.morningOverlap - bankLeft.width, 0);
    }
    if (view.x + view.width > nightX) {
      drawBank(dayRight, night, nightX - bleed, evening);
      ctx.drawImage(bankRight, nightX, 0);
    }
    drawBank(bank, eveningBank, 0, evening);
    ctx.restore();

    return blue;
  };
};
