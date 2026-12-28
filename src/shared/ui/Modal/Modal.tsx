import { Dialog } from "@base-ui/react/dialog";
import { Drawer } from "@base-ui/react/drawer";
import { useMediaQuery } from "@base-ui/react/unstable-use-media-query";
import cn from "classnames";
import { useRef, type PropsWithChildren, type ReactNode } from "react";

import { Icon } from "../Icon";

import css from "./Modal.module.scss";
import tokens from "shared/styles/tokens.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  header?: ReactNode;
  actions?: ReactNode;
  className?: string;
};

export const Modal = ({
  open,
  onClose,
  title,
  description,
  header,
  actions,
  className,
  children,
}: PropsWithChildren<Props>) => {
  const popupRef = useRef<HTMLDivElement>(null);
  const isDrawer = useMediaQuery(tokens.mobile, { noSsr: true });
  const Overlay = isDrawer ? Drawer : Dialog;

  const viewport = (
    <Overlay.Viewport className={cn(css.viewport, isDrawer && css.mobile)}>
      <Overlay.Popup
        ref={popupRef}
        initialFocus={popupRef}
        className={cn("stack", css.modal, className)}
      >
        <header className={cn("text-center", css.header)}>
          <Overlay.Close
            className={css.close}
            aria-label="Закрыть окно"
            data-base-ui-swipe-ignore=""
          >
            <Icon name="close" size={24} />
          </Overlay.Close>

          <Overlay.Title className={css.title} hidden={Boolean(header)}>
            {title}
          </Overlay.Title>
          {header && (
            <div className={css.customHeader} data-base-ui-swipe-ignore="">
              {header}
            </div>
          )}
          {description && (
            <Overlay.Description className={css.description}>{description}</Overlay.Description>
          )}
        </header>

        <div className={css.content} data-base-ui-swipe-ignore="">
          {children}
        </div>

        {actions && (
          <footer className={cn("row gap-8", css.actions)} data-base-ui-swipe-ignore="">
            {actions}
          </footer>
        )}
      </Overlay.Popup>
    </Overlay.Viewport>
  );

  return (
    <Overlay.Root
      open={open}
      onOpenChange={next => {
        if (!next) onClose();
      }}
    >
      <Overlay.Portal>
        <Overlay.Backdrop className={css.backdrop} />
        {isDrawer ? (
          <Drawer.VirtualKeyboardProvider>{viewport}</Drawer.VirtualKeyboardProvider>
        ) : (
          viewport
        )}
      </Overlay.Portal>
    </Overlay.Root>
  );
};
