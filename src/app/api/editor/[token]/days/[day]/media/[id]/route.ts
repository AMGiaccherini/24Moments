import { NextResponse } from "next/server";
import { apiError } from "@/lib/server/api";
import { editorCalendar } from "@/lib/server/queries";
import { admin, BUCKET } from "@/lib/server/supabaseAdmin";
import { canEditorEdit, romeToday } from "@/lib/time";
import { parseTokenParam } from "@/lib/tokens";
import { parseDay } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface Context {
  params: Promise<{ token: string; day: string; id: string }>;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function locate(context: Context) {
  const { token: rawToken, day: rawDay, id } = await context.params;
  const token = parseTokenParam(rawToken);
  const day = parseDay(rawDay);
  if (!token || !day || !UUID_PATTERN.test(id))
    return { error: apiError("Parametri non validi", 400) };

  const calendar = await editorCalendar(token);
  if (!calendar) return { error: apiError("Calendario non trovato", 404) };
  if (!canEditorEdit(calendar.year, day, romeToday()))
    return { error: apiError("Questo giorno non è più modificabile", 403) };

  const { data: media, error } = await admin()
    .from("media")
    .select("id,storage_path,uploaded")
    .eq("id", id)
    .eq("calendar_id", calendar.id)
    .eq("day", day)
    .maybeSingle();
  if (error) throw error;
  if (!media) return { error: apiError("File non trovato", 404) };
  return { media: media as { id: string; storage_path: string; uploaded: boolean } };
}

/** Conferma che il caricamento firmato è arrivato a Storage. */
export async function POST(_request: Request, context: Context) {
  try {
    const found = await locate(context);
    if ("error" in found) return found.error;
    const supabase = admin();
    const { error: infoError } = await supabase.storage
      .from(BUCKET)
      .info(found.media.storage_path);
    if (infoError) return apiError("Caricamento non ancora completato", 409);

    const { error } = await supabase
      .from("media")
      .update({ uploaded: true })
      .eq("id", found.media.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(
      "Impossibile confermare il file",
      500,
      error instanceof Error ? error.message : undefined,
    );
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const found = await locate(context);
    if ("error" in found) return found.error;
    const supabase = admin();
    const { error } = await supabase.from("media").delete().eq("id", found.media.id);
    if (error) throw error;
    await supabase.storage.from(BUCKET).remove([found.media.storage_path]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(
      "Impossibile eliminare il file",
      500,
      error instanceof Error ? error.message : undefined,
    );
  }
}
