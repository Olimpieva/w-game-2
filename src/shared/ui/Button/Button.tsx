import cn from "classnames";
import type { ComponentProps } from "react";

import css from "./Button.module.scss";

type Props = ComponentProps<"button"> & {
  variant?: "primary" | "paper" | "text";
  compact?: boolean;
};

export const Button = ({
  type = "button",
  className,
  variant = "primary",
  compact,
  ...props
}: Props) => (
  <button
    type={type}
    className={cn(
      "row gap-8",
      variant !== "text" && css.button,
      css[variant],
      compact && css.compact,
      className,
    )}
    {...props}
  />
);
