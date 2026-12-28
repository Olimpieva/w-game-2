import { sprites } from "assets/game/props/atlas.json";
import layout from "assets/game/river/layout.json";
import { stops } from "entities/stage";

export type Camera = ReturnType<typeof measureStage>;
const baseOffset = 0.049;
const tallest = Math.max(...stops.map(stop => stop.height));
const arch = stops[layout.ceremonyIndex];
const archAspect = sprites.chimes.rect[2] / sprites.chimes.rect[3];

// Кнопки и заголовок измеряются в CSS-пикселях. Координаты рисунков — в пикселях холста.
export const measureStage = (
  width: number,
  height: number,
  actionTop: number,
  titleBottom: number,
  ratio: number,
) => {
  const feet = actionTop * ratio - Math.max(9 * ratio, height * 0.019);
  const space = feet - titleBottom * ratio - height * 0.014;
  const scale = Math.max(0, Math.min(1, space / (height * (tallest + baseOffset))));
  const unit = height * scale;
  const ground = Math.round(feet - unit * 0.173);
  const base = feet - unit * baseOffset;
  // На широком экране раскрываем больше пейзажа, сохраняя героев рядом с центром.
  const stageWidth = Math.min(width, height * 0.62);
  // Арка и молодожёны стоят у перил в глубине сцены, позади линии лавок.
  const archBase = ground + unit * 0.079;
  const archWidth = stageWidth * Math.min(arch.maxWidth, 2 * (1 - arch.center));
  const archSpace = Math.max(0, archBase - titleBottom * ratio - height * 0.014);
  const archUnit = Math.min(unit, archWidth / (arch.height * archAspect), archSpace / arch.height);
  const depth = floorScale({ height, ground }, base);
  const interval = Math.max(
    stageWidth * layout.stageSpacing,
    (width / 2 + stageWidth * 0.53) / depth,
  );

  return {
    width,
    height,
    // У почтового ящика строка подзаголовка свободна для салюта.
    skyTop: (titleBottom - 24) * ratio,
    stageWidth,
    interval,
    ratio,
    feet,
    unit,
    base,
    archBase,
    archUnit,
    ground,
    railHeight: Math.round(Math.max(height * 0.15, unit * layout.railHeight)),
    bankHeight: ground + height * (layout.bankHeight - layout.walkwayTop),
  };
};

export const floorScale = ({ height, ground }: { height: number; ground: number }, y: number) => {
  const depth = (y - ground) / (height - ground);

  return layout.farScale + (layout.nearScale - layout.farScale) * depth;
};

export const getStandX = (
  camera: Camera,
  position: number,
  index: number,
  center: number = stops[index].center,
  y = camera.base,
) => {
  const { width, stageWidth, interval } = camera;
  const delta = (index - position) * interval;

  return width / 2 + (center - 0.5) * stageWidth + delta * floorScale(camera, y);
};

export const getBankPosition = (position: number) => {
  const index = Math.min(Math.floor(position), layout.stops.length - 2);
  const start = layout.bankPositions[index];
  const end = layout.bankPositions[index + 1];

  return start + (end - start) * (position - index);
};

// Координаты на центральном листе valley.png. Утренний берег продолжается при x < 0.
const sun = { x: 1296, y: 328 };

export const getBankView = (
  camera: Camera,
  bank: { width: number; height: number },
  position: number,
) => {
  const { width, bankHeight, archBase, archUnit } = camera;
  const { ceremonyIndex } = layout;
  // Солнце в просвете между левым и средним фонарями, над головами пары.
  const archHeight = archUnit * arch.height;
  const targetX = getStandX(camera, ceremonyIndex, ceremonyIndex) - archHeight * archAspect * 0.092;
  const targetY = archBase - archHeight * 0.69;
  // Масштаб и высота горизонта постоянны на всём маршруте, включая закат.
  const scale = Math.max(bankHeight / bank.height, targetY / sun.y, width / (bank.height * 4));
  const span = width / scale;
  const y = Math.max(0, Math.min(bank.height - bankHeight / scale, sun.y - targetY / scale));
  const sunset = sun.x - targetX / scale;
  // На телефоне видны мост в начале и ночные дома в конце центрального листа.
  // В широком кадре раскрываем соседние участки и оставляем солнце за краем.
  const morning = Math.min(0, bank.width * 0.1 - span / 2, bank.width * 0.44 - span);
  const night = Math.min(
    bank.width * 2 - span - layout.nightOverlap,
    Math.max(bank.width * 0.75, bank.width - span - 32),
  );
  const progress = getBankPosition(position);
  const pivot = layout.bankPositions[ceremonyIndex];
  const x =
    progress <= pivot
      ? morning + (sunset - morning) * (progress / pivot)
      : sunset + (night - sunset) * ((progress - pivot) / (1 - pivot));

  return {
    x,
    y,
    width: span,
    height: bankHeight / scale,
  };
};
