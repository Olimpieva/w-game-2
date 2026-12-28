import cn from "classnames";

import type { QuestionId, Wedding } from "config/wedding";
import { Icon, Illustration } from "shared/ui";

import { questions } from "../../Invitation.config";
import type { Answers } from "../../Invitation.types";

import css from "./AnswerList.module.scss";

type Props = {
  wedding: Wedding;
  answers: Answers;
  onEdit: (id: QuestionId) => void;
  outfit?: string;
  onOutfitChange?: () => void;
};

export const AnswerList = ({ wedding, answers, onEdit, outfit, onOutfitChange }: Props) => (
  <div className="stack gap-8">
    {outfit && (
      <button
        type="button"
        className={cn("row gap-8", css.outfit)}
        onClick={onOutfitChange}
        disabled={!onOutfitChange}
      >
        <strong>Наряд</strong> <span>{outfit}</span>
        {onOutfitChange && <Icon name="pencil" />}
      </button>
    )}
    {questions.map(id => {
      const { options, label } = wedding.menu[id];
      const selected = options.filter(option => answers[id].includes(option.id));
      const value = selected.map(option => option.label).join(", ");
      const image = (selected[0] ?? options[0]).image;

      return (
        <button
          type="button"
          className={cn("row gap-12", css.answer)}
          key={id}
          data-question={id}
          onClick={() => onEdit(id)}
        >
          <Illustration name={image} className={css.image} />
          <span className={cn("stack", css.content)}>
            <strong>{label}</strong>{" "}
            <span className={cn(!value && css.empty)}>{value || "Выбрать"}</span>
          </span>
          <Icon name="chevron" />
        </button>
      );
    })}
  </div>
);
