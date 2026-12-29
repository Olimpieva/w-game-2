import { useState } from "react";

import type { GuestLook } from "entities/guest";

type Editor = "mirror" | "silk";

export const useGuestEditor = (onNameChange: (name: string) => void) => {
  const [look, setLook] = useState<GuestLook | null>(null);
  const [mode, setMode] = useState<Editor | null>(null);

  const close = () => setMode(null);

  const save = (value: GuestLook, name: string) => {
    setLook(value);
    if (mode === "mirror") onNameChange(name);
    close();
  };

  return { look, mode, open: setMode, close, save };
};
