import { createHash, randomBytes } from "node:crypto";

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{32,64}$/;

export function generateToken(): string {
  return randomBytes(24).toString("base64url"); // 192 bit di entropia
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function parseTokenParam(raw: string | string[] | undefined): string | null {
  if (typeof raw !== "string" || !TOKEN_PATTERN.test(raw)) return null;
  return raw;
}
