import { describe, expect, it } from "vitest";
import {
  fileExtension,
  parseDay,
  validateEmail,
  validateGift,
  validateLink,
  validateMediaRequest,
  validateText,
} from "./validation";

describe("giorni", () => {
  it("accepts only 1..24", () => {
    expect(parseDay("1")).toBe(1);
    expect(parseDay("24")).toBe(24);
    expect(parseDay("0")).toBeNull();
    expect(parseDay("25")).toBeNull();
    expect(parseDay("1.5")).toBeNull();
  });
});

describe("email", () => {
  it("accetta indirizzi semplici e rifiuta quelli senza dominio", () => {
    expect(validateEmail("  Mario@Example.it ")).toEqual({ ok: true, value: "mario@example.it" });
    for (const bad of ["", "mario", "mario@", "mario@example", "mario examples@example.it"])
      expect(validateEmail(bad).ok).toBe(false);
  });
});

describe("contenuti", () => {
  it("keeps a valid text even when another field is invalid", () => {
    expect(validateText("  un messaggio  ")).toEqual({ ok: true, value: "un messaggio" });
    expect(validateText("x".repeat(2001)).ok).toBe(false);
    expect(validateLink("javascript:alert(1)").ok).toBe(false);
  });

  it("accepts an incomplete gift so it can be completed later", () => {
    expect(validateGift({ title: "Buono", code: "" })).toEqual({
      ok: true,
      value: { title: "Buono", code: undefined, note: undefined },
    });
    const empty = validateGift({ title: "", code: "", note: "" });
    expect(empty.ok && empty.value === null).toBe(true);
  });

  it("accepts only http(s) links with an optional label", () => {
    expect(validateLink({ url: "https://example.it", label: "Sorpresa" })).toEqual({
      ok: true,
      value: { url: "https://example.it", label: "Sorpresa" },
    });
    const empty = validateLink({ url: "" });
    expect(empty.ok && empty.value === null).toBe(true);
  });
});

describe("file", () => {
  it("validates kind, mime and size", () => {
    expect(validateMediaRequest("photo", "image/jpeg; charset=binary", 1024)).toEqual({
      ok: true,
      value: { kind: "photo", contentType: "image/jpeg", size: 1024 },
    });
    expect(validateMediaRequest("photo", "application/pdf", 1024).ok).toBe(false);
    expect(validateMediaRequest("video", "video/mp4", 51 * 1024 * 1024).ok).toBe(false);
    expect(fileExtension("audio/webm;codecs=opus")).toBe("webm");
  });
});
