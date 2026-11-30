import type { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { apiError } from "@/lib/api/response";

type Parsed<T> = { ok: true; data: T } | { ok: false; response: NextResponse };

export async function parseJson<T>(request: Request, schema: ZodType<T>): Promise<Parsed<T>> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return { ok: false, response: apiError("INVALID_JSON", "Request body must be valid JSON.", 400) };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fields[String(issue.path[0] ?? "form")] = issue.message;
    }
    return {
      ok: false,
      response: apiError("VALIDATION_ERROR", "Please correct the highlighted fields.", 422, fields),
    };
  }

  return { ok: true, data: parsed.data };
}

export function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "local"
  );
}

export function idempotencyKey(request: Request): string | null {
  const value = request.headers.get("idempotency-key");
  return value && /^[0-9a-f-]{36}$/i.test(value) ? value : null;
}
