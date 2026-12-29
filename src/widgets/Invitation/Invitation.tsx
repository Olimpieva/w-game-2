import type { ComponentType } from "react";

import { ModalRoot } from "shared/ui";

import {
  Attendance,
  Details,
  MenuScreen,
  ReplyAnswers,
  ReplyComment,
  ReplyResult,
  ReplySummary,
} from "./components";
import type { ScreenName, ScreenProps } from "./Invitation.types";

import css from "./Invitation.module.scss";

const screens = {
  details: Details,
  visit: Attendance,
  answers: ReplyAnswers,
  comment: ReplyComment,
  picker: MenuScreen,
  summary: ReplySummary,
  thanks: ReplyResult,
} satisfies Record<ScreenName, ComponentType<ScreenProps>>;

export const Invitation = ({ wedding, invitation, fromCover }: ScreenProps) => {
  const { open, screen, close, popupRef } = invitation;
  const Screen = screens[screen];

  return (
    <ModalRoot className={css.panel} open={open} onClose={close} popupRef={popupRef}>
      <Screen wedding={wedding} invitation={invitation} fromCover={fromCover} />
    </ModalRoot>
  );
};
