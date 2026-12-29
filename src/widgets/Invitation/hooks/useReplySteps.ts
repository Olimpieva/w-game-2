import { useState } from "react";

import { replySteps } from "../Invitation.config";
import type { AttendanceChoice, ReplyStep } from "../Invitation.types";

export const useReplySteps = (attendance: AttendanceChoice | null) => {
  const [step, setStep] = useState<ReplyStep>("visit");
  const steps: ReplyStep[] = attendance ? replySteps[attendance] : ["visit"];
  const index = steps.indexOf(step);

  const next = () => setStep(steps[index + 1] ?? step);
  const back = () => setStep(steps[index - 1] ?? step);

  return { step, next, back };
};
