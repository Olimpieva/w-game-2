import { useLayoutEffect, useRef, useState } from "react";

import { walkEnd, walkStart } from "entities/stage";

import { useArtwork } from "./useArtwork";
import { useMovement } from "./useMovement";

const cameraSpeed = 1;

export const useGameLoop = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef(walkStart);

  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const { scene, failed, setFailed, loading, retry } = useArtwork();
  const { bind, inputRef } = useMovement(loading || failed);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const controls = controlsRef.current;
    const title = titleRef.current;
    if (!scene || !canvas || !controls || !title || failed) return undefined;

    let animation = 0;
    let last = performance.now();

    const resize = () => {
      const top = canvas.getBoundingClientRect().top;
      try {
        scene.resize(
          canvas,
          controls.getBoundingClientRect().top - top,
          title.getBoundingClientRect().bottom - top,
        );
        scene.draw(positionRef.current);
      } catch {
        setFailed(true);
      }
    };

    const tick = (now: number) => {
      const time = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      animation = requestAnimationFrame(tick);
      const input = inputRef.current;
      if (!input || !time) return;

      const travel = time * cameraSpeed;
      const distance = input.source === null ? Math.min(input.remaining, travel) : travel;
      input.remaining = Math.max(0, input.remaining - distance);
      const next = positionRef.current + input.direction * distance;
      const position = Math.max(walkStart, Math.min(walkEnd, next));
      positionRef.current = position;
      setAtStart(position === walkStart);
      setAtEnd(position === walkEnd);
      if (
        position === walkStart ||
        position === walkEnd ||
        (!input.remaining && input.source === null)
      ) {
        inputRef.current = null;
      }
      scene.draw(position);
    };

    const observer = new ResizeObserver(resize);
    for (const element of [canvas, controls, title]) observer.observe(element);
    resize();
    animation = requestAnimationFrame(tick);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(animation);
    };
  }, [scene, failed, setFailed, inputRef]);

  return { canvasRef, controlsRef, titleRef, atStart, atEnd, bind, failed, retry, loading };
};
