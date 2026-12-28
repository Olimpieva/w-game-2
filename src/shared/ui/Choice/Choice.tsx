import { Checkbox } from "@base-ui/react/checkbox";
import { Radio } from "@base-ui/react/radio";
import cn from "classnames";
import type { ReactNode } from "react";

import { Icon } from "../Icon";

import css from "./Choice.module.scss";

type Props = {
  className?: string;
  children: ReactNode;
  tile?: boolean;
} & (
  | ({ type: "checkbox" } & Omit<Checkbox.Root.Props, "className" | "style" | "render">)
  | ({ type: "radio" } & Omit<Radio.Root.Props<string>, "className" | "style" | "render">)
);

export const Choice = ({
  type,
  value,
  children,
  className,
  tile = type === "checkbox",
  ...props
}: Props) => {
  const classes = cn("row", tile ? "gap-4" : "gap-12", css.choice, tile && css.tile, className);

  if (type === "radio") {
    return (
      <Radio.Root {...props} className={classes} value={value}>
        {children}
        <span className={cn(css.mark, css.radio)} aria-hidden="true">
          <Radio.Indicator className={css.dot} />
        </span>
      </Radio.Root>
    );
  }

  return (
    <Checkbox.Root {...props} className={classes} value={value}>
      {children}
      <span className={cn(css.mark, css.checkbox)} aria-hidden="true">
        <Checkbox.Indicator className={css.tick}>
          <Icon name="check" size={20} />
        </Checkbox.Indicator>
      </span>
    </Checkbox.Root>
  );
};
