import type { Ref } from "react";

import css from "./CalendarDate.module.scss";

type Props = { date: string; ref: Ref<HTMLTimeElement> };

export const CalendarDate = ({ date, ref }: Props) => {
  const day = new Date(date);
  const parts = new Intl.DateTimeFormat("ru", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    weekday: "long",
    year: "numeric",
  }).formatToParts(day);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find(item => item.type === type)?.value;

  return (
    <time ref={ref} className={css.date} dateTime={date} hidden>
      <span className={css.print}>
        <strong>{part("day")}</strong>
        <span>
          {part("month")} {part("year")}
        </span>
        <small>{part("weekday")}</small>
      </span>
      <canvas aria-hidden />
    </time>
  );
};
