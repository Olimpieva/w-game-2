import type { MenuQuestion } from "config/wedding";

export const getMenuOptions = (
  menu: MenuQuestion,
  value: string[],
  onChange?: (selection: string[]) => void,
) => {
  const exclusiveId = menu.options.find(option => option.exclusive)?.id;

  const nextSelection = (id: string, checked: boolean) => {
    if (!checked) return value.filter(item => item !== id);
    if (id === exclusiveId) return [id];
    return [...value.filter(item => item !== exclusiveId), id];
  };

  return menu.options.map(({ id, image, label }) => {
    const selected = value.includes(id);
    const input = menu.multiple
      ? {
          type: "checkbox" as const,
          checked: selected,
          onCheckedChange: (checked: boolean) => onChange?.(nextSelection(id, checked)),
        }
      : { type: "radio" as const };

    return { id, image, label, selected, input };
  });
};
