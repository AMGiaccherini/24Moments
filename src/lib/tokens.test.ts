import { beforeEach, describe, expect, it } from "vitest";
import { decryptToken, encryptToken } from "./tokenCrypto";
import { generateToken, hashToken, parseTokenParam } from "./tokens";

describe("token", () => {
  it("generates independent high-entropy tokens", () => {
    const a = generateToken();
    const b = generateToken();
    expect(a).not.toBe(b);
    expect(parseTokenParam(a)).toBe(a);
    expect(hashToken(a)).toHaveLength(64);
    expect(hashToken(a)).not.toBe(hashToken(b));
  });

  it("rejects malformed tokens", () => {
    expect(parseTokenParam("short")).toBeNull();
    expect(parseTokenParam(["a", "b"])).toBeNull();
    expect(parseTokenParam("bad/token")).toBeNull();
  });
});

describe("cifratura del link destinataria", () => {
  beforeEach(() => {
    process.env.TOKEN_ENCRYPTION_KEY = "a".repeat(64);
  });

  it("round-trips and fails on tampering", () => {
    const token = generateToken();
    const encrypted = encryptToken(token);
    expect(encrypted).not.toContain(token);
    expect(decryptToken(encrypted)).toBe(token);
    const parts = encrypted.split(".");
    parts[2] = `${parts[2] === "A" ? "B" : "A"}${parts[2].slice(1)}`;
    expect(() => decryptToken(parts.join("."))).toThrow();
  });
});
