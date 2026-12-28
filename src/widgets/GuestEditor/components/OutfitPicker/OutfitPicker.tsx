import { RadioGroup } from "@base-ui/react/radio-group";
import { useEffect } from "react";

import {
  getOutfitLabel,
  OUTFIT_COLORS,
  preloadOutfits,
  type GuestLook,
  type OutfitColor,
} from "entities/guest";
import { Choice, Illustration } from "shared/ui";

import css from "./OutfitPicker.module.scss";

type Props = {
  look: GuestLook;
  onChange: (color: OutfitColor) => void;
};

export const OutfitPicker = ({ look, onChange }: Props) => {
  const outfit = look.model === "woman" ? "qipao" : "suit";

  useEffect(() => {
    // При сбое предварительной загрузки сцена повторит запрос для выбранного наряда.
    void preloadOutfits(look).catch(() => undefined);
  }, [look]);

  return (
    <RadioGroup aria-label="Наряд" className={css.options} value={look.color}>
      {OUTFIT_COLORS.map(color => (
        <Choice
          key={color}
          type="radio"
          value={color}
          tile
          aria-label={getOutfitLabel({ ...look, color })}
          onClick={() => onChange(color)}
          onKeyDown={event => {
            if (event.key === "Enter" && !event.repeat) {
              event.preventDefault();
              onChange(color);
            }
          }}
        >
          <Illustration name={`${outfit}-${color}`} className={css.outfit} />
        </Choice>
      ))}
    </RadioGroup>
  );
};
