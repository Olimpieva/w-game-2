import cn from "classnames";
import { useState } from "react";

import landscape from "assets/game/backgrounds/cover-wide.webp";
import portrait from "assets/game/backgrounds/cover.webp";
import type { Wedding } from "config/wedding";
import { Button, Icon } from "shared/ui";

import css from "./Cover.module.scss";

type Props = {
  wedding: Wedding;
  submitted: boolean;
  onOpen: () => void;
  onDetails: () => void;
};

export const Cover = ({ wedding, submitted, onOpen, onDetails }: Props) => {
  const visitKey = `w-game-2:opened:${wedding.date}:${wedding.couple}`;
  const [returning] = useState(() => {
    try {
      return localStorage.getItem(visitKey) === "1";
    } catch {
      return false;
    }
  });

  const open = () => {
    try {
      localStorage.setItem(visitKey, "1");
    } catch {
      // Без доступа к хранилищу детали по-прежнему доступны у зеркала.
    }
    onOpen();
  };

  return (
    <section className={cn("stack text-center", css.cover)}>
      <picture>
        <source media="(min-aspect-ratio: 3/5)" srcSet={landscape} />
        <img src={portrait} fetchPriority="high" alt="" />
      </picture>
      <header className="stack gap-4">
        <h1>{wedding.couple}</h1>
        <p>приглашают вас на свадьбу!</p>
      </header>
      <div className={cn("stack gap-12", css.actions)}>
        <Button onClick={open}>Открыть приглашение</Button>
        {returning && (
          <Button variant="paper" onClick={onDetails}>
            <Icon name="envelope" size={24} />
            {submitted ? "Детали свадьбы" : "Детали и анкета"}
          </Button>
        )}
      </div>
    </section>
  );
};
