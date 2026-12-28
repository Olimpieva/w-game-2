import { useLayoutEffect, useRef, useState } from "react";

import type { GuestLook } from "entities/guest";
import { getWaypoint, move, walkSpeed } from "entities/player";
import { walkStart } from "entities/stage";

import { useArtwork } from "./useArtwork";
import { useMovement } from "./useMovement";
import type { SceneFrame } from "../scene";

type Options = {
  paused: boolean;
  look: GuestLook | null;
};

const initialFrame: SceneFrame = {
  position: walkStart,
  active: walkStart,
  direction: 0,
  facing: 1,
  light: 1,
  reducedMotion: false,
  guest: null,
};

export const useGameLoop = ({ paused, look }: Options) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef({ ...initialFrame, greeted: walkStart as number | null });

  const [waypoint, setWaypoint] = useState(() => getWaypoint(walkStart));
  const { scene, guest, failed, setFailed, loading, retry } = useArtwork(look);
  const { bind, inputRef } = useMovement(paused || !guest || loading || failed);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const controls = controlsRef.current;
    const title = titleRef.current;
    if (!scene || !canvas || !controls || !title || failed) return undefined;

    const frame = frameRef.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animation = 0;
    let last = performance.now();

    const draw = () => scene.draw({ ...frame, guest });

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
      if (!input && !frame.direction && frame.light === Number(frame.active !== null)) return;

      frame.direction = 0;
      if (input && time > 0) {
        const previous = getWaypoint(frame.position);
        const travel = time * walkSpeed;
        const distance = input.source === null ? Math.min(input.remaining, travel) : travel;
        input.remaining = Math.max(0, input.remaining - distance);
        const step = move(frame, input.direction, distance);
        const next = getWaypoint(step.position);
        frame.position = step.position;
        frame.greeted = step.greeted;
        frame.facing = input.direction;
        frame.active = next.active;
        if (
          previous.active !== next.active ||
          previous.atStart !== next.atStart ||
          previous.atEnd !== next.atEnd
        ) {
          setWaypoint(state => ({
            ...next,
            progress: state.progress > next.progress ? state.progress : next.progress,
          }));
        }

        if (step.stopped || (!input.remaining && input.source === null)) {
          inputRef.current = null;
        } else {
          frame.direction = input.direction;
        }
      }

      const change = frame.reducedMotion ? 1 : time / 0.25;
      frame.light =
        frame.active !== null
          ? Math.min(1, frame.light + change)
          : Math.max(0, frame.light - change);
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
  }, [scene, paused, failed, setFailed, inputRef, guest]);

  return {
    canvasRef,
    controlsRef,
    titleRef,
    waypoint,
    bind,
    failed,
    retry,
    loading,
  };
};
