import { Button, ModalContent } from "shared/ui";

import type { ScreenProps } from "../../Invitation.types";
import { AnswerList } from "../AnswerList";
import { ReplyActions } from "../ReplyActions";

export const ReplyAnswers = ({ wedding, invitation }: ScreenProps) => {
  const { reply, menu, edit } = invitation;

  return (
    <ModalContent
      title="Анкета"
      actions={
        <ReplyActions onBack={reply.back}>
          <Button onClick={reply.next}>Далее</Button>
        </ReplyActions>
      }
    >
      <AnswerList wedding={wedding} answers={menu.answers} onEdit={id => edit(id, "attendance")} />
    </ModalContent>
  );
};
