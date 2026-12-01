import "server-only";
import { NextResponse } from "next/server";

export function apiError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    { error: message, ...(details === undefined ? {} : { details }) },
    { status },
  );
}

export function rateLimitError(retryAfter: number) {
  return NextResponse.json(
    { error: "Troppe richieste. Riprova più tardi." },
    { status: 429, headers: { "Retry-After": String(retryAfter) } },
  );
}

export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    if (body && typeof body === "object" && !Array.isArray(body))
      return body as Record<string, unknown>;
    return null;
  } catch {
    return null;
  }
}
