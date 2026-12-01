import { NextResponse } from "next/server";
import { apiError } from "@/lib/server/api";
import { buildDayContent } from "@/lib/editorDays";
import { fetchDayRows, fetchUploadedMedia, signMedia, viewerCalendar } from "@/lib/server/queries";
import { admin } from "@/lib/server/supabaseAdmin";
import { canViewerOpen, romeToday } from "@/lib/time";
import { parseTokenParam } from "@/lib/tokens";
import { parseDay } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface Context {
  params: Promise<{ token: string; day: string }>;
}

/** Aprire è idempotente: le porte già aperte restano aperte e i giorni passati si riaprono. */
export async function POST(_request: Request, { params }: Context) {
  const { token: rawToken, day: rawDay } = await params;
  const token = parseTokenParam(rawToken);
  const day = parseDay(rawDay);
  if (!token || !day) return apiError("Link o giorno non valido", 400);

  try {
    const calendar = await viewerCalendar(token);
    if (!calendar) return apiError("Calendario non trovato", 404);
    if (!canViewerOpen(calendar.year, day, romeToday()))
      return apiError("Questa porta si aprirà più avanti", 403);

    const { error: openError } = await admin()
      .from("openings")
      .upsert({ calendar_id: calendar.id, day }, { onConflict: "calendar_id,day", ignoreDuplicates: true });
    if (openError) throw openError;

    const [contents, uploaded] = await Promise.all([
      fetchDayRows(calendar.id),
      fetchUploadedMedia(calendar.id, day),
    ]);
    const signed = await signMedia(uploaded);
    const row = contents.find((item) => item.day === day);
    const content = buildDayContent(
      {
        day,
        text: row?.content_text ?? null,
        gift: row?.gift ?? null,
        link: row?.link ?? null,
        media: signed.filter((item) => item.day === day),
      },
      calendar.recipientName,
    );

    return NextResponse.json({ day, content });
  } catch (error) {
    return apiError(
      "Impossibile aprire la porta",
      500,
      error instanceof Error ? error.message : undefined,
    );
  }
}
