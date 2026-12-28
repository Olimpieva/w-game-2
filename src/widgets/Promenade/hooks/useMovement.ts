import {
  useEffect,
  useEffectEvent,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";

import { stepDistance } from "entities/player";
import type { Direction } from "entities/stage";

type Input = {
  source: string | number | null;
  direction: Direction;
  remaining: number;
};

export const useMovement = (paused: boolean, onStart: () => void) => {
  const inputRef = useRef<Input | null>(null);

  const reset = () => {
    inputRef.current = null;
  };

  const press = (direction: Direction, source: Input["source"]) => {
    if (paused || inputRef.current?.source != null) return;

    inputRef.current = { direction, source, remaining: stepDistance };
    onStart();
  };

  const release = (source: string | number) => {
    if (inputRef.current?.source === source) {
      inputRef.current.source = null;
    }
  };

  const keyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    if (!event.repeat) press(event.key === "ArrowLeft" ? -1 : 1, event.key);
  });

  useEffect(() => {
    if (paused) return undefined;

    const keyUp = (event: KeyboardEvent) => release(event.key);

    document.addEventListener("visibilitychange", reset);
    window.addEventListener("blur", reset);
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);

    return () => {
      reset();
      document.removeEventListener("visibilitychange", reset);
      window.removeEventListener("blur", reset);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
    };
  }, [paused]);

  const cancel = (event: PointerEvent) => {
    if (inputRef.current?.source === event.pointerId) reset();
  };

  const bind = (direction: Direction) => ({
    "aria-keyshortcuts": direction === 1 ? "ArrowRight" : "ArrowLeft",
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      if (!event.isPrimary || event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      press(direction, event.pointerId);
    },
    onPointerUp: (event: PointerEvent) => release(event.pointerId),
    onPointerCancel: cancel,
    onLostPointerCapture: cancel,
    onKeyDown: (event: ReactKeyboardEvent) => {
      if (event.key === "Enter" && event.repeat) event.preventDefault();
    },
    onContextMenu: (event: MouseEvent) => event.preventDefault(),
    onClick: (event: MouseEvent) => {
      // Клик с клавиатуры или из скринридера не сопровождается pointerdown.
      if (event.detail === 0) press(direction, null);
    },
  });

  return { inputRef, bind };
};
