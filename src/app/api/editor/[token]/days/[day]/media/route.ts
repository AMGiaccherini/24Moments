import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { apiError, readJson } from "@/lib/server/api";
import { editorCalendar } from "@/lib/server/queries";
import { admin, BUCKET } from "@/lib/server/supabaseAdmin";
import { canEditorEdit, romeToday } from "@/lib/time";
import { parseTokenParam } from "@/lib/tokens";
import { fileExtension, parseDay, validateMediaRequest } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface Context {
  params: Promise<{ token: string; day: string }>;
}

export async function POST(request: Request, { params }: Context) {
  const { token: rawToken, day: rawDay } = await params;
  const token = parseTokenParam(rawToken);
  const day = parseDay(rawDay);
  if (!token || !day) return apiError("Link o giorno non valido", 400);

  const body = await readJson(request);
  if (!body) return apiError("Richiesta non valida");
  const media = validateMediaRequest(body.kind, body.contentType, body.size);
  if (!media.ok) return apiError(media.error, 422);

  try {
    const calendar = await editorCalendar(token);
    if (!calendar) return apiError("Calendario non trovato", 404);
    if (!canEditorEdit(calendar.year, day, romeToday()))
      return apiError("Questo giorno non è più modificabile", 403);

    const supabase = admin();
    const path = `${calendar.id}/${day}/${media.value.kind}/${randomUUID()}.${fileExtension(media.value.contentType)}`;
    const { data: id, error: reserveError } = await supabase.rpc("reserve_media", {
      p_calendar_id: calendar.id,
      p_day: day,
      p_kind: media.value.kind,
      p_storage_path: path,
      p_content_type: media.value.contentType,
      p_size_bytes: media.value.size,
    });
    if (reserveError) {
      if (reserveError.message.includes("LIMIT_REACHED"))
        return apiError("Limite di file raggiunto per questo giorno", 409);
      throw reserveError;
    }

    const { data, error: urlError } = await supabase.storage
      .from(BUCKET)
      .createSignedUploadUrl(path);
    if (urlError || !data) {
      await supabase.from("media").delete().eq("id", id as string);
      throw urlError ?? new Error("URL di caricamento non disponibile");
    }

    return NextResponse.json({
      id: id as string,
      path,
      token: data.token,
      bucket: BUCKET,
    });
  } catch (error) {
    return apiError(
      "Impossibile preparare il caricamento",
      500,
      error instanceof Error ? error.message : undefined,
    );
  }
}
