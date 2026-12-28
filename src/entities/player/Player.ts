import { stops, walkEnd, walkStart, type Direction } from "entities/stage";

export const stepDistance = 0.16;
export const walkSpeed = 0.28;

// На подходе показываем действие немного раньше остановки. Оно остаётся
// доступным на протяжении всей стойки, пока гость проходит перед ней.
export const getActiveStop = (position: number) => {
  const index = Math.floor(position + 0.08);
  return position <= index + 0.68 ? index : null;
};

export const getWaypoint = (position: number) => {
  const active = getActiveStop(position);
  const index = active ?? Math.round(position);

  return {
    active,
    index,
    progress: stops[active ?? Math.floor(position)].progress,
    atStart: position === walkStart,
    atEnd: position === walkEnd,
  };
};

type Player = { position: number; greeted: number | null };

export const move = (player: Player, direction: Direction, distance: number) => {
  const next = player.position + direction * distance;
  const boundary = direction === 1 ? walkEnd : walkStart;
  let target = direction === 1 ? Math.floor(player.position) + 1 : Math.ceil(player.position) - 1;

  // При развороте внутри уже посещённой зоны повторно не останавливаемся.
  // Под свадебной аркой можно идти дальше, не отпуская кнопку.
  while (
    target > walkStart &&
    target < walkEnd &&
    (target === player.greeted || stops[target].id === "ceremony")
  ) {
    target += direction;
  }
  target = direction === 1 ? Math.min(target, boundary) : Math.max(target, boundary);

  const stopped = (target - next) * direction <= 1e-8;
  const position = stopped ? target : next;
  let greeted = player.greeted;
  if (stopped) greeted = target;
  else if (getActiveStop(position) !== greeted) greeted = null;

  return { position, greeted, stopped };
};
