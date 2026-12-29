import { RadioGroup } from "@base-ui/react/radio-group";
import cn from "classnames";

import { Button, Choice, Illustration, ModalContent, NameField } from "shared/ui";

import { useAttendanceForm } from "./hooks/useAttendanceForm";
import type { ScreenProps } from "../../Invitation.types";

import css from "./Attendance.module.scss";

export const Attendance = ({ wedding, invitation }: ScreenProps) => {
  const { draftName, attendance, setName, setAttendance, next } = invitation.reply;
  const {
    formId,
    questionId,
    errorId,
    nameRef,
    firstOptionRef,
    showNameError,
    showAttendanceError,
    submit,
  } = useAttendanceForm(draftName, attendance, next);

  return (
    <ModalContent
      title="Подтверждение присутствия"
      actions={
        <Button type="submit" form={formId}>
          Далее
        </Button>
      }
    >
      <form id={formId} className={cn("stack gap-16", css.form)} noValidate onSubmit={submit}>
        <NameField ref={nameRef} value={draftName} onChange={setName} invalid={showNameError} />

        <div className="stack gap-8">
          <span className={css.question} id={questionId}>
            Придете на свадьбу?
          </span>
          <RadioGroup
            required
            aria-labelledby={questionId}
            aria-invalid={showAttendanceError || undefined}
            aria-describedby={showAttendanceError ? errorId : undefined}
            className="stack gap-8"
            value={attendance}
            onValueChange={setAttendance}
          >
            {wedding.attendance.map(({ id, label, image }, index) => (
              <Choice
                key={id}
                type="radio"
                value={id}
                ref={index === 0 ? firstOptionRef : undefined}
              >
                <Illustration name={image} className={css.image} />
                {label}
              </Choice>
            ))}
          </RadioGroup>
          {showAttendanceError && (
            <p id={errorId} className={css.error} role="alert">
              Пожалуйста, выберите ответ
            </p>
          )}
        </div>
      </form>
    </ModalContent>
  );
};
