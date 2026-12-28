import { RadioGroup } from "@base-ui/react/radio-group";
import cn from "classnames";

import type { MenuQuestion, QuestionId } from "config/wedding";
import { Choice, Illustration } from "shared/ui";

import css from "./MenuPicker.module.scss";

type Props = {
  id: QuestionId;
  menu: MenuQuestion;
  value: string[];
  onChange: (selection: string[]) => void;
};

export const MenuPicker = ({ id, menu, value, onChange }: Props) => {
  if (menu.multiple) {
    const exclusiveId = menu.options.find(option => option.exclusive)?.id;
    const nextSelection = (key: string, checked: boolean) => {
      if (!checked) return value.filter(item => item !== key);
      if (key === exclusiveId) return [key];
      return [...value.filter(item => item !== exclusiveId), key];
    };

    return (
      <div role="group" aria-label={menu.label} className={css.tiles}>
        {menu.options.map(({ id, image, label }) => (
          <Choice
            key={id}
            type="checkbox"
            value={id}
            checked={value.includes(id)}
            onCheckedChange={selected => onChange(nextSelection(id, selected))}
          >
            <Illustration name={image} className={css.image} />
            {label}
          </Choice>
        ))}
      </div>
    );
  }

  const isTransfer = id === "transfer";

  return (
    <RadioGroup
      aria-label={menu.label}
      value={value[0] ?? ""}
      onValueChange={selected => onChange([selected])}
      className={isTransfer ? "stack gap-8" : css.tiles}
    >
      {menu.options.map(({ id, image, label }) => (
        <Choice key={id} type="radio" value={id} tile={!isTransfer}>
          <Illustration name={image} className={cn(css.image, isTransfer && css.transport)} />
          {label}
        </Choice>
      ))}
    </RadioGroup>
  );
};
