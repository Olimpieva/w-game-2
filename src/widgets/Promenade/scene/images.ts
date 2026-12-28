import canopyUrl from "assets/game/river/canopy.png";
import deckUrl from "assets/game/river/deck.png";
import morningUrl from "assets/game/river/morning.png";
import nightUrl from "assets/game/river/night.png";
import petalsUrl from "assets/game/river/petals.png";
import quayUrl from "assets/game/river/quay.png";
import bankUrl from "assets/game/river/valley.png";
import { loadImage } from "shared/lib";

export type Images = Awaited<ReturnType<typeof loadImages>>;

export const loadImages = async () => {
  const [bank, bankLeft, bankRight, quay, canopy, petals, deck] = await Promise.all([
    loadImage(bankUrl),
    loadImage(morningUrl),
    loadImage(nightUrl),
    loadImage(quayUrl),
    loadImage(canopyUrl),
    loadImage(petalsUrl),
    loadImage(deckUrl),
  ]);

  return { bank, bankLeft, bankRight, quay, canopy, petals, deck };
};
