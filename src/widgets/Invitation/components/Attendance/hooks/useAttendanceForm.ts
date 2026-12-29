import { useId, useRef, useState, type SubmitEvent } from "react";

import type { AttendanceChoice } from "../../../Invitation.types";

export const useAttendanceForm = (
  name: string,
  attendance: AttendanceChoice | null,
  next: () => void,
) => {
  const formId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const firstOptionRef = useRef<HTMLSpanElement>(null);
  const [triedNext, setTriedNext] = useState(false);

  const missingName = !name.trim();
  const questionId = formId + "-attendance";

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (missingName || !attendance) {
      setTriedNext(true);
      const firstMissing = missingName ? nameRef : firstOptionRef;
      firstMissing.current?.focus();
      return;
    }

    next();
  };

  return {
    formId,
    questionId,
    errorId: questionId + "-error",
    nameRef,
    firstOptionRef,
    showNameError: triedNext && missingName,
    showAttendanceError: triedNext && !attendance,
    submit,
  };
};
