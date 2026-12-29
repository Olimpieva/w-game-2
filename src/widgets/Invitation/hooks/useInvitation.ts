import { useState } from "react";

import type { QuestionId } from "config/wedding";

import { useInvitationFocus } from "./useInvitationFocus";
import { useMenuAnswers } from "./useMenuAnswers";
import { useReply } from "./useReply";
import type { Page, PickerSource, Route } from "../Invitation.types";

export const useInvitation = () => {
  const [open, setOpen] = useState(false);
  const [route, setRoute] = useState<Route>({ page: "details" });
  const menu = useMenuAnswers();
  const reply = useReply(menu.answers);

  const submitted = reply.result !== null;
  const screen = route.page === "attendance" ? reply.step : route.page;
  const picker = route.page === "picker" ? route : null;
  const { popupRef, focusQuestion } = useInvitationFocus(open, screen);

  const show = (page: Page) => {
    if (submitted && page === "attendance") return;
    if (!submitted && page === "summary") return;
    setRoute({ page });
    setOpen(true);
  };

  const edit = (question: QuestionId, from: PickerSource) => {
    if (submitted && from === "attendance") return;
    if (!submitted) menu.begin(question);
    setRoute({ page: "picker", question, from });
    setOpen(true);
  };

  const close = () => {
    if (picker?.from === "attendance") {
      focusQuestion(picker.question);
      show("attendance");
      return;
    }
    setOpen(false);
  };

  const applySelection = () => {
    if (!picker || submitted) return;
    menu.apply(picker.question);
    close();
  };

  const complete = (question: QuestionId) => {
    focusQuestion(question);
    reply.back();
  };

  return {
    open,
    screen,
    popupRef,
    show,
    close,
    edit,
    picker,
    menu,
    applySelection,
    complete,
    reply,
    submitted,
    name: reply.name,
    setName: reply.setName,
  };
};
