import mirror from "assets/game/mirror/atlas.json";
import mirrorMan from "assets/game/mirror/mirror-man.png";
import mirrorWoman from "assets/game/mirror/mirror-woman.png";
import props from "assets/game/props/atlas.json";
import lanterns from "assets/game/props/lanterns.png";
import menu from "assets/ui/illustrations/atlas.json";
import man from "assets/ui/illustrations/man.png";
import wardrobe from "assets/ui/illustrations/wardrobe.png";
import woman from "assets/ui/illustrations/woman.png";

const sheets: Record<string, string> = {
  "lanterns.png": lanterns,
  "man.png": man,
  "mirror-man.png": mirrorMan,
  "mirror-woman.png": mirrorWoman,
  "wardrobe.png": wardrobe,
  "woman.png": woman,
};

const frames = {
  ...menu.sprites,
  ...mirror.sprites,
  lanternOn: props.sprites["lantern-on"],
  lanternOff: props.sprites["lantern-off"],
};

export type IllustrationName = keyof typeof frames;

type Props = {
  name: IllustrationName;
  className?: string;
};

export const Illustration = ({ name, className }: Props) => {
  const {
    file,
    rect: [x, y, width, height],
  } = frames[name];

  return (
    <svg aria-hidden className={className} viewBox={`0 0 ${width} ${height}`}>
      <svg width={width} height={height} overflow="hidden">
        <image x={-x} y={-y} href={sheets[file]} />
      </svg>
    </svg>
  );
};
