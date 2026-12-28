export const models = [
  { id: "woman", label: "Женщина" },
  { id: "man", label: "Мужчина" },
] as const;

export const tones = [
  { id: "light", label: "Светлый" },
  { id: "tan", label: "С загаром" },
  { id: "dark", label: "Тёмный" },
] as const;

export const hairstyles = {
  woman: [
    { id: "brunette", label: "Каре", name: "Тёмное каре" },
    { id: "blonde", label: "Вульфкат", name: "Светлый вульфкат" },
    { id: "mahogany", label: "Пучок", name: "Вишнёвый пучок со шпилькой" },
  ],
  man: [
    { id: "brunette", label: "Короткая", name: "Короткая тёмная" },
    { id: "blonde", label: "Блонд", name: "Объёмный блонд" },
    { id: "mahogany", label: "С чёлкой", name: "Каштановая с боковым пробором и чёлкой" },
  ],
} as const;
