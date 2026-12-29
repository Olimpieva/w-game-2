import { wedding } from "config/wedding";
import { Cover, GuestEditor, Invitation, Promenade } from "widgets";

import { useMainPage } from "./hooks/useMainPage";

export const MainPage = () => {
  const { started, start, invitation, editor, paused, openDetails, handleAction } = useMainPage();

  return (
    <main>
      {started ? (
        <Promenade
          wedding={wedding}
          look={editor.look}
          name={invitation.name}
          paused={paused}
          submitted={invitation.submitted}
          onAction={handleAction}
          onDetails={openDetails}
        />
      ) : (
        <Cover
          wedding={wedding}
          submitted={invitation.submitted}
          onOpen={start}
          onDetails={openDetails}
        />
      )}
      {editor.mode ? (
        <GuestEditor
          mode={editor.mode}
          name={invitation.name}
          look={editor.look}
          onSave={editor.save}
          onClose={editor.close}
        />
      ) : (
        <Invitation wedding={wedding} invitation={invitation} fromCover={!started} />
      )}
    </main>
  );
};
