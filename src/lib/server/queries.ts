import "server-only";
import { admin, BUCKET } from "./supabaseAdmin";
import { hashToken } from "../tokens";
import { decryptToken } from "../tokenCrypto";
import type { Cover, Gift, LinkData, MediaItem, MediaKind } from "../types";

export interface EditorCalendar {
  id: string;
  recipientName: string;
  creatorName: string;
  cover: Cover;
  year: number;
  viewerToken: string;
}

export interface ViewerCalendar {
  id: string;
  recipientName: string;
  creatorName: string;
  cover: Cover;
  year: number;
}

export interface RawMedia {
  id: string;
  day: number;
  kind: MediaKind;
  storage_path: string;
  content_type: string;
  size_bytes: number;
  created_at: string;
}

export interface DayRow {
  day: number;
  content_text: string | null;
  gift: Gift | null;
  link: LinkData | null;
}

function check(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

export async function editorCalendar(token: string): Promise<EditorCalendar | null> {
  const { data, error } = await admin()
    .from("calendars")
    .select("id,recipient_name,creator_name,cover,year,viewer_token_enc")
    .eq("editor_token_hash", hashToken(token))
    .maybeSingle();
  check(error);
  if (!data) return null;
  return {
    id: data.id as string,
    recipientName: data.recipient_name as string,
    creatorName: data.creator_name as string,
    cover: data.cover as Cover,
    year: data.year as number,
    viewerToken: decryptToken(data.viewer_token_enc as string),
  };
}

export async function viewerCalendar(token: string): Promise<ViewerCalendar | null> {
  const { data, error } = await admin()
    .from("calendars")
    .select("id,recipient_name,creator_name,cover,year")
    .eq("viewer_token_hash", hashToken(token))
    .maybeSingle();
  check(error);
  if (!data) return null;
  return {
    id: data.id as string,
    recipientName: data.recipient_name as string,
    creatorName: data.creator_name as string,
    cover: data.cover as Cover,
    year: data.year as number,
  };
}

export async function fetchDayRows(calendarId: string): Promise<DayRow[]> {
  const { data, error } = await admin()
    .from("day_contents")
    .select("day,content_text,gift,link")
    .eq("calendar_id", calendarId);
  check(error);
  return (data ?? []) as DayRow[];
}

export async function fetchUploadedMedia(calendarId: string, day?: number): Promise<RawMedia[]> {
  let query = admin()
    .from("media")
    .select("id,day,kind,storage_path,content_type,size_bytes,created_at")
    .eq("calendar_id", calendarId)
    .eq("uploaded", true);
  if (day !== undefined) query = query.eq("day", day);
  const { data, error } = await query;
  check(error);
  return (data ?? []) as RawMedia[];
}

/** Converts private storage paths into short-lived URLs for the current response. */
export async function signMedia(rows: RawMedia[]): Promise<MediaItem[]> {
  const supabase = admin();
  return Promise.all(
    rows.map(async (row) => {
      const { data, error } = await supabase.storage
        .from(BUCKET)
        .createSignedUrl(row.storage_path, 3600);
      check(error);
      return {
        id: row.id,
        day: row.day,
        kind: row.kind,
        contentType: row.content_type,
        sizeBytes: row.size_bytes,
        createdAt: row.created_at,
        url: data!.signedUrl,
      };
    }),
  );
}
