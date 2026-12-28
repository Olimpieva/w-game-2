// Центр по горизонтали и высота в долях кадра. Зеркало и дата делят первый фонарь,
// обе лавки банкета — шестой, трансфер и письмо — восьмой.
export const stops = [
  {
    id: "mirror",
    progress: 1,
    center: 0.626,
    height: 0.456,
    maxWidth: 0.71,
    action: "Выбрать персонажа",
  },
  {
    id: "date",
    progress: 1,
    center: 0.641,
    height: 0.361,
    maxWidth: 0.735,
    action: "Сохранить дату",
  },
  {
    id: "gate",
    progress: 2,
    center: 0.746,
    height: 0.412,
    maxWidth: 0.48,
    action: "Посмотреть карту",
  },
  {
    id: "silk",
    progress: 3,
    center: 0.646,
    height: 0.467,
    maxWidth: 0.735,
    action: "Выбрать наряд",
  },
  {
    id: "drinks",
    progress: 4,
    center: 0.638,
    height: 0.457,
    maxWidth: 0.735,
    action: "Выбрать напитки",
  },
  { id: "ceremony", progress: 5, center: 0.568, height: 0.468, maxWidth: 1, action: "" },
  {
    id: "salad",
    progress: 6,
    center: 0.652,
    height: 0.434,
    maxWidth: 0.735,
    action: "Выбрать салат",
  },
  {
    id: "main-course",
    progress: 6,
    center: 0.633,
    height: 0.43,
    maxWidth: 0.735,
    action: "Выбрать горячее",
  },
  {
    id: "cake",
    progress: 7,
    center: 0.644,
    height: 0.435,
    maxWidth: 0.735,
    action: "Выбрать десерт",
  },
  {
    id: "transfer",
    progress: 8,
    center: 0.57,
    height: 0.43,
    maxWidth: 0.846,
    action: "Выбрать трансфер",
  },
  {
    id: "letter",
    progress: 8,
    center: 0.632,
    height: 0.256,
    maxWidth: 0.735,
    action: "Подтвердить присутствие",
  },
] as const;

export type StopId = (typeof stops)[number]["id"];
export const walkStart = 0;
export const walkEnd = stops.length - 1;
