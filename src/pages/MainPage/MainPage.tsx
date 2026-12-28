import { useState } from "react";

import { wedding } from "config/wedding";
import { getOutfitLabel, type GuestLook } from "entities/guest";
import type { StopId } from "entities/stage";
import { GuestEditor, Invitation, Promenade, useInvitation } from "widgets";

type Editor = "mirror" | "silk";

export const MainPage = () => {
  const invitation = useInvitation();
  const [look, setLook] = useState<GuestLook | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);

  const openDetails = () => invitation.show("details");

  const handleAction = (id: StopId) => {
    switch (id) {
      case "mirror":
      case "silk":
        setEditor(id);
        break;
      case "gate":
        invitation.openMap();
        break;
      case "letter":
        invitation.show("attendance");
        break;
      case "date":
      case "ceremony":
        break;
      default:
        invitation.edit(id === "main-course" ? "main" : id, "scene");
    }
  };

  const closeEditor = () => {
    setEditor(null);
  };

  const saveEditor = (value: GuestLook, name: string) => {
    setLook(value);
    if (editor === "mirror") invitation.setName(name);
    closeEditor();
  };

  return (
    <main>
      <Promenade
        wedding={wedding}
        look={look}
        name={invitation.name}
        paused={invitation.open || !!editor}
        submitted={invitation.submitted}
        onAction={handleAction}
        onDetails={openDetails}
      />
      {!editor && (
        <Invitation
          wedding={wedding}
          invitation={invitation}
          outfit={look?.color ? getOutfitLabel(look) : undefined}
          onOutfitChange={() => setEditor("silk")}
        />
      )}
      {editor && (
        <GuestEditor
          mode={editor}
          fromInvitation={invitation.open}
          name={invitation.name}
          look={look}
          onSave={saveEditor}
          onClose={closeEditor}
        />
      )}
    </main>
  );
};
