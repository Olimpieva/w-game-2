import type { Wedding } from "config/wedding";
import type { StopId } from "entities/stage";

type Heading = { title: string; subtitle?: string };

export const getHeading = (
  stop: StopId,
  { date, venue, schedule, transferTime }: Wedding,
  name: string,
) => {
  const { reception, ceremony, banquet, cake } = schedule;
  const meal = { title: banquet.label, subtitle: `Начало в ${banquet.time}` };

  const headings: Record<StopId, Heading> = {
    mirror: { title: "Добро пожаловать!", subtitle: name },
    date: {
      title: new Date(date).toLocaleDateString("ru-RU", {
        timeZone: "UTC",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      subtitle: new Date(date).toLocaleDateString("ru-RU", { weekday: "long", timeZone: "UTC" }),
    },
    gate: { title: venue.name, subtitle: venue.address },
    silk: { title: "Дресс-код", subtitle: "Вечерний и деловой стиль" },
    drinks: { title: reception.label, subtitle: `Сбор гостей в ${reception.time}` },
    ceremony: { title: ceremony.label, subtitle: `Говорим «да» в ${ceremony.time}` },
    salad: meal,
    "main-course": meal,
    cake: { title: "Свадебный торт", subtitle: `Первый кусочек в ${cake.time}` },
    transfer: { title: "Финал", subtitle: `Завершение вечера в ${transferTime}` },
    letter: { title: "До скорых встреч!" },
  };

  return headings[stop];
};
