import { NextResponse } from "next/server";
import { apiError } from "@/lib/server/api";
import { buildDayPreview } from "@/lib/editorDays";
import {
  fetchDayRows,
  fetchUploadedMedia,
  signMedia,
  viewerCalendar,
} from "@/lib/server/queries";
import { admin } from "@/lib/server/supabaseAdmin";
import { canViewerOpen, romeToday } from "@/lib/time";
import { parseTokenParam } from "@/lib/tokens";
import type { DayPreview } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Context {
  params: Promise<{ token: string }>;
}

export async function GET(request: Request, { params }: Context) {
  const token = parseTokenParam((await params).token);
  if (!token) return apiError("Link non valido", 401);

  try {
    const calendar = await viewerCalendar(token);
    if (!calendar) return apiError("Calendario non trovato", 404);

    const { data, error } = await admin()
      .from("openings")
      .select("day,opened_at")
      .eq("calendar_id", calendar.id);
    if (error) throw error;

    const opened = new Map((data ?? []).map((row) => [row.day as number, row.opened_at as string]));
    const today = romeToday();
    const calendarMeta = {
      recipientName: calendar.recipientName,
      creatorName: calendar.creatorName,
      cover: calendar.cover,
      year: calendar.year,
    };

    // The summary is intentionally media-free: it lets the recipient see the
    // cover while the heavier content and signed media URLs load in parallel.
    if (new URL(request.url).searchParams.get("summary") === "1") {
      return NextResponse.json({
        calendar: calendarMeta,
        days: Array.from({ length: 24 }, (_, index) => {
          const day = index + 1;
          return {
            day,
            opened: opened.has(day),
            openedAt: opened.get(day) ?? null,
            canOpen: canViewerOpen(calendar.year, day, today),
          };
        }),
      }, { headers: { "Cache-Control": "no-store" } });
    }

    const [contents, uploaded] = await Promise.all([
      fetchDayRows(calendar.id),
      fetchUploadedMedia(calendar.id),
    ]);
    // Le anteprime esistono solo per le porte già aperte: non firmare media non ancora visibili.
    const signed = await signMedia(uploaded.filter((item) => opened.has(item.day)));
    const previews = new Map<number, DayPreview>();
    for (const day of opened.keys()) {
      const row = contents.find((item) => item.day === day);
      previews.set(
        day,
        buildDayPreview({
          day,
          text: row?.content_text ?? null,
          gift: row?.gift ?? null,
          link: row?.link ?? null,
          media: signed.filter((item) => item.day === day),
        }),
      );
    }

    return NextResponse.json({
      calendar: calendarMeta,
      days: Array.from({ length: 24 }, (_, index) => {
        const day = index + 1;
        return {
          day,
          opened: opened.has(day),
          openedAt: opened.get(day) ?? null,
          canOpen: canViewerOpen(calendar.year, day, today),
          preview: previews.get(day),
        };
      }),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return apiError(
      "Impossibile leggere il calendario",
      500,
      error instanceof Error ? error.message : undefined,
    );
  }
}
