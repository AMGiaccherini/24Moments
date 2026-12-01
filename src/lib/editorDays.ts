import { affectionateMessage } from "./messages";
import type { DayContent, DayPreview, EditorDay } from "./types";

export type DayWithContent = Pick<EditorDay, "day" | "text" | "gift" | "link" | "media">;

export function hasContent(day: DayWithContent): boolean {
  const gift = day.gift;
  return (
    Boolean(day.text?.trim()) ||
    Boolean(gift && Object.values(gift).some((value) => value?.trim())) ||
    Boolean(day.link?.url?.trim()) ||
    day.media.length > 0
  );
}

export function buildDayContent(day: DayWithContent, recipientName: string): DayContent {
  return {
    photos: day.media.filter((item) => item.kind === "photo"),
    text: day.text,
    audio: day.media.find((item) => item.kind === "audio") ?? null,
    video: day.media.find((item) => item.kind === "video") ?? null,
    gift: day.gift,
    link: day.link,
    message: hasContent(day) ? null : affectionateMessage(day.day, recipientName),
  };
}

export function previewFromContent(
  content: Pick<DayContent, "photos" | "audio" | "video" | "gift">,
): DayPreview {
  if (content.photos.length > 0) return { kind: "photo", photoUrl: content.photos[0].url };
  if (content.video) return { kind: "video" };
  if (content.audio) return { kind: "audio" };
  if (content.gift && Object.values(content.gift).some((value) => Boolean(value?.trim()))) {
    return { kind: "gift" };
  }
  return { kind: "letter" };
}

export function buildDayPreview(day: DayWithContent): DayPreview {
  return previewFromContent({
    photos: day.media.filter((item) => item.kind === "photo"),
    audio: day.media.find((item) => item.kind === "audio") ?? null,
    video: day.media.find((item) => item.kind === "video") ?? null,
    gift: day.gift,
  });
}

export function initialEditorDay(days: EditorDay[]): number | null {
  const lastFilled = [...days].reverse().find(hasContent);
  if (lastFilled?.editable) return lastFilled.day;
  return days.find((day) => day.editable)?.day ?? null;
}
