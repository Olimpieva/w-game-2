import { useId, useState, type ChangeEvent, type SubmitEvent } from "react";

import { questions } from "../../../Invitation.config";
import type { ScreenProps } from "../../../Invitation.types";

export const useReplyComment = ({ reply, complete }: ScreenProps["invitation"]) => {
  const formId = useId();
  const [confirm, setConfirm] = useState(false);
  const { menuAnswers, setComment, submit } = reply;
  const missing = menuAnswers ? questions.filter(id => !menuAnswers[id].length) : [];

  const onChange = (event: ChangeEvent<HTMLTextAreaElement>) => setComment(event.target.value);

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (missing.length) setConfirm(true);
    else submit();
  };

  const closeConfirm = () => setConfirm(false);
  const fillMissing = () => complete(missing[0]);

  return { formId, confirm, missing, onChange, onSubmit, closeConfirm, fillMissing };
};
