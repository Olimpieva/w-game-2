import type { Camera } from "./camera";

// Три залпа раскрываются по очереди и замирают как часть иллюстрации.
const shells = [
  { delay: 0.3, duration: 1.8, rays: 39, color: "#ffb043" },
  { delay: 1.1, duration: 1.6, rays: 33, color: "#ff9363" },
  { delay: 1.9, duration: 1.3, rays: 23, color: "#ffda85" },
];

export const fireworksDuration = Math.max(...shells.map(({ delay, duration }) => delay + duration));

export const getFireworks = (
  { width, height, stageWidth, skyTop, base, unit }: Camera,
  seconds: number,
  reducedMotion: boolean,
) => {
  // Между заголовком и воробьем на ящике. В альбомной ориентации свободнее по краям.
  const wide = width > height * 1.25;
  const skyHeight = Math.max(0, Math.min(height * 0.15, base - unit * 0.32 - skyTop));
  const scale = Math.min(stageWidth, skyHeight * 2.8);
  const positions = wide
    ? [
        [width * 0.17, height * 0.3, stageWidth * 0.174],
        [width * 0.83, height * 0.255, stageWidth * 0.134],
        [width * 0.29, height * 0.23, stageWidth * 0.081],
      ]
    : [
        [width * 0.22, skyTop + skyHeight * 0.52, scale * 0.162],
        [width * 0.79, skyTop + skyHeight * 0.4, scale * 0.124],
        [width * 0.5, skyTop + skyHeight * 0.25, scale * 0.08],
      ];

  return shells.map(({ delay, duration, rays, color }, index) => {
    const [x, y, radius] = positions[index];
    const t = reducedMotion ? 1 : Math.max(0, Math.min(1, (seconds - delay) / duration));
    const spread = 1 - (1 - t) ** 3;
    return {
      x,
      y,
      radius: radius * spread,
      opacity: Math.min(1, t * 5) * (1 - 0.1 * t),
      rise: 0.18 * (1 - t * t),
      rays,
      color,
    };
  });
};

type Burst = ReturnType<typeof getFireworks>[number];

// Сохраняем три участка под залпами, без копии всего экрана Retina и чтения пикселей в JS.
export const captureSky = (ctx: CanvasRenderingContext2D, camera: Camera) => {
  const patches = getFireworks(camera, fireworksDuration, false).map(({ x, y, radius }) => {
    const margin = Math.ceil(radius * 1.5) + 2;
    const left = Math.round(x) - margin;
    const top = Math.round(y) - margin;
    const side = margin * 2;
    const patch = document.createElement("canvas");
    patch.width = patch.height = side;
    const layer = patch.getContext("2d");
    if (!layer) throw new Error("Не удалось сохранить фон салюта");
    layer.drawImage(ctx.canvas, left, top, side, side, 0, 0, side, side);
    return { patch, left, top };
  });

  return () => {
    for (const { patch, left, top } of patches) ctx.drawImage(patch, left, top);
  };
};

// Один маленький рисунок на залп. Лучи и свечение не зависят от размера игрового холста.
const paintBurst = (burst: Burst, ratio: number) => {
  const { color, rays } = burst;
  const radius = Math.min(192, Math.ceil(burst.radius));
  const pad = Math.ceil(radius * 1.45);
  const image = document.createElement("canvas");
  image.width = image.height = pad * 2;
  const ctx = image.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Не удалось нарисовать салют");
  ctx.translate(pad, pad);
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  halo.addColorStop(0, "#ffe9a7ce");
  halo.addColorStop(0.17, color + "4a");
  halo.addColorStop(0.55, color + "20");
  halo.addColorStop(1, color + "00");
  ctx.fillStyle = halo;
  ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius);

  const tail = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  tail.addColorStop(0, "#ffce7e14");
  tail.addColorStop(0.56, color);
  tail.addColorStop(1, "#ffefbc8a");
  ctx.lineCap = "round";
  const sparks = new Path2D();
  const lines = [new Path2D(), new Path2D()];
  const thickness = Math.max(0.94 * ratio, radius * 0.02);
  const dot = (x: number, y: number, size: number) => {
    sparks.moveTo(x + size, y);
    sparks.arc(x, y, size, 0, Math.PI * 2);
  };

  for (let i = 0; i < rays; i++) {
    const angle = (2 * Math.PI * (i + 0.2 * Math.sin(i * 5))) / rays;
    const length = radius * (0.75 + 0.18 * Math.cos(i * 9) + 0.07 * Math.sin(i * 3.2));
    const dx = Math.cos(angle) * length;
    const dy = Math.sin(angle) * length;
    const drop = length * 0.26;
    const tip = thickness * (i % 3 ? 0.76 : 1.2);
    const start = 0.08 + 0.12 * (1 + Math.cos(i * 7));
    const line = lines[i % 3 ? 0 : 1];
    line.moveTo(dx * start, dy * start);
    line.quadraticCurveTo(dx * 0.56, dy * 0.56, dx * 0.89, dy * 0.89 + drop * 0.8);
    dot(dx, dy + drop, tip);
    if (i % 3) dot(dx * 1.12, dy * 1.12 + drop * 1.26, tip * 0.57);
    if (i % 2 === 0) dot(dx * 0.43, dy * 0.43 + drop * 0.2, tip * 0.8);
  }

  ctx.strokeStyle = color + "38";
  ctx.lineWidth = thickness * 2.4;
  for (const line of lines) ctx.stroke(line);
  ctx.strokeStyle = tail;
  ctx.lineWidth = thickness * 0.68;
  ctx.stroke(lines[0]);
  ctx.lineWidth = thickness * 1.07;
  ctx.stroke(lines[1]);
  ctx.fillStyle = "#fff6c1";
  ctx.fill(sparks);
  return { image, scale: pad / radius };
};

export const createFireworks = (ctx: CanvasRenderingContext2D, camera: Camera) => {
  const sizes = getFireworks(camera, fireworksDuration, false);
  const sprites: ReturnType<typeof paintBurst>[] = [];

  return (seconds: number, reducedMotion: boolean) => {
    const bursts = getFireworks(camera, seconds, reducedMotion);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const [i, { x, y, radius, opacity, rise }] of bursts.entries()) {
      if (!radius) continue;

      const { image, scale } = (sprites[i] ??= paintBurst(sizes[i], camera.ratio));
      const half = radius * scale;
      ctx.globalAlpha = opacity;
      ctx.drawImage(image, x - half, y - half - rise * radius, half * 2, half * 2);
    }
    ctx.restore();
  };
};
