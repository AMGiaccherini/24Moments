import { NextResponse } from "next/server";
import { apiError, rateLimitError, readJson } from "@/lib/server/api";
import { admin } from "@/lib/server/supabaseAdmin";
import { generateToken, hashToken } from "@/lib/tokens";
import { encryptToken, decryptToken } from "@/lib/tokenCrypto";
import type { Cover } from "@/lib/types";
import { validateEmail } from "@/lib/validation";
import { rateLimit } from "@/lib/server/rateLimit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const limited = rateLimit(request, "recover", 5, 60 * 60 * 1000);
  if (!limited.ok) return rateLimitError(limited.retryAfter);
  const body = await readJson(request);
  if (!body) return apiError("Richiesta non valida");

  const email = validateEmail(body.email);
  if (!email.ok) return apiError(email.error, 422);

  try {
    const { data, error } = await admin()
      .from("calendars")
      .select("id,recipient_name,cover,year,editor_email,editor_token_enc")
      .ilike("editor_email", email.value);
    if (error) throw error;
    const matches = (data ?? []).filter(
      (calendar) => String(calendar.editor_email ?? "").toLowerCase() === email.value,
    );
    if (!matches.length) return apiError("Nessun calendario trovato per questa email", 404);

    const calendars = await Promise.all(
      matches.map(async (calendar) => {
        let editorToken: string;
        if (calendar.editor_token_enc) {
          editorToken = decryptToken(calendar.editor_token_enc as string);
        } else {
          // Migrazione compatibile: i calendari vecchi ricevono un token stabile al primo recupero.
          editorToken = generateToken();
          const { error: updateError } = await admin()
            .from("calendars")
            .update({
              editor_token_hash: hashToken(editorToken),
              editor_token_enc: encryptToken(editorToken),
            })
            .eq("id", calendar.id);
          if (updateError) throw updateError;
        }
        return {
          recipientName: calendar.recipient_name as string,
          cover: calendar.cover as Cover,
          year: calendar.year as number,
          editorUrl: `/e/${editorToken}`,
        };
      }),
    );

    return NextResponse.json({ calendars });
  } catch (cause) {
    return apiError(
      "Impossibile recuperare il calendario",
      500,
      cause instanceof Error ? cause.message : undefined,
    );
  }
}
