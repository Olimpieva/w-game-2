import cn from "classnames";
import { useEffect, useState } from "react";

import type { Wedding } from "config/wedding";
import { Button, Modal } from "shared/ui";

import { invitationText, renderInvitation } from "./SaveDate.utils";
import { download } from "../../calendar";

import css from "./SaveDate.module.scss";

type Props = {
  wedding: Wedding;
  open: boolean;
  onClose: () => void;
};

export const SaveDate = ({ wedding, open, onClose }: Props) => {
  const [preview, setPreview] = useState<string>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open || preview || failed) return undefined;

    let active = true;
    renderInvitation(wedding)
      .then(blob => {
        if (active) setPreview(URL.createObjectURL(blob));
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
    };
  }, [open, wedding, preview, failed]);

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const save = () => {
    if (preview) download(preview, `invitation-${wedding.date.replaceAll("-", "")}.png`);
  };

  return (
    <Modal
      className={css.panel}
      open={open}
      title=""
      onClose={onClose}
      actions={
        <Button disabled={!preview} onClick={save}>
          Сохранить
        </Button>
      }
    >
      {preview && (
        <img
          className={css.card}
          src={preview}
          width={1080}
          height={1920}
          alt={Object.values(invitationText(wedding)).join(". ")}
        />
      )}
      {!preview && !failed && (
        <p className={css.status} role="status">
          Готовим приглашение…
        </p>
      )}
      {failed && (
        <div className={cn("stack text-center", css.status)}>
          <p role="alert">Не удалось загрузить приглашение</p>
          <Button variant="text" onClick={() => setFailed(false)}>
            Попробовать снова
          </Button>
        </div>
      )}
    </Modal>
  );
};
