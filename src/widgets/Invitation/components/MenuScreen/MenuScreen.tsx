import { Button, ModalContent } from "shared/ui";

import type { ScreenProps } from "../../Invitation.types";
import { MenuPicker } from "../MenuPicker";
import { ReplyActions } from "../ReplyActions";

export const MenuScreen = ({ wedding, invitation }: ScreenProps) => {
  const { picker, reply, menu, close, applySelection } = invitation;
  if (!picker) return null;

  const { question, from } = picker;
  const options = wedding.menu[question];

  if (reply.result) {
    return (
      <ModalContent title={options.label} actions={<Button onClick={close}>Закрыть</Button>}>
        <MenuPicker id={question} menu={options} value={reply.result.answers?.[question] ?? []} />
      </ModalContent>
    );
  }

  return (
    <ModalContent
      title={options.question}
      description={options.multiple ? "Выберите один или несколько вариантов" : undefined}
      actions={
        <ReplyActions onBack={from === "attendance" ? close : undefined}>
          <Button onClick={applySelection}>
            <span aria-live="polite" aria-atomic="true">
              Готово{options.multiple && ` · ${menu.selection.length}`}
            </span>
          </Button>
        </ReplyActions>
      }
    >
      <MenuPicker
        id={question}
        menu={options}
        value={menu.selection}
        onChange={menu.setSelection}
      />
    </ModalContent>
  );
};
