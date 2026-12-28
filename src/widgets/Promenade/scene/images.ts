import { sprites as props } from "assets/game/props/atlas.json";
import sparrowUrl from "assets/game/props/sparrow.png";
import canopyUrl from "assets/game/river/canopy.png";
import deckUrl from "assets/game/river/deck.png";
import morningUrl from "assets/game/river/morning.png";
import nightUrl from "assets/game/river/night.png";
import petalsUrl from "assets/game/river/petals.png";
import quayUrl from "assets/game/river/quay.png";
import bankUrl from "assets/game/river/valley.png";
import { sprites as shops } from "assets/game/shops/atlas.json";
import { stops, type StopId } from "entities/stage";
import { loadImage } from "shared/lib";

const paths = import.meta.glob<string>(
  [
    "/src/assets/game/shops/*.png",
    "!/src/assets/game/shops/{silk,mirror-gate,gate-closed,owl-shuttle,coach,estate,directions}.png",
    "/src/assets/game/shops/{river-portal,restaurant-interior,river-cloud,stork}.webp",
    "/src/assets/game/props/{calendar,postbox}.png",
    "/src/assets/game/props/{chimes,kiss-couple}.webp",
  ],
  { eager: true, import: "default" },
);
const sprites = { ...shops, ...props };
type SpriteKey = keyof typeof sprites;

const art: Record<StopId, [SpriteKey, SpriteKey?]> = {
  mirror: ["mirror"],
  date: ["calendar"],
  gate: ["portal", "stork-idle"],
  silk: ["silk-closed", "silk-open"],
  drinks: ["drinks-closed", "drinks-open"],
  salad: ["salad-closed", "salad-open"],
  "main-course": ["main-course-closed", "main-course-open"],
  ceremony: ["chimes", "kiss"],
  cake: ["cake-closed", "cake-open"],
  transfer: ["bus-stop", "bus"],
  letter: ["postbox"],
};

export type Sprite = { image: HTMLImageElement; rect: number[] };
export type PortalBackdrop = { interior: Sprite; cloud: Sprite };
export type LocationArt = { main: Sprite; extra?: Sprite; backdrop?: PortalBackdrop };
export type Images = Awaited<ReturnType<typeof loadImages>>;

const loadSprite = async (key: SpriteKey): Promise<Sprite> => {
  const { file, rect } = sprites[key];
  const folder = key in shops ? "shops" : "props";
  const image = await loadImage(paths[`/src/assets/game/${folder}/${file}`]);

  return { image, rect };
};

const loadPortalBackdrop = async () => {
  const [interior, cloud] = await Promise.all([loadSprite("interior"), loadSprite("cloud")]);
  return { interior, cloud };
};

export const loadImages = async () => {
  const locations = new Map<number, LocationArt>();
  const pending = new Map<number, Promise<void>>();
  let deck: HTMLImageElement | undefined;

  const loadLocation = async (index: number) => {
    const { id } = stops[index];
    const [mainKey, extraKey] = art[id];
    const [main, extra, backdrop, timber] = await Promise.all([
      loadSprite(mainKey),
      extraKey && loadSprite(extraKey),
      id === "gate" ? loadPortalBackdrop() : undefined,
      id === "ceremony" && loadImage(deckUrl),
    ]);

    if (timber) deck = timber;
    locations.set(index, { main, extra, backdrop });
  };

  const prepare = (index: number) => {
    if (!stops[index] || locations.has(index)) return Promise.resolve();

    const current = pending.get(index);
    if (current) return current;

    const request = loadLocation(index).finally(() => pending.delete(index));
    pending.set(index, request);

    return request;
  };

  const [bank, bankLeft, bankRight, quay, canopy, petals, sparrow] = await Promise.all([
    loadImage(bankUrl),
    loadImage(morningUrl),
    loadImage(nightUrl),
    loadImage(quayUrl),
    loadImage(canopyUrl),
    loadImage(petalsUrl),
    loadImage(sparrowUrl),
    prepare(0),
  ]);

  return {
    bank,
    bankLeft,
    bankRight,
    quay,
    canopy,
    petals,
    sparrow,
    locations,
    prepare,
    get deck() {
      return deck;
    },
  };
};
