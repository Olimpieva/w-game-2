import { sprites } from "assets/ui/illustrations/atlas.json";
import ribbonsUrl from "assets/ui/illustrations/ribbons.webp";
import paperUrl from "assets/ui/invitation-paper.webp";
import type { Wedding } from "config/wedding";
import { loadImage } from "shared/lib";

export const invitationText = ({ couple, date, venue, schedule, palette }: Wedding) => {
  const day = new Date(date);
  return {
    couple,
    weekday: day.toLocaleDateString("ru-RU", { weekday: "long", timeZone: "UTC" }).toUpperCase(),
    date: day
      .toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
      .replace(/\sг\.$/, ""),
    venue: venue.name,
    address: venue.address.replace(/^г\.\s+/, ""),
    reception: `Сбор гостей в ${schedule.reception.time}`,
    finale: `Завершение вечера в ${schedule.finale.time}`,
    colors: palette.map(item => item.label).join(", "),
  };
};

const ink = "#46281e";
const teal = "#135455";
const rust = "#943e2d";
const gold = "#b17b42";

export const renderInvitation = async (wedding: Wedding) => {
  const copy = invitationText(wedding);
  const [paper, ribbons] = await Promise.all([
    loadImage(paperUrl),
    loadImage(ribbonsUrl),
    document.fonts.load("700 38px Actinia", copy.couple),
    document.fonts.load('400 16px "Lora Variable"', copy.finale),
    document.fonts.load('500 12px "Lora Variable"', copy.weekday),
  ]);

  // Координаты макета 360 × 640, экспорт с тройным разрешением.
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Не удалось создать открытку");
  ctx.scale(3, 3);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(paper, 0, 0, 360, 640);
  ctx.textAlign = "center";

  const text = (
    value: string,
    y: number,
    size: number,
    color: string,
    weight = 700,
    x = 180,
    width = 312,
  ) => {
    const face = weight === 700 ? "Actinia" : '"Lora Variable"';
    ctx.font = `${weight} ${size}px ${face}, Georgia, serif`;
    ctx.fillStyle = color;
    ctx.fillText(value, x, y + size * 0.32, width);
  };

  const divider = (y: number, gap: number, edge: number) => {
    ctx.fillStyle = gold;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(180 + side * gap, y);
      ctx.fillRect(0, -0.3, side * (edge - gap), 0.6);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-1.2, -1.2, 2.4, 2.4);
      ctx.restore();
    }
  };

  text("Приглашение на свадьбу", 85, 19.5, ink);
  text(copy.couple, 123, 38, teal);
  ctx.letterSpacing = "2.2px";
  text(copy.weekday, 171, 12, rust, 500);
  divider(171, ctx.measureText(copy.weekday).width / 2 + 14, 116);
  ctx.letterSpacing = "0px";
  text(copy.date, 205, 29, rust);
  text(copy.venue, 249, 21.6, ink);
  text(copy.address, 273, 14.8, ink, 400);
  text(copy.reception, 318, 21, teal);
  text(copy.finale, 348, 15.4, ink, 400);
  text("Дресс-код", 387, 19.7, teal);
  divider(387, 57, 137);

  const step = 312 / wedding.palette.length;
  wedding.palette.forEach(({ image, label }, index) => {
    const [sx, sy, width, height] = sprites[image].rect;
    const x = 24 + step * (index + 0.5);
    const w = (51 * width) / height;
    ctx.drawImage(ribbons, sx, sy, width, height, x - w / 2, 409.5, w, 51);
    text(label, 470.5, 14, ink, 700, x, step - 4);
  });

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error("Не удалось создать PNG"));
    }, "image/png");
  });
};
