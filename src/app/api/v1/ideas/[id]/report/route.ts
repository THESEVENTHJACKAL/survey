import { getActor, unauthorized } from "@/lib/api/auth";
import { apiError, apiOk } from "@/lib/api/response";
import { parseJson } from "@/lib/api/validate";
import { rateLimit } from "@/lib/api/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { reportSchema } from "@/lib/validation/api";

const uuidPattern = /^[0-9a-f-]{36}$/i;

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidPattern.test(id)) return apiError("INVALID_ID", "Invalid idea id.", 400);

  const actor = await getActor();
  if (!actor) return unauthorized();

  const limit = await rateLimit(`report:${actor.user.id}`, 5, 60 * 60_000);
  if (!limit.allowed) return apiError("RATE_LIMITED", "Too many reports. Try again later.", 429);

  const body = await parseJson(request, reportSchema);
  if (!body.ok) return body.response;

  const admin = createAdminClient();
  const { data: idea } = await admin.from("ideas").select("id").eq("id", id).eq("status", "approved").maybeSingle();
  if (!idea) return apiError("NOT_FOUND", "Idea not found.", 404);

  const { data, error } = await admin
    .from("reports")
    .insert({
      idea_id: id,
      reporter_user_id: actor.user.id,
      reason: body.data.reason,
      details: body.data.details ?? null,
    })
    .select("id, status, created_at")
    .single();

  if (error) {
    if (error.code === "23505") return apiError("ALREADY_REPORTED", "You already reported this idea.", 409);
    return apiError("REPORT_FAILED", "The report could not be saved.", 500);
  }

  return apiOk(data, 201);
}
