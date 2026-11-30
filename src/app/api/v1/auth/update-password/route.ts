import { getActor, unauthorized } from "@/lib/api/auth";
import { apiError, apiOk } from "@/lib/api/response";
import { parseJson } from "@/lib/api/validate";
import { createClient } from "@/lib/supabase/server";
import { updatePasswordSchema } from "@/lib/validation/api";

export async function POST(request: Request) {
  const actor = await getActor();
  if (!actor) return unauthorized();

  const body = await parseJson(request, updatePasswordSchema);
  if (!body.ok) return body.response;

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: body.data.password });
  if (error) return apiError("UPDATE_FAILED", error.message, 400);

  return apiOk({ ok: true });
}
