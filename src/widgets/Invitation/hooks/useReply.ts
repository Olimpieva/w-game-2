import { useState } from "react";

import { useReplySteps } from "./useReplySteps";
import type { Answers, AttendanceChoice, Visit } from "../Invitation.types";

export const useReply = (answers: Answers) => {
  const [draftName, setName] = useState("");
  const [attendance, setAttendance] = useState<AttendanceChoice | null>(null);
  const [comments, setComments] = useState({ yes: "", no: "" });
  const [result, setResult] = useState<Visit | null>(null);
  const { step, next, back } = useReplySteps(attendance);

  const name = draftName.trim();
  const comment = attendance ? comments[attendance] : "";
  const menuAnswers = attendance === "yes" ? answers : undefined;

  const setComment = (value: string) => {
    if (attendance) setComments({ ...comments, [attendance]: value });
  };

  const submit = () => {
    if (result || step !== "comment" || !name || !attendance) return;
    setResult({ name, attendance, comment: comment.trim(), answers: menuAnswers });
  };

  return {
    step: result ? ("thanks" as const) : step,
    result,
    name,
    draftName,
    setName,
    attendance,
    setAttendance,
    menuAnswers,
    comment,
    setComment,
    next,
    back,
    submit,
  };
};
