import { useState } from "react";

import type { QuestionId } from "config/wedding";

import { questions } from "../Invitation.config";
import type { Answers } from "../Invitation.types";

const createAnswers = () => Object.fromEntries<string[]>(questions.map(id => [id, []])) as Answers;

export const useMenuAnswers = () => {
  const [answers, setAnswers] = useState(createAnswers);
  const [selection, setSelection] = useState<string[]>([]);

  const begin = (question: QuestionId) => setSelection(answers[question]);

  const apply = (question: QuestionId) => {
    setAnswers({ ...answers, [question]: selection });
  };

  return { answers, selection, setSelection, begin, apply };
};
