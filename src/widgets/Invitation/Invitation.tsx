import cn from "classnames";
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";

import routeMap from "assets/game/backgrounds/route-map.png";
import type { QuestionId, Wedding } from "config/wedding";
import { Button, Modal } from "shared/ui";

import {
  AnswerList,
  Attendance,
  Details,
  MenuPicker,
  ReplyComment,
  ReplyResult,
} from "./components";
import type { useInvitation } from "./hooks/useInvitation";
import type { Screen } from "./Invitation.types";

import css from "./Invitation.module.scss";

type Props = {
  wedding: Wedding;
  invitation: ReturnType<typeof useInvitation>;
  outfit?: string;
  onOutfitChange?: () => void;
};

const withBack = (action: ReactNode, back: () => void) => (
  <div className={cn("gap-8 text-center", css.reply)}>
    {action}
    <Button variant="text" onClick={back}>
      Назад
    </Button>
  </div>
);

export const Invitation = ({ wedding, invitation, outfit, onOutfitChange }: Props) => {
  const {
    open,
    screen,
    show,
    close,
    edit,
    draftName,
    answers,
    selection,
    result,
    step,
    attendance,
  } = invitation;
  const formId = useId();
  const content = useRef<HTMLDivElement>(null);
  const previous = useRef<Screen | null>(null);
  const firstMissing = useRef<QuestionId | null>(null);

  useLayoutEffect(() => {
    const node = content.current;
    const source = previous.current;
    previous.current = open ? screen : null;
    if (!node || !open || !source) return undefined;

    // На обратном пути фокус и прокрутка возвращаются к редактируемой строке.
    const missing = firstMissing.current;
    firstMissing.current = null;
    const row = missing ?? (source.page === "picker" ? source.question : source.page);
    const trigger = node.querySelector<HTMLButtonElement>(`[data-question="${row}"]`);
    if (missing && trigger) {
      // Даем вложенному окну вернуть фокус в анкету перед переходом к пропуску.
      const frame = requestAnimationFrame(() => trigger.focus());
      return () => cancelAnimationFrame(frame);
    }
    if (trigger) {
      trigger.focus();
    } else {
      if (node.parentElement) node.parentElement.scrollTop = 0;
      node.focus({ preventScroll: true });
    }
    return undefined;
  }, [open, screen, step, result]);

  let title: string;
  let description: string | undefined;
  let body: ReactNode;
  let actions: ReactNode;

  switch (screen.page) {
    case "details":
      title = "Детали свадьбы";
      body = <Details wedding={wedding} onMap={invitation.openMap} />;
      if (!invitation.submitted) {
        actions = <Button onClick={() => show("attendance")}>Подтвердить присутствие</Button>;
      }
      break;

    case "map":
      title = wedding.venue.name;
      description = wedding.venue.address;
      body = <img className={css.map} src={routeMap} alt="Схема проезда к усадьбе" />;
      actions = wedding.venue.mapUrl ? (
        <Button onClick={() => window.open(wedding.venue.mapUrl, "_blank", "noopener,noreferrer")}>
          Открыть в картах
        </Button>
      ) : (
        <Button onClick={close}>
          {screen.from === "scene" ? "Вернуться к прогулке" : "К деталям"}
        </Button>
      );
      break;

    case "picker": {
      const { question } = screen;
      const menu = wedding.menu[question];
      title = menu.question;
      if (menu.multiple) description = "Выберите один или несколько вариантов";
      body = (
        <MenuPicker
          id={question}
          menu={menu}
          value={selection}
          onChange={invitation.setSelection}
        />
      );
      const done = (
        <Button onClick={invitation.applySelection}>
          <span aria-live="polite" aria-atomic="true">
            Готово{menu.multiple && ` · ${selection.length}`}
          </span>
        </Button>
      );
      actions = screen.from === "attendance" ? withBack(done, close) : done;
      break;
    }

    case "attendance": {
      if (result) {
        title = `Спасибо, ${result.name}!`;
        body = <ReplyResult wedding={wedding} guest={result} />;
        actions = <Button onClick={close}>Продолжить прогулку</Button>;
        break;
      }

      // Разные ключи не дают браузеру отправить новую форму кликом с предыдущего шага.
      if (step === "visit") {
        title = "Подтверждение присутствия";
        body = (
          <Attendance
            formId={formId}
            wedding={wedding}
            name={draftName}
            attendance={attendance}
            onNameChange={invitation.setName}
            onAttendanceChange={invitation.setAttendance}
            onSubmit={invitation.next}
          />
        );
        actions = (
          <Button key={step} type="submit" form={formId} disabled={!invitation.name || !attendance}>
            Далее
          </Button>
        );
      } else if (step === "answers") {
        title = "Анкета";
        body = (
          <AnswerList
            wedding={wedding}
            answers={answers}
            onEdit={id => edit(id, "attendance")}
            outfit={outfit}
            onOutfitChange={onOutfitChange}
          />
        );
        actions = withBack(<Button onClick={invitation.next}>Далее</Button>, invitation.back);
      } else {
        title = "Письмо для пары";
        body = (
          <ReplyComment
            formId={formId}
            wedding={wedding}
            answers={attendance === "yes" ? answers : undefined}
            comment={invitation.comment}
            onChange={invitation.setComment}
            onSubmit={invitation.submit}
            onComplete={question => {
              firstMissing.current = question;
              invitation.back();
            }}
          />
        );
        actions = withBack(
          <Button key={step} type="submit" form={formId}>
            Отправить ответы
          </Button>,
          invitation.back,
        );
      }
      break;
    }
  }

  return (
    <Modal
      className={css.panel}
      open={open}
      onClose={close}
      title={title}
      description={description}
      actions={actions}
    >
      <div className={css.body} tabIndex={-1} ref={content} role="group" aria-label={title}>
        {body}
      </div>
    </Modal>
  );
};
