import { useState } from "react";

import type { QuestionId } from "config/wedding";

import type {
  Answers,
  AttendanceChoice,
  Page,
  ReplyStep,
  Screen,
  Visit,
} from "../Invitation.types";

export const useInvitation = () => {
  const [open, setOpen] = useState(false);
  const [screen, setScreen] = useState<Screen>({ page: "details" });
  const [step, setStep] = useState<ReplyStep>("visit");
  const [draftName, setName] = useState("");
  const [attendance, setAttendance] = useState<AttendanceChoice | null>(null);
  const [comments, setComments] = useState({ yes: "", no: "" });
  const [reply, setReply] = useState<Visit | null>(null);
  const [answers, setAnswers] = useState<Answers>({
    drinks: [],
    salad: [],
    main: [],
    cake: [],
    transfer: [],
  });
  const [selection, setSelection] = useState<string[]>([]);

  const name = draftName.trim();
  const comment = attendance ? comments[attendance] : "";
  const submitted = reply !== null;

  const openScreen = (next: Screen) => {
    if (submitted && next.page === "attendance") return;
    setScreen(next);
    setOpen(true);
  };

  const show = (page: Page) => openScreen({ page });
  const openMap = () => openScreen({ page: "map", from: open ? "details" : "scene" });

  const edit = (question: QuestionId, from: "attendance" | "scene") => {
    setSelection(answers[question]);
    openScreen({ page: "picker", question, from });
  };

  const close = () => {
    if ((screen.page === "map" || screen.page === "picker") && screen.from !== "scene") {
      show(screen.from);
      return;
    }
    setOpen(false);
  };

  const applySelection = () => {
    if (screen.page !== "picker") return;
    setAnswers({ ...answers, [screen.question]: selection });
    close();
  };

  const next = () => {
    if (!name || !attendance) return;
    setStep(step === "visit" && attendance === "yes" ? "answers" : "comment");
  };

  const back = () => {
    setStep(step === "comment" && attendance === "yes" ? "answers" : "visit");
  };

  const setComment = (value: string) => {
    if (attendance) setComments({ ...comments, [attendance]: value });
  };

  const submit = () => {
    if (submitted || step !== "comment" || !name || !attendance) return;

    setReply({
      name,
      attendance,
      comment: comment.trim(),
      answers: attendance === "yes" ? answers : undefined,
    });
  };

  return {
    open,
    result: reply,
    submitted,
    name,
    draftName,
    setName,
    attendance,
    setAttendance,
    comment,
    setComment,
    step,
    next,
    back,
    submit,
    screen,
    show,
    openMap,
    edit,
    close,
    answers,
    selection,
    setSelection,
    applySelection,
  };
};
