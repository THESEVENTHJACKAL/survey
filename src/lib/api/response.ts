import { NextResponse } from "next/server";

/** Consistent API envelope shared by every /api/v1 route handler. */
export function apiOk<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status });
}

export function apiError(
  code: string,
  message: string,
  status: number,
  fields?: Record<string, string>,
) {
  return NextResponse.json(
    { error: { code, message, fields: fields ?? {} } },
    { status },
  );
}
