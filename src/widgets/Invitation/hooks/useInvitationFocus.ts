import { useLayoutEffect, useRef } from "react";

import type { QuestionId } from "config/wedding";

import type { ScreenName } from "../Invitation.types";

export const useInvitationFocus = (open: boolean, screen: ScreenName) => {
  const popupRef = useRef<HTMLDivElement>(null);
  const target = useRef<QuestionId | null>(null);
  const previous = useRef<ScreenName | null>(null);

  const focusQuestion = (question: QuestionId) => {
    target.current = question;
  };

  useLayoutEffect(() => {
    const popup = popupRef.current;
    const source = previous.current;
    previous.current = open ? screen : null;
    const question = target.current;
    target.current = null;
    if (!popup || !open || !source) return undefined;

    const row = question && popup.querySelector<HTMLButtonElement>(`[data-question="${question}"]`);
    if (row && source === "comment") {
      // Сначала вложенное окно о пропусках возвращает фокус родителю.
      const frame = requestAnimationFrame(() => row.focus());
      return () => cancelAnimationFrame(frame);
    }

    if (row) row.focus();
    else popup.focus({ preventScroll: true });
    return undefined;
  }, [open, screen]);

  return { popupRef, focusQuestion };
};
