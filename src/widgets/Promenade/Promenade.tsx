import cn from "classnames";

import type { Wedding } from "config/wedding";
import type { GuestLook } from "entities/guest";
import { stops } from "entities/stage";
import { Button, Icon } from "shared/ui";

import { saveDate } from "./calendar";
import { CalendarDate, Lanterns } from "./components";
import { useGameLoop } from "./hooks/useGameLoop";
import { getHeading } from "./Promenade.utils";

import css from "./Promenade.module.scss";

type Props = {
  wedding: Wedding;
  name: string;
  look: GuestLook | null;
  paused: boolean;
  submitted?: boolean;
  onAction: (id: "mirror" | "silk") => void;
};

export const Promenade = ({ wedding, look, name, paused, submitted = false, onAction }: Props) => {
  const { canvasRef, controlsRef, titleRef, calendarRef, waypoint, bind, failed, retry, loading } =
    useGameLoop({ paused, look, submitted });
  const { id, action } = stops[waypoint.index];
  const { title, subtitle } = getHeading(id, wedding, look ? name : "");
  const editor = id === "mirror" || id === "silk" ? id : null;
  const available = waypoint.active !== null && (id === "date" || !!editor) && !loading && !failed;
  const disabled = loading || failed || !look;
  const editing = (id === "mirror" && !!look) || (id === "silk" && !!look?.color);
  let caption: string = action;
  if (editing) caption = id === "mirror" ? "Изменить персонажа" : "Сменить наряд";

  const activate = () => {
    if (id === "date") saveDate(wedding);
    else if (editor) onAction(editor);
  };

  return (
    <section className={css.scene} aria-label="Прогулка по набережной">
      <canvas ref={canvasRef} className={css.canvas} aria-hidden />
      <CalendarDate date={wedding.date} ref={calendarRef} />
      <div className={css.header} ref={titleRef}>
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
        <Button
          className={cn(css.action, !available && css.inactive)}
          aria-hidden={!available}
          variant={editing ? "paper" : "primary"}
          disabled={!available}
          onPointerDown={event => {
            // При удержании стрелки браузер не посылает click для второго пальца.
            if (event.pointerType === "touch" && !event.isPrimary && available) {
              event.preventDefault();
              event.currentTarget.focus({ preventScroll: true });
              activate();
            }
          }}
          onClick={activate}
        >
          {available && caption}
        </Button>
        <Button compact variant="paper" disabled={disabled || waypoint.atStart} {...bind(-1)}>
          <Icon name="arrowLeft" size={24} /> Назад
        </Button>
        {!waypoint.atEnd && (
          <Button compact disabled={disabled} {...bind(1)}>
            Вперёд <Icon name="arrowRight" size={24} />
          </Button>
        )}
      </div>
    </section>
  );
};
