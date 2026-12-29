import cn from "classnames";
import { useState, type PointerEvent } from "react";

import type { Wedding } from "config/wedding";
import type { GuestLook } from "entities/guest";
import { stops, type StopId } from "entities/stage";
import { Button, Icon } from "shared/ui";

import { CalendarDate, Lanterns, SaveDate } from "./components";
import { useGameLoop } from "./hooks/useGameLoop";
import { getHeading } from "./Promenade.utils";

import css from "./Promenade.module.scss";

type Props = {
  wedding: Wedding;
  name: string;
  look: GuestLook | null;
  paused: boolean;
  submitted: boolean;
  onDetails: () => void;
  onAction: (id: StopId) => void;
};

export const Promenade = ({
  wedding,
  look,
  name,
  paused,
  submitted,
  onDetails,
  onAction,
}: Props) => {
  const [dateOpen, setDateOpen] = useState(false);
  const { canvasRef, controlsRef, titleRef, calendarRef, waypoint, bind, failed, retry, loading } =
    useGameLoop({ paused: paused || dateOpen, look, submitted });
  const stop = stops[waypoint.index];
  const { id } = stop;
  const action = submitted && "submittedAction" in stop ? stop.submittedAction : stop.action;
  const { title, subtitle } = getHeading(id, wedding, look ? name : "");
  const available =
    waypoint.active !== null && !!action && (id !== "gate" || !!wedding.venue.mapUrl);
  const disabled = loading || failed || !look;
  const editing = (id === "mirror" && !!look) || (id === "silk" && !!look?.color);
  let caption: string = action;
  if (editing) caption = id === "mirror" ? "Изменить персонажа" : "Сменить наряд";

  const activate = () => {
    if (id === "date") setDateOpen(true);
    else onAction(id);
  };

  const handleSecondTouch = (event: PointerEvent<HTMLElement>) => {
    // При удержании стрелки браузер не посылает click для второго пальца.
    if (event.pointerType === "touch" && !event.isPrimary && available) {
      event.preventDefault();
      event.currentTarget.focus({ preventScroll: true });
      event.currentTarget.click();
    }
  };

  return (
    <section className={css.scene} aria-label="Прогулка по набережной">
      <canvas ref={canvasRef} className={css.canvas} aria-hidden />
      <CalendarDate date={wedding.date} ref={calendarRef} />
      <SaveDate open={dateOpen} wedding={wedding} onClose={() => setDateOpen(false)} />
      <div className={css.header} ref={titleRef}>
        <Button variant="paper" className={css.details} onClick={onDetails}>
          Детали свадьбы
        </Button>
        <Lanterns progress={waypoint.progress} />
        <div className={css.heading} aria-live="polite">
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>
      {(loading || failed) && (
        <div role="status" className={cn("stack gap-16", css.status)}>
          {failed ? (
            <>
              Не удалось загрузить набережную
              <Button onClick={retry}>Попробовать снова</Button>
            </>
          ) : (
            "Зажигаем фонарики…"
          )}
        </div>
      )}
      <div className={css.controls} ref={controlsRef}>
        {available && id === "gate" ? (
          <Button
            className={css.action}
            href={wedding.venue.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            onPointerDown={handleSecondTouch}
          >
            {caption}
          </Button>
        ) : (
          <Button
            className={cn(css.action, !available && css.inactive)}
            aria-hidden={!available}
            variant={editing ? "paper" : "primary"}
            disabled={!available}
            onPointerDown={handleSecondTouch}
            onClick={activate}
          >
            {available && caption}
          </Button>
        )}
        <Button compact variant="paper" disabled={disabled || waypoint.atStart} {...bind(-1)}>
          <Icon name="arrowLeft" size={24} /> Назад
        </Button>
        {!waypoint.atEnd && (
          <Button compact disabled={disabled} {...bind(1)}>
            Вперед <Icon name="arrowRight" size={24} />
          </Button>
        )}
      </div>
    </section>
  );
};
