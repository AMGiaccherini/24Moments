import { describe, expect, it } from "vitest";
import {
  adventYear,
  canEditorEdit,
  canViewerOpen,
  daysUntilAdventDay,
  romeToday,
} from "./time";

describe("fuso Europe/Rome", () => {
  it("converts an UTC evening to the next Roman day in winter and summer", () => {
    expect(romeToday(new Date("2026-12-20T23:30:00Z"))).toEqual({
      year: 2026,
      month: 12,
      day: 21,
    });
    expect(romeToday(new Date("2026-06-15T22:30:00Z"))).toEqual({
      year: 2026,
      month: 6,
      day: 16,
    });
  });

  it("prepares next year's advent after December 25th", () => {
    expect(adventYear(new Date("2026-12-25T12:00:00Z"))).toBe(2026);
    expect(adventYear(new Date("2026-12-26T12:00:00Z"))).toBe(2027);
  });
});

describe("regole temporali", () => {
  const dec23 = { year: 2026, month: 12, day: 23 };

  it("counts whole calendar days", () => {
    expect(daysUntilAdventDay(2026, 23, dec23)).toBe(0);
    expect(daysUntilAdventDay(2026, 24, dec23)).toBe(1);
    expect(daysUntilAdventDay(2026, 22, dec23)).toBe(-1);
  });

  it("lets the recipient open today and past days, never future days", () => {
    expect(canViewerOpen(2026, 23, dec23)).toBe(true);
    expect(canViewerOpen(2026, 22, dec23)).toBe(true);
    expect(canViewerOpen(2026, 24, dec23)).toBe(false);
  });

  it("locks editing from one day before the opening onwards", () => {
    expect(canEditorEdit(2026, 24, dec23)).toBe(false);
    expect(canEditorEdit(2026, 23, dec23)).toBe(false);
    expect(canEditorEdit(2026, 22, dec23)).toBe(false);
    expect(canEditorEdit(2026, 24, { year: 2026, month: 12, day: 22 })).toBe(true);
  });
});
