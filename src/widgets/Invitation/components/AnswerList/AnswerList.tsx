import cn from "classnames";

import type { QuestionId, Wedding } from "config/wedding";
import { Icon, Illustration } from "shared/ui";

import { getAnswerRows } from "./AnswerList.utils";
import type { Answers } from "../../Invitation.types";

import css from "./AnswerList.module.scss";

type Props = {
  wedding: Wedding;
  answers: Answers;
  onEdit?: (id: QuestionId) => void;
};

export const AnswerList = ({ wedding, answers, onEdit }: Props) => {
  const rows = getAnswerRows(wedding.menu, answers, !!onEdit);

  return (
    <div className="stack gap-8">
      {rows.map(({ id, image, label, text, empty }) => {
        const content = (
          <>
            <Illustration name={image} className={css.image} />
            <span className={cn("stack", css.content)}>
              <strong>{label}</strong>{" "}
              <span className={cn(onEdit && empty && css.empty)}>{text}</span>
            </span>
          </>
        );

        return onEdit ? (
          <button
            type="button"
            className={cn("row gap-12", css.answer)}
            key={id}
            data-question={id}
            onClick={() => onEdit(id)}
          >
            {content}
            <Icon name="chevron" />
          </button>
        ) : (
          <div className={cn("row gap-12", css.answer)} key={id}>
            {content}
          </div>
        );
      })}
    </div>
  );
};
