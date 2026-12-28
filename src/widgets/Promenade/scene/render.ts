import { drawActors, type SceneFrame } from "./actors";
import { measureStage } from "./camera";
import { loadImages } from "./images";
import { createRiver } from "./river";
import { drawStops } from "./stops";

export type Scene = Awaited<ReturnType<typeof createScene>>;

export const createScene = async () => {
  const images = await loadImages();
  let render: ((frame: SceneFrame) => void) | undefined;

  const resize = (canvas: HTMLCanvasElement, actionTop: number, titleBottom: number) => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight || !actionTop) return;

    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(clientWidth * ratio);
    const height = Math.round(clientHeight * ratio);
    const camera = measureStage(width, height, actionTop, titleBottom, ratio);
    if (!camera.unit || !camera.railHeight) return;

    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Не удалось открыть холст набережной");

    const drawRiver = createRiver(ctx, camera, images);
    const shade = ctx.createLinearGradient(0, 0, 0, height * 0.36);
    shade.addColorStop(0, "#0b1c2be0");
    shade.addColorStop(0.58, "#0d21388a");
    shade.addColorStop(1, "#0b1c2b00");

    render = frame => {
      const night = drawRiver(frame.position);
      drawStops(ctx, camera, images, frame.position);
      drawActors(ctx, camera, frame);
      ctx.globalAlpha = 0.76 - night * 0.68;
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, width, height * 0.36);
      ctx.globalAlpha = 1;
    };
  };

  return { resize, draw: (frame: SceneFrame) => render?.(frame) };
};
