import { COVERS, MEDIA_KINDS } from "./types";
import type { Cover, Gift, LinkData, MediaKind } from "./types";

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export const MEDIA_LIMITS: Record<MediaKind, number> = {
  photo: 3,
  audio: 1,
  video: 1,
};

export const MAX_MEDIA_BYTES: Record<MediaKind, number> = {
  photo: 10 * 1024 * 1024,
  audio: 20 * 1024 * 1024,
  video: 50 * 1024 * 1024,
};

const ALLOWED_MIME: Record<MediaKind, string[]> = {
  photo: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  audio: ["audio/webm", "audio/mp4", "audio/mpeg", "audio/wav", "audio/ogg"],
  video: ["video/mp4", "video/webm", "video/quicktime"],
};

export const MIME_EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "audio/webm": "webm",
  "audio/mp4": "m4a",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/ogg": "ogg",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

export function normalizeMime(value: string): string {
  return value.split(";")[0].trim().toLowerCase();
}

export function fileExtension(contentType: string): string {
  return MIME_EXTENSION[normalizeMime(contentType)] ?? "bin";
}

export function parseDay(raw: string): number | null {
  if (!/^\d{1,2}$/.test(raw)) return null;
  const day = Number(raw);
  return day >= 1 && day <= 24 ? day : null;
}

export function validateName(value: unknown): Result<string> {
  if (typeof value !== "string") return { ok: false, error: "Nome non valido" };
  const name = value.trim();
  if (name.length < 1 || name.length > 60)
    return { ok: false, error: "Il nome deve avere tra 1 e 60 caratteri" };
  return { ok: true, value: name };
}

export function validateEmail(value: unknown): Result<string> {
  if (typeof value !== "string") return { ok: false, error: "Email non valida" };
  const email = value.trim();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { ok: false, error: "Inserisci un indirizzo email valido" };
  return { ok: true, value: email.toLowerCase() };
}

export function validateCover(value: unknown): Result<Cover> {
  if (typeof value !== "string" || !COVERS.includes(value as Cover))
    return { ok: false, error: "Copertina non valida" };
  return { ok: true, value: value as Cover };
}

export function validateText(value: unknown): Result<string | null> {
  if (value === null || value === "") return { ok: true, value: null };
  if (typeof value !== "string")
    return { ok: false, error: "Il testo deve essere una stringa" };
  const text = value.trim();
  if (text.length > 2000)
    return { ok: false, error: "Il testo non può superare 2000 caratteri" };
  return { ok: true, value: text || null };
}

function optionalString(
  record: Record<string, unknown>,
  key: string,
  max: number,
): Result<string | undefined> {
  const raw = record[key];
  if (raw === undefined || raw === null || raw === "") return { ok: true, value: undefined };
  if (typeof raw !== "string")
    return { ok: false, error: `${key} deve essere una stringa` };
  const value = raw.trim();
  if (value.length > max)
    return { ok: false, error: `${key} non può superare ${max} caratteri` };
  return { ok: true, value: value || undefined };
}

export function validateGift(value: unknown): Result<Gift | null> {
  if (value === null || value === "") return { ok: true, value: null };
  if (typeof value !== "object" || Array.isArray(value))
    return { ok: false, error: "Buono regalo non valido" };
  const record = value as Record<string, unknown>;
  const title = optionalString(record, "title", 80);
  if (!title.ok) return title;
  const code = optionalString(record, "code", 120);
  if (!code.ok) return code;
  const note = optionalString(record, "note", 400);
  if (!note.ok) return note;
  if (!title.value && !code.value && !note.value) return { ok: true, value: null };
  return {
    ok: true,
    value: { title: title.value, code: code.value, note: note.value },
  };
}

export function validateLink(value: unknown): Result<LinkData | null> {
  if (value === null || value === "") return { ok: true, value: null };
  if (typeof value !== "object" || Array.isArray(value))
    return { ok: false, error: "Link non valido" };
  const record = value as Record<string, unknown>;
  const label = optionalString(record, "label", 80);
  if (!label.ok) return label;
  const rawUrl = record.url;
  if (rawUrl === undefined || rawUrl === null || rawUrl === "") return { ok: true, value: null };
  if (typeof rawUrl !== "string")
    return { ok: false, error: "L'URL deve essere una stringa" };
  const url = rawUrl.trim();
  if (url.length > 500) return { ok: false, error: "URL troppo lungo" };
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:")
      return { ok: false, error: "Sono ammessi solo URL http o https" };
  } catch {
    return { ok: false, error: "URL non valido" };
  }
  return { ok: true, value: { url, label: label.value } };
}

export function validateMediaRequest(
  kind: unknown,
  contentType: unknown,
  size: unknown,
): Result<{ kind: MediaKind; contentType: string; size: number }> {
  if (typeof kind !== "string" || !MEDIA_KINDS.includes(kind as MediaKind))
    return { ok: false, error: "Tipo di file non valido" };
  if (typeof contentType !== "string")
    return { ok: false, error: "Content type non valido" };
  const mime = normalizeMime(contentType);
  if (!ALLOWED_MIME[kind as MediaKind].includes(mime))
    return { ok: false, error: `Formato non consentito per ${kind}` };
  if (typeof size !== "number" || !Number.isInteger(size) || size <= 0)
    return { ok: false, error: "Dimensione del file non valida" };
  if (size > MAX_MEDIA_BYTES[kind as MediaKind])
    return { ok: false, error: "File troppo grande" };
  return { ok: true, value: { kind: kind as MediaKind, contentType: mime, size } };
}
