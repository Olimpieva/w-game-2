import { DEFAULT_GUEST, type GuestLook } from "entities/guest";
import { Button, Modal } from "shared/ui";

import { Mirror, OutfitPicker } from "./components";

type Props = {
  mode: "mirror" | "silk";
  look: GuestLook | null;
  name: string;
  fromInvitation?: boolean;
  onSave: (look: GuestLook, name: string) => void;
  onClose: () => void;
};

export const GuestEditor = ({ mode, look, name, fromInvitation, onSave, onClose }: Props) => {
  if (mode === "mirror") {
    return <Mirror look={look} name={name} onSave={onSave} onClose={onClose} />;
  }

  const guest = look ?? DEFAULT_GUEST;
  const title = look?.color ? "Сменить наряд" : "Выбрать наряд";

  return (
    <Modal
      open
      onClose={onClose}
      title={title}
      actions={
        fromInvitation && (
          <Button variant="text" onClick={onClose}>
            Назад
          </Button>
        )
      }
    >
      <OutfitPicker
        look={guest}
        onChange={color => onSave(guest.color === color ? guest : { ...guest, color }, name)}
      />
    </Modal>
  );
};
