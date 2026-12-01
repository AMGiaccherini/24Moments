import { NextResponse } from "next/server";
import { apiError, readJson } from "@/lib/server/api";
import { admin } from "@/lib/server/supabaseAdmin";
import { fetchDayRows, fetchUploadedMedia, editorCalendar, signMedia } from "@/lib/server/queries";
import { canEditorEdit, romeToday } from "@/lib/time";
import { parseTokenParam } from "@/lib/tokens";
import { validateCover } from "@/lib/validation";
import type { MediaItem } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Context {
  params: Promise<{ token: string }>;
}

export async function GET(_request: Request, { params }: Context) {
  const token = parseTokenParam((await params).token);
  if (!token) return apiError("Link non valido", 401);

  try {
    const calendar = await editorCalendar(token);
    if (!calendar) return apiError("Calendario non trovato", 404);

    const [contents, uploaded] = await Promise.all([
      fetchDayRows(calendar.id),
      fetchUploadedMedia(calendar.id),
    ]);
    const mediaItems = await signMedia(uploaded);
    const mediaByDay = new Map<number, MediaItem[]>();
    for (const item of mediaItems) {
      const list = mediaByDay.get(item.day) ?? [];
      list.push(item);
      mediaByDay.set(item.day, list);
    }
    const contentByDay = new Map(contents.map((row) => [row.day, row]));
    const today = romeToday();

    const days = Array.from({ length: 24 }, (_, index) => {
      const day = index + 1;
      const content = contentByDay.get(day);
      return {
        day,
        editable: canEditorEdit(calendar.year, day, today),
        text: content?.content_text ?? null,
        gift: content?.gift ?? null,
        link: content?.link ?? null,
        media: mediaByDay.get(day) ?? [],
      };
    });

    return NextResponse.json({
      calendar: {
        recipientName: calendar.recipientName,
        creatorName: calendar.creatorName,
        cover: calendar.cover,
        year: calendar.year,
        viewerUrl: `/c/${calendar.viewerToken}`,
      },
      days,
    });
  } catch (error) {
    return apiError(
      "Impossibile leggere il calendario",
      500,
      error instanceof Error ? error.message : undefined,
    );
  }
}

export async function PATCH(request: Request, { params }: Context) {
  const token = parseTokenParam((await params).token);
  if (!token) return apiError("Link non valido", 401);

  const body = await readJson(request);
  if (!body) return apiError("Richiesta non valida");

  const cover = validateCover(body.cover);
  if (!cover.ok) return apiError(cover.error, 422);

  try {
    const calendar = await editorCalendar(token);
    if (!calendar) return apiError("Calendario non trovato", 404);

    const { error } = await admin()
      .from("calendars")
      .update({ cover: cover.value })
      .eq("id", calendar.id);
    if (error) throw error;

    return NextResponse.json({ cover: cover.value });
  } catch (error) {
    return apiError(
      "Impossibile aggiornare la copertina",
      500,
      error instanceof Error ? error.message : undefined,
    );
  }
}
