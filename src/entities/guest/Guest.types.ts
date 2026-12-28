export type OutfitColor = "teal" | "brown" | "sage" | "terracotta";

export type GuestLook = {
  model: "woman" | "man";
  hair: "brunette" | "blonde" | "mahogany";
  tone: "light" | "tan" | "dark";
  color: OutfitColor | null;
};

export type GuestFrame = {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
};

export type Layer = {
  url: string;
  rect: number[];
  neck: number[];
  height: number;
  mask: string;
};

export type Body = Layer & {
  cut?: number;
  trim?: number[];
  arm?: number;
};

export type Head = Layer & {
  split?: number;
};
