import type { QuestionId, Wedding } from "config/wedding";

import type { useInvitation } from "./hooks/useInvitation";

export type Answers = Record<QuestionId, string[]>;
export type AttendanceChoice = Wedding["attendance"][number]["id"];
export type Visit = {
  name: string;
  attendance: AttendanceChoice;
  comment: string;
  answers?: Answers;
};

export type ReplyStep = "visit" | "answers" | "comment";
export type Page = "details" | "attendance" | "summary";
export type PickerSource = "attendance" | "scene";
export type Route = { page: Page } | { page: "picker"; question: QuestionId; from: PickerSource };

export type ScreenName = Exclude<Route["page"], "attendance"> | ReplyStep | "thanks";

export type ScreenProps = {
  wedding: Wedding;
  invitation: ReturnType<typeof useInvitation>;
  fromCover?: boolean;
};
