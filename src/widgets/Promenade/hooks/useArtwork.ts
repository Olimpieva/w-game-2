import { useEffect, useState } from "react";

import { loadGuestFrames, type GuestFrame, type GuestLook } from "entities/guest";

import { createScene, type Scene } from "../scene";

export const useArtwork = (look: GuestLook | null) => {
  const [scene, setScene] = useState<Scene>();
  const [guest, setGuest] = useState<GuestFrame[]>();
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
        if (!disposed) setGuest(frames);
      },
      () => {
        if (!disposed) setFailed(true);
      },
    );

    return () => {
      disposed = true;
    };
  }, [look, attempt]);

  const retry = () => {
    setFailed(false);
    setScene(undefined);
    setAttempt(value => value + 1);
  };

  return {
    scene,
    guest: guest ?? null,
    failed,
    setFailed,
    retry,
    loading: !failed && (!scene || Boolean(look && !guest)),
  };
};
