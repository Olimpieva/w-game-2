import { useEffect, useState } from "react";

import { loadFarewell, loadGuestFrames, type GuestFrame, type GuestLook } from "entities/guest";

import { createScene, type Scene } from "../scene";

type Guest = {
  look: GuestLook;
  frames: GuestFrame[];
};

type Farewell = {
  look: GuestLook;
  letter: GuestFrame;
  wave: GuestFrame;
};

export const useArtwork = (look: GuestLook | null, nearMailbox: boolean) => {
  const [scene, setScene] = useState<Scene>();
  const [guest, setGuest] = useState<Guest>();
  const [farewell, setFarewell] = useState<Farewell>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let disposed = false;

    createScene().then(
      result => {
        if (!disposed) setScene(result);
      },
      () => {
        if (!disposed) setFailed(true);
      },
    );

    return () => {
      disposed = true;
    };
  }, [attempt]);

  useEffect(() => {
    if (!look) return undefined;
    let disposed = false;

    loadGuestFrames(look).then(
      frames => {
        if (!disposed) setGuest({ look, frames });
      },
      () => {
        if (!disposed) setFailed(true);
      },
    );

    return () => {
      disposed = true;
    };
  }, [look, attempt]);

  useEffect(() => {
    if (!look || !nearMailbox || farewell?.look === look) return undefined;
    let disposed = false;

    Promise.all([loadFarewell(look, false), loadFarewell(look, true)]).then(
      ([letter, wave]) => {
        if (!disposed) setFarewell({ look, letter, wave });
      },
      () => {
        if (!disposed) setFailed(true);
      },
    );

    return () => {
      disposed = true;
    };
  }, [look, nearMailbox, farewell, attempt]);

  const retry = () => {
    setFailed(false);
    setScene(undefined);
    setAttempt(value => value + 1);
  };

  return {
    scene,
    guest: guest?.frames ?? null,
    farewell: farewell?.look === look ? farewell : null,
    failed,
    setFailed,
    retry,
    loading: !failed && (!scene || Boolean(look && !guest)),
  };
};
