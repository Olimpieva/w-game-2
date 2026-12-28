import cn from "classnames";

import restaurant from "assets/game/backgrounds/restaurant.webp";
import type { Wedding } from "config/wedding";
import { Icon, Illustration } from "shared/ui";

import css from "./Details.module.scss";

type Props = {
  wedding: Wedding;
};

const dateFormat = new Intl.DateTimeFormat("ru", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export const Details = ({ wedding }: Props) => (
  <div className={cn("stack gap-8 text-center", css.details)}>
    <div>
      <h2>{wedding.couple}</h2>
      <time dateTime={wedding.date}>{dateFormat.format(new Date(wedding.date))}</time>
    </div>

    <img
      className={css.restaurant}
      src={restaurant}
      width={1344}
      height={517}
      alt="Зал с панорамными окнами и серебряными рыбами над мраморной стойкой"
    />

    <div>
      <h3>{wedding.venue.name}</h3>
      <p>{wedding.venue.address}</p>
      {wedding.venue.mapUrl && (
        <a
          className={cn("row gap-4", css.map)}
          href={wedding.venue.mapUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="pin" /> Открыть в Яндекс Картах
        </a>
      )}
    </div>
    <ul className={cn("stack gap-4", css.schedule)} aria-label="Расписание">
      {Object.entries(wedding.schedule).map(([id, { time, label, image }]) => (
        <li key={id} className="row gap-12">
          <Illustration name={image} />
          <time>{time}</time>
          {label}
        </li>
      ))}
    </ul>

    <section className={cn("stack gap-4", css.palette)}>
      <h3 className="row gap-12">Дресс-код</h3>
      <ul className="row gap-4" aria-label="Цвета нарядов">
        {wedding.palette.map(({ image, label }) => (
          <li key={image} className="stack gap-4">
            <Illustration name={image} />
            {label}
          </li>
        ))}
      </ul>
    </section>
  </div>
);
