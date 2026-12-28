import { RadioGroup } from "@base-ui/react/radio-group";
import cn from "classnames";

import type { Wedding } from "config/wedding";
import { Choice, Illustration } from "shared/ui";

import type { AttendanceChoice } from "../../Invitation.types";

import css from "./Attendance.module.scss";

type Props = {
  formId: string;
  wedding: Wedding;
  name: string;
  attendance: AttendanceChoice | null;
  onNameChange: (value: string) => void;
  onAttendanceChange: (value: AttendanceChoice | null) => void;
  onSubmit: () => void;
};

export const Attendance = ({
  formId,
  wedding,
  name,
  attendance,
  onNameChange,
  onAttendanceChange,
  onSubmit,
}: Props) => (
  <form
    id={formId}
    className="stack gap-16"
    onSubmit={event => {
      event.preventDefault();
      onSubmit();
    }}
  >
    <label className={cn("stack gap-8", css.field)}>
      Как вас зовут?
      <input
        name="name"
        autoComplete="name"
        placeholder="Ваше имя, фамилия и отчество"
        maxLength={64}
        required
        value={name}
        onChange={event => onNameChange(event.target.value)}
      />
    </label>

    <div className="stack gap-8">
      <span className={css.field} id={formId + "-attendance"}>
        Придете на свадьбу?
      </span>
      <RadioGroup
        aria-labelledby={formId + "-attendance"}
        className="stack gap-8"
        value={attendance}
        onValueChange={onAttendanceChange}
      >
        {wedding.attendance.map(({ id, label, image }) => (
          <Choice key={id} type="radio" value={id}>
            <Illustration name={image} className={css.image} />
            {label}
          </Choice>
        ))}
      </RadioGroup>
    </div>
  </form>
);
