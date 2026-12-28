import { useEffect, useState } from "react";

import { createScene, type Scene } from "../scene";

export const useArtwork = () => {
  const [scene, setScene] = useState<Scene>();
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

  const retry = () => {
    setFailed(false);
    setScene(undefined);
    setAttempt(value => value + 1);
  };

  return { scene, failed, setFailed, retry, loading: !failed && !scene };
};
