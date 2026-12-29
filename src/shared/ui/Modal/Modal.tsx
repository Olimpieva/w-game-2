import { Dialog } from "@base-ui/react/dialog";
import { Drawer } from "@base-ui/react/drawer";
import { useMediaQuery } from "@base-ui/react/unstable-use-media-query";
import cn from "classnames";
import {
  createContext,
  useContext,
  useRef,
  type PropsWithChildren,
  type ReactNode,
  type RefObject,
} from "react";

import { Icon } from "../Icon";

import css from "./Modal.module.scss";
import tokens from "shared/styles/tokens.module.scss";

type RootProps = PropsWithChildren<{
  open: boolean;
  onClose: () => void;
  className?: string;
  popupRef?: RefObject<HTMLDivElement | null>;
}>;

type ContentProps = PropsWithChildren<{
  title?: string;
  hideTitle?: boolean;
  description?: string;
  header?: ReactNode;
  actions?: ReactNode;
}>;

const OverlayContext = createContext<typeof Dialog | typeof Drawer>(Dialog);

export const ModalRoot = ({ open, onClose, popupRef, className, children }: RootProps) => {
  const internalRef = useRef<HTMLDivElement>(null);
  const ref = popupRef ?? internalRef;
  const isDrawer = useMediaQuery(tokens.mobile, { noSsr: true });
  const Overlay = isDrawer ? Drawer : Dialog;

  const viewport = (
    <Overlay.Viewport className={cn(css.viewport, isDrawer && css.mobile)}>
      <Overlay.Popup ref={ref} initialFocus={ref} className={cn("stack", css.modal, className)}>
        <OverlayContext.Provider value={Overlay}>{children}</OverlayContext.Provider>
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

export const ModalContent = ({
  title,
  hideTitle,
  description,
  header,
  actions,
  children,
}: ContentProps) => {
  const Overlay = useContext(OverlayContext);

  return (
    <>
      <header className={cn("text-center", css.header)}>
        <Overlay.Close className={css.close} aria-label="Закрыть окно" data-base-ui-swipe-ignore="">
          <Icon name="close" size={24} />
        </Overlay.Close>
        {title && (
          <Overlay.Title className={css.title} hidden={hideTitle || Boolean(header)}>
            {title}
          </Overlay.Title>
        )}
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
    </>
  );
};

export const Modal = ({
  open,
  onClose,
  className,
  popupRef,
  ...content
}: RootProps & ContentProps) => (
  <ModalRoot open={open} onClose={onClose} className={className} popupRef={popupRef}>
    <ModalContent {...content} />
  </ModalRoot>
);
