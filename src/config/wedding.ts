const transferTime = "23:00";

export const wedding = {
  couple: "Соня и Костя",
  date: "2027-07-17",
  venue: {
    name: "Ресторан «Сахалин»",
    address: "г. Москва, ул. Смоленская, 8",
  },
  transferTime,
  schedule: {
    reception: { time: "15:30", label: "Фуршет" },
    ceremony: { time: "16:00", label: "Церемония" },
    banquet: { time: "17:00", label: "Банкет" },
    cake: { time: "22:00", label: "Торт" },
  } as const,
};

export type Wedding = typeof wedding;
