import { describe, expect, it } from "vitest";
import { rateLimit } from "./rateLimit";

describe("rateLimit", () => {
  it("blocks requests after the configured limit", () => {
    const name = `test-${Date.now()}-${Math.random()}`;
    const request = new Request("https://example.test", {
      headers: { "x-forwarded-for": "198.51.100.10" },
    });

    expect(rateLimit(request, name, 2, 60_000).ok).toBe(true);
    expect(rateLimit(request, name, 2, 60_000).ok).toBe(true);
    expect(rateLimit(request, name, 2, 60_000)).toMatchObject({ ok: false });
  });
});
