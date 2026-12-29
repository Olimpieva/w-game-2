import { RadioGroup } from "@base-ui/react/radio-group";
import cn from "classnames";
import { useRef, useState } from "react";

import type { Wedding } from "config/wedding";
import { Choice, Illustration, NameField } from "shared/ui";

import type { AttendanceChoice } from "../../Invitation.types";

import css from "./Attendance.module.scss";

type Props = {
  formId: string;
  wedding: Wedding;
  name: string;
  attendance: AttendanceChoice | null;
  onNameChange: (value: string) => void;
  onAttendanceChange: (value: AttendanceChoice | null) => void;
  onSubmit: () => void;
};

export const Attendance = ({
  formId,
  wedding,
  name,
  attendance,
  onNameChange,
  onAttendanceChange,
  onSubmit,
}: Props) => {
  const nameRef = useRef<HTMLInputElement>(null);
  const firstOptionRef = useRef<HTMLSpanElement>(null);
  const [triedNext, setTriedNext] = useState(false);

  const missingName = !name.trim();
  const showAttendanceError = triedNext && !attendance;

  return (
    <form
      id={formId}
      className={cn("stack gap-16", css.form)}
      noValidate
      onSubmit={event => {
        event.preventDefault();
        if (missingName || !attendance) {
          setTriedNext(true);
          const firstMissing = missingName ? nameRef : firstOptionRef;
          firstMissing.current?.focus();
          return;
        }
        onSubmit();
      }}
    >
      <NameField
        ref={nameRef}
        value={name}
        onChange={onNameChange}
        invalid={triedNext && missingName}
      />

      <div className="stack gap-8">
        <span className={css.question} id={formId + "-attendance"}>
          Придете на свадьбу?
        </span>
        <RadioGroup
          required
          aria-labelledby={formId + "-attendance"}
          aria-invalid={showAttendanceError || undefined}
          aria-describedby={showAttendanceError ? formId + "-attendance-error" : undefined}
          className="stack gap-8"
          value={attendance}
          onValueChange={onAttendanceChange}
        >
          {wedding.attendance.map(({ id, label, image }, index) => (
            <Choice key={id} type="radio" value={id} ref={index === 0 ? firstOptionRef : undefined}>
              <Illustration name={image} className={css.image} />
              {label}
            </Choice>
          ))}
        </RadioGroup>
        {showAttendanceError && (
          <p id={formId + "-attendance-error"} className={css.error} role="alert">
            Пожалуйста, выберите ответ
          </p>
        )}
      </div>
    </form>
  );
};
