import cn from "classnames";

import type { Wedding } from "config/wedding";
import { Illustration } from "shared/ui";

import type { Visit } from "../../Invitation.types";

import css from "./ReplyResult.module.scss";

type Props = {
  wedding: Wedding;
  guest: Visit;
};

const dateFormat = new Intl.DateTimeFormat("ru", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

export const ReplyResult = ({ wedding, guest }: Props) => (
  <div className={cn("stack gap-12 text-center", css.postcard)}>
    <div className={css.art} aria-hidden>
      <Illustration name="sakura" className={css.left} />
      <Illustration name="sakura" className={css.right} />
      <Illustration name="sparrow" className={css.messenger} />
      <Illustration name="sparrowRest" className={css.friend} />
    </div>
    <div className="stack gap-8">
      {guest.attendance === "yes" ? (
        <>
          <p>Очень рады, что вы разделите с&nbsp;нами&nbsp;этот&nbsp;день!</p>
          <p>До встречи {dateFormat.format(new Date(wedding.date))}!</p>
        </>
      ) : (
        <>
          <p>Нам очень жаль, что вы не сможете прийти.</p>
          <p>Будем рады увидеться в другой раз!</p>
        </>
      )}
    </div>
    <p className={cn("stack", css.signature)}>
      С любовью, <strong>{wedding.couple}</strong>
    </p>
  </div>
);
