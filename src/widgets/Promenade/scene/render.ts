import { drawActors, type SceneFrame } from "./actors";
import { measureStage, type Camera } from "./camera";
import { captureSky, createFireworks } from "./fireworks";
import { loadImages } from "./images";
import { createRiver } from "./river";
import { drawStops } from "./stops";

export type Scene = Awaited<ReturnType<typeof createScene>>;

// Дата остаётся живым текстом. На участке календаря рисуем гостя и воробья
// перед листом в небольшом окне вокруг траектории шага.
const prepareForeground = (calendar: HTMLTimeElement, camera: Camera) => {
  const { width, stageWidth, feet, unit, ratio } = camera;
  const layer = calendar.querySelector("canvas");
  const ctx = layer?.getContext("2d");
  if (!layer || !ctx) return null;

  const left = Math.round(width / 2 - stageWidth * 0.336 - unit * 0.18);
  const top = Math.round(feet - unit * 0.42);
  layer.width = Math.ceil(unit * 0.36);
  layer.height = Math.ceil(unit * 0.46);
  layer.style.left = `${left / ratio}px`;
  layer.style.top = `${top / ratio}px`;
  layer.style.width = `${layer.width / ratio}px`;
  layer.style.height = `${layer.height / ratio}px`;
  ctx.translate(-left, -top);

  return () => {
    ctx.clearRect(left, top, layer.width, layer.height);
    return ctx;
  };
};

export const createScene = async () => {
  const images = await loadImages();
  let render: ((frame: SceneFrame) => void) | undefined;
  let surface: HTMLCanvasElement | undefined;
  let dimensions: number[] = [];

  const resize = (
    canvas: HTMLCanvasElement,
    actionTop: number,
    titleBottom: number,
    calendar: HTMLTimeElement,
  ) => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight || !actionTop) return;

    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(clientWidth * ratio);
    const height = Math.round(clientHeight * ratio);
    // Возврат из анкеты не меняет размеры сцены. Сохраняем подготовленные слои панорамы.
    const next = [width, height, ratio, actionTop, titleBottom];
    if (surface === canvas && next.every((value, i) => value === dimensions[i])) return;

    const camera = measureStage(width, height, actionTop, titleBottom, ratio);
    if (!camera.unit || !camera.railHeight) return;

    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Не удалось открыть холст набережной");

    const drawRiver = createRiver(ctx, camera, images);
    const drawFireworks = createFireworks(ctx, camera);
    let still: { frame: SceneFrame; restore: () => void } | undefined;
    const foreground = prepareForeground(calendar, camera);
    const shade = ctx.createLinearGradient(0, 0, 0, height * 0.36);
    shade.addColorStop(0, "#0b1c2be0");
    shade.addColorStop(0.58, "#0d21388a");
    shade.addColorStop(1, "#0b1c2b00");
    surface = canvas;
    dimensions = next;

    render = frame => {
      const { fireworks, reducedMotion } = frame;
      // Пока гость стоит у ящика, меняется только небо. При движении снова рисуем весь кадр.
      if (
        fireworks !== undefined &&
        !frame.direction &&
        still &&
        still.frame.position === frame.position &&
        still.frame.guest === frame.guest &&
        still.frame.goodbye === frame.goodbye
      ) {
        still.restore();
        drawFireworks(fireworks, reducedMotion);
        return;
      }
      still = undefined;
      const night = drawRiver(frame.position);
      drawStops(ctx, camera, images, frame, calendar);
      drawActors(!calendar.hidden && foreground ? foreground() : ctx, camera, images, frame);
      ctx.globalAlpha = 0.76 - night * 0.68;
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, width, height * 0.36);
      ctx.globalAlpha = 1;
      if (fireworks !== undefined) {
        if (!frame.direction && frame.light === 1) {
          still = { frame, restore: captureSky(ctx, camera) };
        }
        drawFireworks(fireworks, reducedMotion);
      }
    };
  };

  return { prepare: images.prepare, resize, draw: (frame: SceneFrame) => render?.(frame) };
};
