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
      fall: 0.26 * t * t,
      rays,
      color,
    };
  });
};

export const drawFireworks = (
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  seconds: number,
  reducedMotion: boolean,
) => {
  for (const burst of getFireworks(camera, seconds, reducedMotion)) {
    const { x, y, radius, opacity, fall, rays, color } = burst;
    if (!radius) continue;

    ctx.save();
    ctx.translate(x, y);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = opacity;
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    halo.addColorStop(0, "#ffe9a7ce");
    halo.addColorStop(0.17, color + "4a");
    halo.addColorStop(0.55, color + "20");
    halo.addColorStop(1, color + "00");
    ctx.fillStyle = halo;
    ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius);

    // Угол и длина каждой искры постоянны от кадра к кадру.
    const tail = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    tail.addColorStop(0, "#ffce7e14");
    tail.addColorStop(0.56, color);
    tail.addColorStop(1, "#ffefbc8a");
    ctx.strokeStyle = tail;
    ctx.lineCap = "round";
    ctx.shadowColor = color;
    ctx.shadowBlur = camera.ratio * 2.5;
    for (let i = 0; i < rays; i++) {
      const angle = (2 * Math.PI * (i + 0.2 * Math.sin(i * 5))) / rays;
      const length = radius * (0.75 + 0.18 * Math.cos(i * 9) + 0.07 * Math.sin(i * 3.2));
      const dx = Math.cos(angle) * length;
      const dy = Math.sin(angle) * length;
      const drop = length * fall;
      const tip = Math.max(0.94 * camera.ratio, radius * 0.02) * (i % 3 ? 0.76 : 1.2);

      ctx.lineWidth = tip * 0.89;
      const start = 0.08 + 0.12 * (1 + Math.cos(i * 7));
      ctx.beginPath();
      ctx.moveTo(dx * start, dy * start);
      ctx.quadraticCurveTo(dx * 0.56, dy * 0.56, dx * 0.89, dy * 0.89 + drop * 0.8);
      ctx.stroke();
      ctx.fillStyle = i % 4 ? "#fff6c1" : color;
      ctx.beginPath();
      ctx.arc(dx, dy + drop, tip, 0, Math.PI * 2);
      if (i % 3 !== 0) {
        ctx.moveTo(dx * 1.12, dy * 1.12 + drop * 1.26);
        ctx.arc(dx * 1.12, dy * 1.12 + drop * 1.26, tip * 0.57, 0, Math.PI * 2);
      }
      if (i % 2 === 0) {
        ctx.moveTo(dx * 0.43, dy * 0.43 + drop * 0.2);
        ctx.arc(dx * 0.43, dy * 0.43 + drop * 0.2, tip * 0.8, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.restore();
  }
};
