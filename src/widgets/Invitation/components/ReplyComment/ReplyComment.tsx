import cn from "classnames";
import { useState } from "react";

import type { QuestionId, Wedding } from "config/wedding";
import { Button, Modal } from "shared/ui";

import { questions } from "../../Invitation.config";
import type { Answers } from "../../Invitation.types";

import css from "./ReplyComment.module.scss";

type Props = {
  formId: string;
  wedding: Wedding;
  answers?: Answers;
  comment: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onComplete: (question: QuestionId) => void;
};

export const ReplyComment = ({
  formId,
  wedding,
  answers,
  comment,
  onChange,
  onSubmit,
  onComplete,
}: Props) => {
  const [confirm, setConfirm] = useState(false);
  const missing = answers ? questions.filter(id => !answers[id].length) : [];

  return (
    <>
      <form
        id={formId}
        onSubmit={event => {
          event.preventDefault();
          if (missing.length) setConfirm(true);
          else onSubmit();
        }}
      >
        <label className={cn("stack gap-8", css.comment)}>
          <span>
            Комментарий <span className={css.optional}>(необязательно)</span>
          </span>
          <textarea
            rows={5}
            placeholder="Пожелание или сообщение для пары"
            value={comment}
            onChange={event => onChange(event.target.value)}
          />
        </label>
      </form>

      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Не все ответы заполнены"
        actions={
          <>
            <Button onClick={onSubmit}>Отправить</Button>
            <Button variant="paper" onClick={() => onComplete(missing[0])}>
              Заполнить
            </Button>
          </>
        }
      >
        <div className="stack gap-12 text-center">
          <ul className={cn("stack", css.missing)} aria-label="Без ответа">
            {missing.map(id => (
              <li key={id}>{wedding.menu[id].label}</li>
            ))}
          </ul>
          <p>Отправить остальные ответы?</p>
        </div>
      </Modal>
    </>
  );
};
