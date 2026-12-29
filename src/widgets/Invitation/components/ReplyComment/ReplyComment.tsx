import cn from "classnames";

import { Button, Modal, ModalContent } from "shared/ui";

import { useReplyComment } from "./hooks/useReplyComment";
import type { ScreenProps } from "../../Invitation.types";
import { ReplyActions } from "../ReplyActions";

import css from "./ReplyComment.module.scss";

export const ReplyComment = ({ wedding, invitation }: ScreenProps) => {
  const { reply } = invitation;
  const { formId, confirm, missing, onChange, onSubmit, closeConfirm, fillMissing } =
    useReplyComment(invitation);

  return (
    <ModalContent
      title="Комментарий"
      hideTitle
      actions={
        <ReplyActions onBack={reply.back}>
          <Button type="submit" form={formId}>
            Отправить ответы
          </Button>
        </ReplyActions>
      }
    >
      <form id={formId} onSubmit={onSubmit}>
        <label className={cn("stack gap-8", css.comment)}>
          <span>
            Комментарий <span className={css.optional}>(необязательно)</span>
          </span>
          <textarea
            rows={5}
            placeholder="Пожелание или сообщение для пары"
            value={reply.comment}
            onChange={onChange}
          />
        </label>
      </form>

      <Modal
        open={confirm}
        onClose={closeConfirm}
        title="Не все ответы заполнены"
        actions={
          <>
            <Button onClick={reply.submit}>Отправить</Button>
            <Button variant="paper" onClick={fillMissing}>
              Заполнить
            </Button>
          </>
        }
      >
        <div className="stack gap-12 text-center">
          <ul className={cn("stack", css.missing)} aria-label="Без ответа">
            {missing.map(id => (
              <li key={id}>{wedding.menu[id].label}</li>
            ))}
          </ul>
          <p>Отправить остальные ответы?</p>
        </div>
      </Modal>
    </ModalContent>
  );
};
