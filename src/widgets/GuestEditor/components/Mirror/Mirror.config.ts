export const models = [
  { id: "woman", label: "Женщина" },
  { id: "man", label: "Мужчина" },
] as const;

export const tones = [
  { id: "light", label: "Светлый" },
  { id: "tan", label: "Средний" },
  { id: "dark", label: "Темный" },
] as const;

export const hairstyles = {
  woman: [
    { id: "brunette", label: "Каре", name: "Темное каре" },
    { id: "blonde", label: "Распущенные", name: "Светлые распущенные" },
    { id: "mahogany", label: "Пучок", name: "Вишневый пучок со шпилькой" },
  ],
  man: [
    { id: "brunette", label: "Короткая", name: "Короткая темная" },
    { id: "mahogany", label: "Средняя", name: "Каштановая с боковым пробором и челкой" },
    { id: "blonde", label: "Длинная", name: "Объемный блонд" },
  ],
} as const;
