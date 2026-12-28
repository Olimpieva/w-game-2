import cn from "classnames";
import type { ComponentProps } from "react";

import css from "./Button.module.scss";

type LinkProps = ComponentProps<"a"> & { href: string };

type Props = (ComponentProps<"button"> | LinkProps) & {
  variant?: "primary" | "paper" | "text";
  compact?: boolean;
};

export const Button = ({ className, variant = "primary", compact, ...props }: Props) => {
  const classes = cn(
    "row gap-8",
    variant !== "text" && css.button,
    css[variant],
    compact && css.compact,
    className,
  );

  if ("href" in props) return <a className={classes} {...props} />;

  return <button type="button" className={classes} {...props} />;
};
