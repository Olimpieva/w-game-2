import type { Wedding } from "config/wedding";

import { questions } from "../../Invitation.config";
import type { Answers } from "../../Invitation.types";

export const getAnswerRows = (menu: Wedding["menu"], answers: Answers, editable: boolean) =>
  questions.map(id => {
    const { label, options } = menu[id];
    const selected = options.filter(option => answers[id].includes(option.id));
    const value = selected.map(option => option.label).join(", ");

    return {
      id,
      label,
      image: selected[0]?.image ?? (editable ? options[0].image : "lanternOff"),
      text: value || (editable ? "Выбрать" : "Без ответа"),
      empty: !value,
    };
  });
