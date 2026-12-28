import { useLayoutEffect, useRef, useState } from "react";

import type { GuestLook } from "entities/guest";
import { stops, walkEnd, walkStart } from "entities/stage";

import { useArtwork } from "./useArtwork";
import { useMovement } from "./useMovement";
import type { SceneFrame } from "../scene";

const cameraSpeed = 1;
const wardrobe = stops.findIndex(({ id }) => id === "silk");

const getEditor = (position: number) => {
  const index = Math.floor(position + 0.08);
  const { id } = stops[index];
  if (position > index + 0.68 || (id !== "mirror" && id !== "silk")) return null;
  return id;
};

type Options = { paused: boolean; look: GuestLook | null };

export const useGameLoop = ({ paused, look }: Options) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<SceneFrame>({
    position: walkStart,
    direction: 0,
    facing: 1,
    reducedMotion: false,
    guest: null,
  });
  const [editor, setEditor] = useState(() => getEditor(walkStart));

  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const { scene, guest, failed, setFailed, loading, retry } = useArtwork(look);
  const { bind, inputRef } = useMovement(paused || !guest || loading || failed);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const controls = controlsRef.current;
    const title = titleRef.current;
    if (!scene || !canvas || !controls || !title || failed) return undefined;

    const frame = frameRef.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const draw = () => scene.draw({ ...frame, guest });
    let animation = 0;
    let last = performance.now();

    const resize = () => {
      const top = canvas.getBoundingClientRect().top;
      try {
        frame.reducedMotion = motion.matches;
        scene.resize(
          canvas,
          controls.getBoundingClientRect().top - top,
          title.getBoundingClientRect().bottom - top,
        );
        draw();
      } catch {
        setFailed(true);
      }
    };

    const tick = (now: number) => {
      const time = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      animation = requestAnimationFrame(tick);
      const input = inputRef.current;
      if (!input) {
        if (frame.direction) {
          frame.direction = 0;
          draw();
        }
        return;
      }
      if (!time) return;

      const travel = time * cameraSpeed;
      const distance = input.source === null ? Math.min(input.remaining, travel) : travel;
      input.remaining = Math.max(0, input.remaining - distance);
      const next = frame.position + input.direction * distance;
      const reachedWardrobe =
        (frame.position < wardrobe && next >= wardrobe) ||
        (frame.position > wardrobe && next <= wardrobe);
      const position = reachedWardrobe ? wardrobe : Math.max(walkStart, Math.min(walkEnd, next));
      frame.position = position;
      frame.facing = input.direction;
      setEditor(getEditor(position));
      setAtStart(position === walkStart);
      setAtEnd(position === walkEnd);
      if (
        reachedWardrobe ||
        position === walkStart ||
        position === walkEnd ||
        (!input.remaining && input.source === null)
      ) {
        inputRef.current = null;
        frame.direction = 0;
      } else {
        frame.direction = input.direction;
      }
      draw();
    };

    const observer = new ResizeObserver(resize);
    for (const element of [canvas, controls, title]) observer.observe(element);
    motion.addEventListener("change", resize);
    resize();
    if (!paused) animation = requestAnimationFrame(tick);

    return () => {
      observer.disconnect();
      motion.removeEventListener("change", resize);
      cancelAnimationFrame(animation);
      frame.direction = 0;
    };
  }, [scene, guest, paused, failed, setFailed, inputRef]);

  return { canvasRef, controlsRef, titleRef, atStart, atEnd, editor, bind, failed, retry, loading };
};
