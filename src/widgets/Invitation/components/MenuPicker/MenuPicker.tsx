import { RadioGroup } from "@base-ui/react/radio-group";
import cn from "classnames";

import type { MenuQuestion, QuestionId } from "config/wedding";
import { Choice, Icon, Illustration } from "shared/ui";

import { getMenuOptions } from "./MenuPicker.utils";

import css from "./MenuPicker.module.scss";

type Props = {
  id: QuestionId;
  menu: MenuQuestion;
  value: string[];
  onChange?: (selection: string[]) => void;
};

export const MenuPicker = ({ id, menu, value, onChange }: Props) => {
  const options = getMenuOptions(menu, value, onChange);
  const isTransfer = id === "transfer";
  const layout = isTransfer ? "stack gap-8" : css.tiles;
  const imageClass = cn(css.image, isTransfer && css.transport);

  if (!onChange) {
    return (
      <ul className={cn(layout, css.preview)} aria-label={menu.label}>
        {options.map(({ id, image, label, selected }) => (
          <li
            key={id}
            className={cn("row", isTransfer ? "gap-12" : css.tile, selected && css.selected)}
          >
            <Illustration name={image} className={imageClass} />
            {label}
            {selected && (
              <span className={css.check} role="img" aria-label="Ваш выбор">
                <Icon name="check" />
              </span>
            )}
          </li>
        ))}
      </ul>
    );
  }

  const choices = options.map(({ id, image, label, input }) => (
    <Choice key={id} {...input} value={id} tile={!isTransfer}>
      <Illustration name={image} className={imageClass} />
      {label}
    </Choice>
  ));

  return menu.multiple ? (
    <div role="group" aria-label={menu.label} className={layout}>
      {choices}
    </div>
  ) : (
    <RadioGroup
      aria-label={menu.label}
      value={value[0] ?? ""}
      onValueChange={selected => onChange([selected])}
      className={layout}
    >
      {choices}
    </RadioGroup>
  );
};
