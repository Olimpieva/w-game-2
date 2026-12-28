import sparrowUrl from "assets/game/props/sparrow.png";
import canopyUrl from "assets/game/river/canopy.png";
import deckUrl from "assets/game/river/deck.png";
import morningUrl from "assets/game/river/morning.png";
import nightUrl from "assets/game/river/night.png";
import petalsUrl from "assets/game/river/petals.png";
import quayUrl from "assets/game/river/quay.png";
import bankUrl from "assets/game/river/valley.png";
import { sprites as shops } from "assets/game/shops/atlas.json";
import mirrorUrl from "assets/game/shops/mirror.png";
import silkUrl from "assets/game/shops/silk-tall.png";
import { loadImage } from "shared/lib";

export type Sprite = { image: HTMLImageElement; rect: number[] };
export type Images = Awaited<ReturnType<typeof loadImages>>;

export const loadImages = async () => {
  const [bank, bankLeft, bankRight, quay, canopy, petals, deck, sparrow, mirror, silk] =
    await Promise.all([
      loadImage(bankUrl),
      loadImage(morningUrl),
      loadImage(nightUrl),
      loadImage(quayUrl),
      loadImage(canopyUrl),
      loadImage(petalsUrl),
      loadImage(deckUrl),
      loadImage(sparrowUrl),
      loadImage(mirrorUrl),
      loadImage(silkUrl),
    ]);

  return {
    bank,
    bankLeft,
    bankRight,
    quay,
    canopy,
    petals,
    deck,
    sparrow,
    mirror: { image: mirror, rect: shops.mirror.rect },
    silk: { image: silk, rect: shops["silk-closed"].rect },
    silkOpen: { image: silk, rect: shops["silk-open"].rect },
  };
};
