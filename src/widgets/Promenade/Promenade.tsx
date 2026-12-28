import cn from "classnames";

import type { GuestLook } from "entities/guest";
import { Button, Icon } from "shared/ui";

import { useGameLoop } from "./hooks/useGameLoop";

import css from "./Promenade.module.scss";

type Props = {
  name: string;
  look: GuestLook | null;
  paused: boolean;
  onAction: (id: "mirror" | "silk") => void;
};

export const Promenade = ({ look, name, paused, onAction }: Props) => {
  const { canvasRef, controlsRef, titleRef, atStart, atEnd, editor, bind, failed, retry, loading } =
    useGameLoop({ paused, look });
  const disabled = loading || failed || !look;
  const available = !!editor && !loading && !failed;
  const editing = editor === "mirror" ? !!look : !!look?.color;
  let title = "Город фонарей";
  let caption = "";
  if (editor === "mirror") {
    title = "Зеркальная лавка";
    caption = editing ? "Изменить персонажа" : "Выбрать персонажа";
  }
  if (editor === "silk") {
    title = "Дресс-код";
    caption = editing ? "Сменить наряд" : "Выбрать наряд";
  }

  const activate = () => {
    if (editor) onAction(editor);
  };

  return (
    <section className={css.scene} aria-label="Прогулка по набережной">
      <canvas ref={canvasRef} className={css.canvas} aria-hidden />
      <div className={css.heading} ref={titleRef} aria-live="polite">
        <h1>{title}</h1>
        <p>{name}</p>
      </div>
      {(loading || failed) && (
        <div role="status" className={cn("stack gap-16", css.status)}>
          {failed ? (
            <>
              Не удалось загрузить набережную
              <Button onClick={retry}>Попробовать снова</Button>
            </>
          ) : (
            "Загружаем набережную…"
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
          {caption}
        </Button>
        <Button compact variant="paper" disabled={disabled || atStart} {...bind(-1)}>
          <Icon name="arrowLeft" size={24} /> Назад
        </Button>
        <Button compact disabled={disabled || atEnd} {...bind(1)}>
          Вперёд <Icon name="arrowRight" size={24} />
        </Button>
      </div>
    </section>
  );
};
