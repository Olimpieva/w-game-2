import { RadioGroup } from "@base-ui/react/radio-group";
import cn from "classnames";
import { useId, useRef, useState } from "react";

import { DEFAULT_GUEST, type GuestLook } from "entities/guest";
import { Button, Choice, Illustration, Modal, NameField } from "shared/ui";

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
  const nameRef = useRef<HTMLInputElement>(null);
  const [guestName, setGuestName] = useState(name);
  const [triedToSave, setTriedToSave] = useState(false);
  const [model, setModel] = useState(initial.model);
  const [tone, setTone] = useState(initial.tone);
  const [hair, setHair] = useState<Record<GuestLook["model"], GuestLook["hair"]>>({
    woman: "mahogany",
    man: "brunette",
    [initial.model]: initial.hair,
  });

  const trimmed = guestName.trim();
  const showNameError = triedToSave && !trimmed;

  return (
    <Modal
      open
      onClose={onClose}
      title={look ? "Изменить персонажа" : "Выбрать персонажа"}
      actions={
        <Button type="submit" form={formId}>
          Готово
        </Button>
      }
    >
      <form
        className={cn("stack gap-12", css.form)}
        id={formId}
        noValidate
        onSubmit={event => {
          event.preventDefault();
          if (!trimmed) {
            setTriedToSave(true);
            nameRef.current?.focus();
            return;
          }
          onSave({ model, tone, hair: hair[model], color: initial.color }, trimmed);
        }}
      >
        <NameField
          ref={nameRef}
          value={guestName}
          onChange={setGuestName}
          invalid={showNameError}
          autoComplete="given-name"
        />

        <RadioGroup aria-label="Пол" className={css.models} value={model} onValueChange={setModel}>
          {models.map(({ id, label }) => (
            <Choice key={id} type="radio" value={id} tile aria-label={label}>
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
              <Choice key={id} type="radio" value={id} tile aria-label={label}>
                <Illustration name={`${model}-skin-${id}`} className={css.profile} />
                {label}
              </Choice>
            ))}
          </RadioGroup>
        </div>

        <div className="stack gap-8">
          <span id={formId + "-hair"}>Прическа</span>
          <RadioGroup
            aria-labelledby={formId + "-hair"}
            className={css.options}
            value={hair[model]}
            onValueChange={id => setHair({ ...hair, [model]: id })}
          >
            {hairstyles[model].map(({ id, label }) => (
              <Choice key={id} type="radio" value={id} tile aria-label={label}>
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
