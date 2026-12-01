import { NextResponse } from "next/server";
import { apiError, rateLimitError, readJson } from "@/lib/server/api";
import { admin } from "@/lib/server/supabaseAdmin";
import { encryptToken } from "@/lib/tokenCrypto";
import { generateToken, hashToken } from "@/lib/tokens";
import { adventYear } from "@/lib/time";
import { validateCover, validateEmail, validateName } from "@/lib/validation";
import { rateLimit } from "@/lib/server/rateLimit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const limited = rateLimit(request, "create", 5, 60 * 60 * 1000);
  if (!limited.ok) return rateLimitError(limited.retryAfter);
  const body = await readJson(request);
  if (!body) return apiError("Richiesta non valida");

  const recipient = validateName(body.recipientName);
  const creator = validateName(body.creatorName);
  const email = validateEmail(body.editorEmail);
  const cover = validateCover(body.cover ?? "porta");

  if (!recipient.ok) return apiError(recipient.error, 422);
  if (!creator.ok) return apiError(creator.error, 422);
  if (!email.ok) return apiError(email.error, 422);
  if (!cover.ok) return apiError(cover.error, 422);

  const editorToken = generateToken();
  const viewerToken = generateToken();

  try {
    const { error } = await admin().from("calendars").insert({
      editor_token_hash: hashToken(editorToken),
      editor_token_enc: encryptToken(editorToken),
      viewer_token_hash: hashToken(viewerToken),
      viewer_token_enc: encryptToken(viewerToken),
      recipient_name: recipient.value,
      creator_name: creator.value,
      editor_email: email.value,
      cover: cover.value,
      year: adventYear(),
    });
    if (error) throw error;
  } catch (error) {
    return apiError(
      "Impossibile creare il calendario",
      500,
      error instanceof Error ? error.message : undefined,
    );
  }

  return NextResponse.json(
    {
      editorToken,
      viewerToken,
      editorUrl: `/e/${editorToken}`,
      viewerUrl: `/c/${viewerToken}`,
    },
    { status: 201 },
  );
}
