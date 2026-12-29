import { stops } from "entities/stage";

import type { Camera } from "./camera";
import type { Sprite } from "./images";
import { drawContact } from "./shadows";
import { drawSprite } from "./sprites";

export const calendarIndex = stops.findIndex(({ id }) => id === "date");
export const calendarDuration = 0.94;

// Опоры относительно середины нижнего края рисунка 1000 × 1232, радиус тени.
const feet = [
  [-428, 33, 96],
  [266, 16, 97],
  [431, 122, 84],
] as const;
const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
const footOffset = ([x, inset]: (typeof feet)[number], angle: number) =>
  x * Math.sin(angle) + inset * (1 - Math.cos(angle));

const poseAt = (time: number) => {
  if (time <= 0 || time >= calendarDuration) return { angle: 0, lift: 0 };

  const left = -0.085;
  const right = 0.055;
  const rebound = -0.018;
  if (time < 0.22) {
    const angle = left * ease(time / 0.22);
    return { angle, lift: footOffset(feet[0], angle) };
  }

  if (time < 0.56) {
    // Полёт по параболе между точками отрыва левой ножки и касания правой.
    const t = (time - 0.22) / 0.34;
    const start = footOffset(feet[0], left);
    const end = footOffset(feet[1], right);
    return {
      angle: left + (right - left) * ease(t),
      lift: start + (end - start) * t + 4 * 82 * t * (1 - t),
    };
  }

  const angle =
    time < 0.78
      ? right + (rebound - right) * ease((time - 0.56) / 0.22)
      : rebound * (1 - ease((time - 0.78) / (calendarDuration - 0.78)));
  return { angle, lift: footOffset(angle > 0 ? feet[1] : feet[0], angle) };
};

export const drawCalendar = (
  ctx: CanvasRenderingContext2D,
  { base, ratio }: Camera,
  sprite: Sprite,
  calendar: HTMLTimeElement,
  x: number,
  scale: number,
  time = 0,
) => {
  const { angle, lift } = poseAt(time);
  const bottom = base - lift * scale;

  // Контактные тени остаются на плитке и тают при отрыве ножек.
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  for (const foot of feet) {
    const [dx, inset, radius] = foot;
    const gap = Math.max(0, lift - footOffset(foot, angle));
    ctx.globalAlpha = Math.max(0, 1 - gap / 72);
    drawContact(ctx, x + dx * scale, base - inset * scale, radius * scale);
  }
  ctx.restore();

  ctx.save();
  ctx.translate(x, bottom);
  ctx.rotate(angle);
  drawSprite(ctx, sprite, 0, 0, scale);
  ctx.restore();

  // Только надпись следует за центром листа. Холст с гостем внутри <time> не двигается.
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  const cx = x + (699 * sin - 59 * cos) * scale;
  const cy = bottom - (699 * cos + 59 * sin) * scale;
  calendar.style.setProperty("--date-x", `${cx / ratio}px`);
  calendar.style.setProperty("--date-y", `${cy / ratio}px`);
  calendar.style.setProperty("--date-angle", `${angle}rad`);
  calendar.style.fontSize = `${(264 * scale) / ratio}px`;
};
