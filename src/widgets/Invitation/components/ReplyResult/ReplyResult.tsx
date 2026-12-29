import cn from "classnames";

import sparrows from "assets/ui/illustrations/reply-sparrows.webp";
import { Button, ModalContent } from "shared/ui";

import type { ScreenProps } from "../../Invitation.types";

import css from "./ReplyResult.module.scss";

const dateFormat = new Intl.DateTimeFormat("ru", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

export const ReplyResult = ({ wedding, invitation, fromCover }: ScreenProps) => {
  const guest = invitation.reply.result;
  if (!guest) return null;

  return (
    <ModalContent
      title={`Спасибо, ${guest.name}!`}
      actions={
        <Button onClick={invitation.close}>
          {fromCover ? "На обложку" : "Продолжить прогулку"}
        </Button>
      }
    >
      <div className={cn("stack gap-12 text-center", css.postcard)}>
        <img className={css.art} src={sparrows} alt="" />
        <div className="stack gap-8">
          {guest.attendance === "yes" ? (
            <>
              <p>Мы рады, что вы разделите с&nbsp;нами&nbsp;этот&nbsp;день!</p>
              <p>До встречи {dateFormat.format(new Date(wedding.date))}!</p>
            </>
          ) : (
            <>
              <p>Очень жаль, что вы не сможете прийти.</p>
              <p>Будем рады увидеться в другой раз!</p>
            </>
          )}
        </div>
        <p className={cn("stack", css.signature)}>
          С любовью, <strong>{wedding.couple}</strong>
        </p>
      </div>
    </ModalContent>
  );
};
