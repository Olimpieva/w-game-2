import { useState } from "react";

import type { StopId } from "entities/stage";
import { useInvitation } from "widgets";

import { useGuestEditor } from "./useGuestEditor";

export const useMainPage = () => {
  const [started, setStarted] = useState(false);
  const invitation = useInvitation();
  const editor = useGuestEditor(invitation.setName);

  const start = () => setStarted(true);
  const openDetails = () => invitation.show("details");

  const handleAction = (id: StopId) => {
    switch (id) {
      case "mirror":
      case "silk":
        editor.open(id);
        break;
      case "letter":
        invitation.show("attendance");
        break;
      case "date":
      case "gate":
      case "ceremony":
        break;
      default:
        invitation.edit(id === "main-course" ? "main" : id, "scene");
    }
  };

  return {
    started,
    start,
    invitation,
    editor,
    paused: invitation.open || !!editor.mode,
    openDetails,
    handleAction,
  };
};
