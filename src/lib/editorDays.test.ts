import { describe, expect, it } from "vitest";
import { buildDayContent, hasContent, initialEditorDay, previewFromContent } from "./editorDays";
import { affectionateMessage } from "./messages";
import type { EditorDay } from "./types";

function day(dayNumber: number, overrides: Partial<EditorDay> = {}): EditorDay {
  return {
    day: dayNumber,
    editable: true,
    text: null,
    gift: null,
    link: null,
    media: [],
    ...overrides,
  };
}

describe("hasContent", () => {
  it("non conta testi vuoti o buoni vuoti", () => {
    expect(hasContent(day(1, { text: "   " }))).toBe(false);
    expect(hasContent(day(1, { gift: {} }))).toBe(false);
  });

  it("conta una lettera e i contenuti compilati", () => {
    expect(hasContent(day(1, { text: "a" }))).toBe(true);
    expect(hasContent(day(2, { gift: { title: "Buono" } }))).toBe(true);
  });
});

describe("buildDayContent", () => {
  it("usa lo stesso messaggio della destinataria per le porte vuote", () => {
    expect(buildDayContent(day(3), "Giulia").message).toBe(affectionateMessage(3, "Giulia"));
    expect(buildDayContent(day(3, { text: "a" }), "Giulia").message).toBeNull();
  });
});

describe("previewFromContent", () => {
  const photo = { id: "1", day: 1, kind: "photo" as const, contentType: "image/jpeg", sizeBytes: 1, url: "u", createdAt: "" };

  it("mette la foto davanti a tutto", () => {
    expect(
      previewFromContent({ photos: [photo], audio: photo, video: photo, gift: { title: "x" } }),
    ).toEqual({ kind: "photo", photoUrl: "u" });
  });

  it("segue l'ordine video, audio, buono, lettera", () => {
    expect(previewFromContent({ photos: [], audio: photo, video: photo, gift: { title: "x" } }).kind).toBe("video");
    expect(previewFromContent({ photos: [], audio: photo, video: null, gift: { title: "x" } }).kind).toBe("audio");
    expect(previewFromContent({ photos: [], audio: null, video: null, gift: { title: "x" } }).kind).toBe("gift");
    expect(previewFromContent({ photos: [], audio: null, video: null, gift: {} }).kind).toBe("letter");
  });
});

describe("initialEditorDay", () => {
  it("apre l'ultimo giorno compilato se è ancora modificabile", () => {
    const days = [day(1), day(2, { text: "ok" }), day(3, { text: "x" })];
    expect(initialEditorDay(days)).toBe(3);
  });

  it("se l'ultimo è bloccato apre il primo modificabile", () => {
    const days = [
      day(1, { editable: false, text: "vecchio" }),
      day(2),
      day(3),
    ];
    expect(initialEditorDay(days)).toBe(2);
  });
});
