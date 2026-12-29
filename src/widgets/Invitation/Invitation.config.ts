import { wedding, type QuestionId } from "config/wedding";

import type { AttendanceChoice, ReplyStep } from "./Invitation.types";

export const questions = Object.keys(wedding.menu) as QuestionId[];

export const replySteps: Record<AttendanceChoice, ReplyStep[]> = {
  yes: ["visit", "answers", "comment"],
  no: ["visit", "comment"],
};
