import type { IllustrationName } from "shared/ui";

const transferTime = "23:00";

type MenuOption = { id: string; label: string; image: IllustrationName; exclusive?: boolean };

export type MenuQuestion = {
  label: string;
  question: string;
  multiple: boolean;
  options: readonly MenuOption[];
};

const menu = {
  drinks: {
    label: "Напитки",
    question: "Какие напитки вы предпочитаете?",
    multiple: true,
    options: [
      { id: "white-wine", label: "Белое вино", image: "white-wine" },
      { id: "red-wine", label: "Красное вино", image: "red-wine" },
      { id: "sparkling", label: "Игристое", image: "sparkling" },
      { id: "soju", label: "Соджу", image: "soju" },
      { id: "cognac", label: "Коньяк", image: "cognac" },
      { id: "sake", label: "Саке", image: "sake" },
      { id: "berry-drink", label: "Морс", image: "berry-drink" },
      { id: "lemonade", label: "Лимонад", image: "lemonade" },
      { id: "tea", label: "Чай", image: "tea" },
      { id: "water", label: "Минеральная вода", image: "water" },
    ],
  },
  salad: {
    label: "Салат",
    question: "Какой салат вы предпочитаете?",
    multiple: false,
    options: [
      { id: "greek", label: "Греческий", image: "greek" },
      { id: "caesar", label: "Цезарь", image: "caesar" },
      { id: "shrimp", label: "С креветками", image: "shrimp" },
      { id: "no-salad", label: "Без салата", image: "no-salad" },
    ],
  },
  main: {
    label: "Горячее",
    question: "Какое горячее блюдо вы предпочитаете?",
    multiple: false,
    options: [
      { id: "salmon", label: "Лосось", image: "salmon" },
      { id: "chicken", label: "Курица", image: "chicken" },
      { id: "beef", label: "Говядина", image: "beef" },
      { id: "vegetables", label: "Овощи", image: "vegetables" },
    ],
  },
  cake: {
    label: "Торт",
    question: "Какие вкусы торта вы предпочитаете?",
    multiple: true,
    options: [
      { id: "berry-cake", label: "Ягодный", image: "berry-cake" },
      { id: "chocolate-cake", label: "Шоколадный", image: "chocolate-cake" },
      { id: "pistachio-cake", label: "Фисташковый", image: "pistachio-cake" },
      { id: "no-cake", label: "Без торта", image: "no-cake", exclusive: true },
    ],
  },
  transfer: {
    label: "Трансфер",
    question: "Понадобится ли вам трансфер?",
    multiple: false,
    options: [
      { id: "shuttle", label: `Да, нужен трансфер`, image: "shuttle" },
      { id: "own-transport", label: "Нет, доберусь самостоятельно", image: "own-transport" },
    ],
  },
} satisfies Record<string, MenuQuestion>;

export type QuestionId = keyof typeof menu;

export const wedding = {
  couple: "Соня и Костя",
  date: "2027-07-17",
  venue: {
    name: "Ресторан «Сахалин»",
    address: "г. Москва, ул. Смоленская, 8",
    mapUrl: "https://yandex.ru/maps/org/sakhalin/175810691116/",
  },
  transferTime,
  schedule: {
    reception: { time: "15:30", label: "Фуршет", image: "sparkling" },
    ceremony: { time: "16:00", label: "Церемония", image: "bouquet" },
    banquet: { time: "17:00", label: "Банкет", image: "salmon" },
    dance: { time: "20:00", label: "Танцы", image: "dance" },
    cake: { time: "22:00", label: "Торт", image: "berry-cake" },
    finale: { time: "23:00", label: "Финал", image: "fireworks" },
  } as const,
  palette: [
    { label: "Бирюза", color: "#176665", image: "ribbon-teal" },
    { label: "Шоколад", color: "#6b4733", image: "ribbon-brown" },
    { label: "Шалфей", color: "#99a86d", image: "ribbon-sage" },
    { label: "Терракота", color: "#bc523c", image: "ribbon-terracotta" },
  ] as const,
  attendance: [
    { id: "yes", label: "Конечно да", image: "bouquet" },
    { id: "no", label: "К сожалению, нет", image: "envelope" },
  ] as const,
  menu,
};

export type Wedding = typeof wedding;
