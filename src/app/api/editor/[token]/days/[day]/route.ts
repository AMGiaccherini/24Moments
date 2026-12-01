import { NextResponse } from "next/server";
import { apiError, readJson } from "@/lib/server/api";
import { editorCalendar } from "@/lib/server/queries";
import { admin } from "@/lib/server/supabaseAdmin";
import { canEditorEdit, romeToday } from "@/lib/time";
import { parseTokenParam } from "@/lib/tokens";
import { parseDay, validateGift, validateLink, validateText } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface Context {
  params: Promise<{ token: string; day: string }>;
}

export async function PATCH(request: Request, { params }: Context) {
  const { token: rawToken, day: rawDay } = await params;
  const token = parseTokenParam(rawToken);
  const day = parseDay(rawDay);
  if (!token || !day) return apiError("Link o giorno non valido", 400);

  const body = await readJson(request);
  if (!body) return apiError("Richiesta non valida");

  try {
    const calendar = await editorCalendar(token);
    if (!calendar) return apiError("Calendario non trovato", 404);
    if (!canEditorEdit(calendar.year, day, romeToday()))
      return apiError("Questo giorno non è più modificabile", 403);

    const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
    const errors: Record<string, string> = {};
    const saved: string[] = [];

    if ("text" in body) {
      const result = validateText(body.text);
      if (result.ok) {
        update.content_text = result.value;
        saved.push("text");
      } else errors.text = result.error;
    }
    if ("gift" in body) {
      const result = validateGift(body.gift);
      if (result.ok) {
        update.gift = result.value;
        saved.push("gift");
      } else errors.gift = result.error;
    }
    if ("link" in body) {
      const result = validateLink(body.link);
      if (result.ok) {
        update.link = result.value;
        saved.push("link");
      } else errors.link = result.error;
    }

    if (saved.length === 0)
      return apiError("Nessun contenuto valido da salvare", 422, { errors });

    const { error } = await admin()
      .from("day_contents")
      .upsert({ calendar_id: calendar.id, day, ...update }, { onConflict: "calendar_id,day" });
    if (error) throw error;

    return NextResponse.json({ saved, errors });
  } catch (error) {
    return apiError(
      "Impossibile salvare il giorno",
      500,
      error instanceof Error ? error.message : undefined,
    );
  }
}
