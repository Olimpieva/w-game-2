import type { Wedding } from "config/wedding";

const escapeText = (value: string) =>
  value
    .replaceAll("\\", "\\\\")
    .replace(/\r\n|\n|\r/g, "\\n")
    .replace(/[,;]/g, "\\$&");

// Ограничение iCalendar задаётся в байтах UTF-8. Делим строки между буквами.
const fold = (line: string) => {
  const encoder = new TextEncoder();
  let bytes = 0;
  let result = "";
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > 75) {
      result += "\r\n ";
      bytes = 1;
    }
    result += char;
    bytes += size;
  }
  return result;
};

export const makeEvent = ({ date, couple, venue }: Wedding, now: Date) => {
  const day = date.replaceAll("-", "");
  const timestamp = now.toISOString().replace(/[-:]/g, "").split(".")[0];

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Lantern Wedding//RU",
    "BEGIN:VEVENT",
    `UID:wedding-${day}@lantern.local`,
    `DTSTAMP:${timestamp}Z`,
    `DTSTART;VALUE=DATE:${day}`,
    `SUMMARY:Свадьба — ${escapeText(couple)}`,
    `LOCATION:${escapeText(venue.name)}`,
    `DESCRIPTION:${escapeText(venue.address)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
};

export const download = (url: string, filename: string) => {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
};

export const saveDate = (wedding: Wedding) => {
  const event = new Blob([makeEvent(wedding, new Date())], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(event);
  download(url, `wedding-${wedding.date.replaceAll("-", "")}.ics`);
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
};
