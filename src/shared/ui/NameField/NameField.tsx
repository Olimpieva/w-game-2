import { useId, type Ref } from "react";

import css from "./NameField.module.scss";

type Props = {
  ref?: Ref<HTMLInputElement>;
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
  autoComplete?: "name" | "given-name";
};

export const NameField = ({ ref, value, onChange, invalid, autoComplete = "name" }: Props) => {
  const id = useId();
  const errorId = id + "-error";

  return (
    <div className="stack gap-8">
      <label htmlFor={id}>Как вас зовут?</label>
      <input
        ref={ref}
        id={id}
        className={css.input}
        name="name"
        autoComplete={autoComplete}
        placeholder="Ваше имя, фамилия и отчество"
        maxLength={64}
        required
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        value={value}
        onChange={event => onChange(event.target.value)}
      />
      {invalid && (
        <p id={errorId} className={css.error} role="alert">
          Пожалуйста, введите имя
        </p>
      )}
    </div>
  );
};
