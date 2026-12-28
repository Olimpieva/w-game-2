import cn from "classnames";

import { Button, Icon } from "shared/ui";

import { useGameLoop } from "./hooks/useGameLoop";

import css from "./Promenade.module.scss";

export const Promenade = () => {
  const { canvasRef, controlsRef, titleRef, atStart, atEnd, bind, failed, retry, loading } =
    useGameLoop();
  const disabled = loading || failed;

  return (
    <section className={css.scene} aria-label="Прогулка по набережной">
      <canvas ref={canvasRef} className={css.canvas} aria-hidden />
      <div className={css.heading} ref={titleRef}>
        <h1>Свадьба в городе фонарей</h1>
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
