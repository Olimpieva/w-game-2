import { useLayoutEffect, useRef, useState } from "react";

import { ceremonyIndex } from "assets/game/river/layout.json";
import type { GuestLook } from "entities/guest";
import { getWaypoint, move, walkSpeed } from "entities/player";
import { walkEnd, walkStart } from "entities/stage";

import { useArtwork } from "./useArtwork";
import { useMovement } from "./useMovement";
import type { SceneFrame } from "../scene";
import { calendarDuration, calendarIndex } from "../scene/calendar";
import { ceremonyDuration } from "../scene/ceremony";
import { fireworksDuration } from "../scene/fireworks";
import { gateIndex } from "../scene/portal";

type Options = {
  paused: boolean;
  look: GuestLook | null;
  submitted: boolean;
};

const initialFrame: SceneFrame = {
  position: walkStart,
  active: walkStart,
  direction: 0,
  facing: 1,
  light: 1,
  portalReveal: 0,
  ceremonyTime: 0,
  reducedMotion: false,
  guest: null,
  goodbye: null,
};

export const useGameLoop = ({ paused, look, submitted }: Options) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLTimeElement>(null);
  const frameRef = useRef({ ...initialFrame, greeted: walkStart as number | null });
  const resumeRef = useRef<(() => void) | null>(null);

  const [waypoint, setWaypoint] = useState(() => getWaypoint(walkStart));
  const { scene, guest, farewell, failed, setFailed, loading, retry } = useArtwork(
    look,
    waypoint.index >= walkEnd - 1,
  );
  const goodbye = (submitted ? farewell?.wave : farewell?.letter) ?? null;
  const { bind, inputRef } = useMovement(paused || !guest || loading || failed, () =>
    resumeRef.current?.(),
  );

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const controls = controlsRef.current;
    const title = titleRef.current;
    const calendar = calendarRef.current;
    if (!scene || !canvas || !controls || !title || !calendar || failed) return undefined;

    const frame = frameRef.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ready = new Set<number>();
    const pending = new Set<number>();
    let disposed = false;
    let animation: number | null = null;
    let last = performance.now();

    const draw = () => scene.draw({ ...frame, guest, goodbye });

    const resize = () => {
      const top = canvas.getBoundingClientRect().top;
      try {
        frame.reducedMotion = motion.matches;
        scene.resize(
          canvas,
          controls.getBoundingClientRect().top - top,
          title.getBoundingClientRect().bottom - top,
          calendar,
        );
        draw();
      } catch {
        setFailed(true);
      }
    };

    const prepare = (index: number) => {
      if (index < walkStart || index > walkEnd || ready.has(index) || pending.has(index)) return;

      pending.add(index);
      scene
        .prepare(index)
        .then(() => {
          if (disposed) return;
          pending.delete(index);
          ready.add(index);
          draw();
        })
        .catch(() => {
          if (!disposed) setFailed(true);
        });
    };

    const tick = (now: number) => {
      animation = null;
      const elapsed = Math.max(0, (now - last) / 1000);
      const time = Math.min(0.05, elapsed);
      last = now;
      const input = inputRef.current;
      const hopping = frame.calendarTime !== undefined && frame.calendarTime < calendarDuration;
      const celebrating = frame.ceremonyTime > 0 && frame.ceremonyTime < ceremonyDuration;
      const launching = frame.fireworks !== undefined && frame.fireworks < fireworksDuration;
      if (
        !input &&
        !frame.direction &&
        !hopping &&
        !celebrating &&
        !launching &&
        (frame.portalReveal === 0 || frame.portalReveal === 1) &&
        frame.light === Number(frame.active !== null)
      )
        return;

      animation = requestAnimationFrame(tick);
      frame.direction = 0;
      if (input && time > 0) {
        const to =
          input.direction === 1 ? Math.floor(frame.position) + 1 : Math.ceil(frame.position) - 1;
        prepare(to);
        if (to >= walkStart && to <= walkEnd && !ready.has(to)) return;
        prepare(to + input.direction);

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

      // Один прыжок за подход с любой стороны, даже если гость остановился.
      const distanceToDate = Math.abs(frame.position - calendarIndex);
      if (distanceToDate > 0.35) {
        frame.calendarTime = undefined;
      } else if (distanceToDate <= 0.08 || frame.calendarTime !== undefined) {
        frame.calendarTime = frame.reducedMotion
          ? calendarDuration
          : Math.min(calendarDuration, (frame.calendarTime ?? 0) + time);
      }

      // Дымка продолжает расходиться после остановки. Разворот меняет
      // направление плавно, с текущего положения обоих краев.
      const offset = frame.position - gateIndex;
      const nearGate = offset >= -0.13 && offset <= 0.26;
      const revealStep = frame.reducedMotion ? 1 : time / 1.3;
      frame.portalReveal = nearGate
        ? Math.min(1, frame.portalReveal + revealStep)
        : Math.max(0, frame.portalReveal - revealStep);

      // Начинаем с любой стороны, доходим до поцелуя в центре кадра.
      // Повтор возможен только после выхода из зоны арки.
      const distanceToArch = Math.abs(frame.position - ceremonyIndex);
      if (distanceToArch > 0.65) {
        frame.ceremonyTime = 0;
      } else if (distanceToArch <= 0.25 || frame.ceremonyTime > 0) {
        frame.ceremonyTime = frame.reducedMotion
          ? ceremonyDuration
          : Math.min(ceremonyDuration, frame.ceremonyTime + time);
      }

      // Первый залп — у самого ящика. Выйдя из его зоны, можно вернуться за новым салютом.
      if (frame.active !== walkEnd) {
        frame.fireworks = undefined;
      } else {
        frame.fireworks = frame.reducedMotion
          ? fireworksDuration
          : Math.min(fireworksDuration, (frame.fireworks ?? 0) + elapsed);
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
    const before = Math.floor(frame.position);
    const after = Math.ceil(frame.position);
    prepare(before);
    prepare(after);
    prepare(frame.facing === 1 ? after + 1 : before - 1);

    // В покое кадры не нужны. Следующее нажатие запускает цикл с новым отсчетом времени.
    if (!paused) {
      resumeRef.current = () => {
        if (animation !== null) return;
        last = performance.now();
        animation = requestAnimationFrame(tick);
      };
      resumeRef.current();
    }
    return () => {
      disposed = true;
      observer.disconnect();
      motion.removeEventListener("change", resize);
      resumeRef.current = null;
      if (animation !== null) cancelAnimationFrame(animation);
      frame.direction = 0;
    };
  }, [scene, paused, failed, setFailed, inputRef, guest, goodbye]);

  return {
    canvasRef,
    controlsRef,
    titleRef,
    calendarRef,
    waypoint,
    bind,
    failed,
    retry,
    loading,
  };
};
