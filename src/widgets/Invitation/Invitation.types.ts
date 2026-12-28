import type { QuestionId, Wedding } from "config/wedding";

export type Answers = Record<QuestionId, string[]>;
export type AttendanceChoice = Wedding["attendance"][number]["id"];
export type Visit = {
  name: string;
  attendance: AttendanceChoice;
  comment: string;
  answers?: Answers;
};

export type ReplyStep = "visit" | "answers" | "comment";
export type Page = "details" | "attendance";

export type Screen =
  | { page: Page }
  | { page: "map"; from: "details" | "scene" }
  | { page: "picker"; question: QuestionId; from: "attendance" | "scene" };
