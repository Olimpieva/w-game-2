import cn from "classnames";

import { Button, Illustration, ModalContent } from "shared/ui";

import type { ScreenProps } from "../../Invitation.types";
import { AnswerList } from "../AnswerList";

import css from "./ReplySummary.module.scss";

export const ReplySummary = ({ wedding, invitation }: ScreenProps) => {
  const guest = invitation.reply.result;
  if (!guest) return null;

  const attendance = wedding.attendance.find(option => option.id === guest.attendance);

  return (
    <ModalContent
      title="Мои ответы"
      actions={<Button onClick={() => invitation.show("details")}>Назад</Button>}
    >
      <div className={cn("stack gap-12", css.summary)}>
        <div className={cn("row gap-12", css.guest)}>
          {attendance && <Illustration name={attendance.image} />}
          <div className="stack gap-4">
            <strong>{guest.name}</strong>
            <span>Придете на свадьбу?</span>
            <span>{attendance?.label}</span>
          </div>
        </div>
        {guest.answers && <AnswerList wedding={wedding} answers={guest.answers} />}
        {guest.comment && (
          <div className="stack gap-4">
            <strong>Комментарий</strong>
            <p>{guest.comment}</p>
          </div>
        )}
      </div>
    </ModalContent>
  );
};
