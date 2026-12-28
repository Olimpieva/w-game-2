import mirror from "assets/game/mirror/atlas.json";
import mirrorMan from "assets/game/mirror/mirror-man.png";
import mirrorWoman from "assets/game/mirror/mirror-woman.png";
import props from "assets/game/props/atlas.json";
import keepsakes from "assets/game/props/keepsakes.png";
import lanterns from "assets/game/props/lanterns.png";
import sparrow from "assets/game/props/sparrow.png";
import menu from "assets/ui/illustrations/atlas.json";
import celebration from "assets/ui/illustrations/celebration.png";
import dessert from "assets/ui/illustrations/dessert-transfer.png";
import dishes from "assets/ui/illustrations/dishes.png";
import drinks from "assets/ui/illustrations/drinks.png";
import man from "assets/ui/illustrations/man.png";
import ribbons from "assets/ui/illustrations/ribbons.webp";
import wardrobe from "assets/ui/illustrations/wardrobe.png";
import woman from "assets/ui/illustrations/woman.png";

const sheets: Record<string, string> = {
  "celebration.png": celebration,
  "dessert-transfer.png": dessert,
  "dishes.png": dishes,
  "drinks.png": drinks,
  "keepsakes.png": keepsakes,
  "lanterns.png": lanterns,
  "man.png": man,
  "mirror-man.png": mirrorMan,
  "mirror-woman.png": mirrorWoman,
  "ribbons.webp": ribbons,
  "wardrobe.png": wardrobe,
  "woman.png": woman,
  "sparrow.png": sparrow,
};

const frames = {
  ...menu.sprites,
  ...mirror.sprites,
  bouquet: props.sprites.bouquet,
  envelope: props.sprites.envelope,
  sakura: props.sprites.sakura,
  sparrow: props.sprites["sparrow-letter"],
  sparrowRest: props.sprites["sparrow-rest"],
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
