import { RadioGroup } from "@base-ui/react/radio-group";
import cn from "classnames";
import { useId, useState } from "react";

import { DEFAULT_GUEST, type GuestLook } from "entities/guest";
import { Button, Choice, Illustration, Modal } from "shared/ui";

import { hairstyles, models, tones } from "./Mirror.config";

import css from "./Mirror.module.scss";

type Props = {
  name: string;
  look: GuestLook | null;
  onSave: (look: GuestLook, name: string) => void;
  onClose: () => void;
};

export const Mirror = ({ name, look, onSave, onClose }: Props) => {
  const initial = look ?? DEFAULT_GUEST;
  const formId = useId();
  const [guestName, setGuestName] = useState(name);
  const [model, setModel] = useState(initial.model);
  const [tone, setTone] = useState(initial.tone);
  const [hair, setHair] = useState<Record<GuestLook["model"], GuestLook["hair"]>>({
    woman: "mahogany",
    man: "brunette",
    [initial.model]: initial.hair,
  });

  const trimmed = guestName.trim();

  return (
    <Modal
      open
      onClose={onClose}
      title={look ? "Изменить персонажа" : "Выбрать персонажа"}
      actions={
        <Button type="submit" form={formId} disabled={!trimmed}>
          Готово
        </Button>
      }
    >
      <form
        className={cn("stack gap-12", css.form)}
        id={formId}
        onSubmit={event => {
          event.preventDefault();
          if (trimmed) onSave({ model, tone, hair: hair[model], color: initial.color }, trimmed);
        }}
      >
        <label className="stack gap-8">
          Как вас зовут?
          <input
            required
            name="name"
            autoComplete="given-name"
            placeholder="Ваше имя, фамилия и отчество"
            maxLength={64}
            value={guestName}
            onChange={event => setGuestName(event.target.value)}
          />
        </label>

        <RadioGroup aria-label="Пол" className={css.models} value={model} onValueChange={setModel}>
          {models.map(({ id, label }) => (
            <Choice key={id} type="radio" value={id} tile>
              <Illustration name={`${id}-skin-light`} className={css.profile} />
              {label}
            </Choice>
          ))}
        </RadioGroup>

        <div className="stack gap-8">
          <span id={formId + "-tone"}>Тон кожи</span>
          <RadioGroup
            aria-labelledby={formId + "-tone"}
            className={css.options}
            value={tone}
            onValueChange={setTone}
          >
            {tones.map(({ id, label }) => (
              <Choice key={id} type="radio" value={id} tile>
                <Illustration name={`${model}-skin-${id}`} className={css.profile} />
                {label}
              </Choice>
            ))}
          </RadioGroup>
        </div>

        <div className="stack gap-8">
          <span id={formId + "-hair"}>Причёска</span>
          <RadioGroup
            aria-labelledby={formId + "-hair"}
            className={css.options}
            value={hair[model]}
            onValueChange={id => setHair({ ...hair, [model]: id })}
          >
            {hairstyles[model].map(({ id, label, name }) => (
              <Choice key={id} type="radio" value={id} tile aria-label={name}>
                <Illustration name={`${model}-${tone}-${id}`} className={css.profile} />
                {label}
              </Choice>
            ))}
          </RadioGroup>
        </div>
      </form>
    </Modal>
  );
};
