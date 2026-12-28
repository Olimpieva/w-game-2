import { useState } from "react";

import { wedding } from "config/wedding";
import type { GuestLook } from "entities/guest";
import { GuestEditor, Promenade } from "widgets";

type Editor = "mirror" | "silk";

export const MainPage = () => {
  const [name, setName] = useState("");
  const [look, setLook] = useState<GuestLook | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);

  const closeEditor = () => {
    setEditor(null);
  };

  const saveEditor = (value: GuestLook, guestName: string) => {
    setLook(value);
    setName(guestName);
    closeEditor();
  };

  return (
    <main>
      <Promenade wedding={wedding} look={look} name={name} paused={!!editor} onAction={setEditor} />
      {editor && (
        <GuestEditor
          mode={editor}
          name={name}
          look={look}
          onSave={saveEditor}
          onClose={closeEditor}
        />
      )}
    </main>
  );
};
