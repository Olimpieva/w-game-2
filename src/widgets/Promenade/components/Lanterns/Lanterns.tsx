import cn from "classnames";
import type { CSSProperties } from "react";

import { Illustration } from "shared/ui";

import css from "./Lanterns.module.scss";

const count = 8;
const positions = Array.from({ length: count }, (_, index) => (2 * (index + 1)) / (count + 1) - 1);
const curve = "M -1 0 Q 0 2 1 0";

export const Lanterns = ({ progress }: { progress: number }) => (
  <div
    className={css.rope}
    role="progressbar"
    aria-label="Прогулка"
    aria-valuenow={progress}
    aria-valuemax={count}
  >
    <div className={css.arc}>
      <svg className={css.cord} viewBox="-1 0 2 1" preserveAspectRatio="none" aria-hidden>
        <path d={curve} className={css.edge} />
        <path d={curve} className={css.thread} />
        <path d={curve} className={css.highlight} />
      </svg>
      {positions.map((position, index) => (
        <span
          key={position}
          className={css.tie}
          style={{ "--position": position } as CSSProperties}
        >
          <Illustration
            name={index < progress ? "lanternOn" : "lanternOff"}
            className={cn(css.lantern, index < progress && css.lit)}
          />
        </span>
      ))}
    </div>
  </div>
);
