import cn from "classnames";
import type { PropsWithChildren } from "react";

import { Button } from "shared/ui";

import css from "./ReplyActions.module.scss";

type Props = PropsWithChildren<{ onBack?: () => void }>;

export const ReplyActions = ({ children, onBack }: Props) => {
  if (!onBack) return children;

  return (
    <div className={cn("gap-8 text-center", css.actions)}>
      {children}
      <Button variant="text" onClick={onBack}>
        Назад
      </Button>
    </div>
  );
};
