import { ceremonyIndex } from "assets/game/river/layout.json";

// От лавки портного до горячего. На закате у арки обе палитры видны поровну.
export const eveningAt = (position: number) => {
  const t = Math.max(0, Math.min(1, (position - ceremonyIndex + 2) / 4));
  return t * t * (3 - 2 * t);
};

// «Мягкий свет» и «Синяя дымка» из references/color-grading.
// Насыщенность и цвета для яркости 0, 128 и 255.
const palettes = {
  bank: [
    [0.55, 0x283440, 0x90a4ae, 0xfff6e9],
    [0.255, 0x171f2b, 0x627888, 0xc8cfd5],
  ],
  quay: [
    [0.74, 0x1e2128, 0x948e8b, 0xfff8eb],
    [0.53, 0x141c27, 0x6c717a, 0xd9d3ca],
  ],
  shop: [
    [0.79, 0x191316, 0x898281, 0xfff8ec],
    [0.78, 0x121a22, 0x7d7879, 0xffeed3],
  ],
  guest: [
    [0.91, 0x100e11, 0x86817e, 0xfffaf1],
    [0.85, 0x141922, 0x807875, 0xfff0dc],
  ],
};

type Layer = keyof typeof palettes;
export type Texture = HTMLImageElement | HTMLCanvasElement;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

export const gradePixels = (data: Uint8ClampedArray, layer: Layer, evening: number) => {
  const [day, night] = palettes[layer];
  const mix = (a: number, b: number) => a + evening * (b - a);
  const color = (index: number) =>
    [16, 8, 0].map(shift => mix((day[index] >> shift) & 255, (night[index] >> shift) & 255));
  const dark = color(1);
  const mid = color(2);
  const light = color(3);
  const saturation = mix(day[0], night[0]);
  const bank = layer === "bank";
  const warmth = { bank: mix(0.03, 0.85), quay: 0.1, shop: 0.59, guest: 0.5 }[layer];

  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const y = 0.255 * r + 0.64 * g + 0.105 * b;
    const a = clamp(y / 128);
    const h = clamp((y - 128) / 127);
    // Убираем кислотный оттенок листвы, сохраняем закат, огни и теплые окна.
    const leaf = bank ? clamp((g - b - 6) / 42) * clamp((g - r + 38) / 42) : 0;
    const pink = bank ? clamp((r - g - 4) / 28) * clamp((b - g + 18) / 44) : 0;
    const warm = warmth * clamp((r - b - 28) / 100) * clamp((r - 125) / 108);
    const soft = clamp((140 - y) / 110) * 0.12 + clamp((y - 210) / 45) * 0.15;
    const chroma = saturation * (1 - soft) * (1 - 0.32 * leaf) + pink * 0.34;
    for (let j = 0; j < 3; j++) {
      const source = data[i + j];
      const base = dark[j] * (1 - a) + mid[j] * (a - h) + light[j] * h;
      const foliage = leaf * (24 + 16 * evening + (j === 1 ? 4 : 0));
      const tone = base + chroma * (source - y) - foliage + pink * [9, 0, 2][j];
      data[i + j] = tone + warm * (source - tone);
    }
  }
};

// Два состояния одной лавки используют общий лист. Повторный запуск сцены
// также получает готовую палитру. Ушедшие из памяти позы не удерживаем.
const textures = new WeakMap<Texture, Map<string, HTMLCanvasElement>>();

export const gradeTexture = (image: Texture, layer: Layer, evening: number) => {
  const key = `${layer}/${evening}`;
  const variants = textures.get(image) ?? new Map<string, HTMLCanvasElement>();
  const cached = variants.get(key);
  if (cached) return cached;

  const { width, height } = image;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Не удалось подготовить освещение");
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, width, height);
  gradePixels(pixels.data, layer, evening);
  ctx.putImageData(pixels, 0, 0);
  variants.set(key, canvas);
  textures.set(image, variants);
  return canvas;
};

// Смешиваем два одинаковых силуэта по их исходной альфе, без ореола на прозрачных краях.
export const createTransition = (source: Texture, layer: "guest" | "quay") => {
  const day = gradeTexture(source, layer, 0);
  const night = gradeTexture(source, layer, 1);
  let blend: CanvasRenderingContext2D | null = null;
  let last: number | undefined;
  return (evening: number) => {
    if (evening === 0) return day;
    if (evening === 1) return night;
    if (blend && evening === last) return blend.canvas;
    if (!blend) {
      const canvas = document.createElement("canvas");
      canvas.width = source.width;
      canvas.height = source.height;
      blend = canvas.getContext("2d");
      if (!blend) throw new Error("Не удалось смешать палитры");
    }

    blend.clearRect(0, 0, source.width, source.height);
    blend.globalCompositeOperation = "source-over";
    blend.globalAlpha = 1 - evening;
    blend.drawImage(day, 0, 0);
    blend.globalCompositeOperation = "lighter";
    blend.globalAlpha = evening;
    blend.drawImage(night, 0, 0);
    last = evening;
    return blend.canvas;
  };
};
