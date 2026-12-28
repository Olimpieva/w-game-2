import arrowLeft from "assets/ui/icons/arrow-left.svg";
import arrowRight from "assets/ui/icons/arrow-right.svg";
import check from "assets/ui/icons/check.svg";
import chevron from "assets/ui/icons/chevron-right.svg";
import close from "assets/ui/icons/close.svg";
import envelope from "assets/ui/icons/envelope.svg";
import pencil from "assets/ui/icons/pencil.svg";
import pin from "assets/ui/icons/pin.svg";

import css from "./Icon.module.scss";

const icons = { arrowLeft, arrowRight, check, chevron, close, envelope, pencil, pin };

type Props = {
  name: keyof typeof icons;
  size?: number;
};

export const Icon = ({ name, size = 20 }: Props) => (
  <span
    aria-hidden
    className={css.icon}
    style={{ width: size, height: size, maskImage: `url("${icons[name]}")` }}
  />
);
