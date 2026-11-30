import { getActor, unauthorized } from "@/lib/api/auth";
import { apiError, apiOk } from "@/lib/api/response";
import { parseJson } from "@/lib/api/validate";
import { createAdminClient } from "@/lib/supabase/admin";
import { profileUpdateSchema } from "@/lib/validation/api";

export async function GET() {
  const actor = await getActor();
  if (!actor) return unauthorized();
  return apiOk(actor.profile);
}

export async function PATCH(request: Request) {
  const actor = await getActor();
  if (!actor) return unauthorized();

  const body = await parseJson(request, profileUpdateSchema);
  if (!body.ok) return body.response;

  const wantsId = body.data.identification_number;
  const hasConsent =
    body.data.identification_consent_at !== undefined
      ? body.data.identification_consent_at !== null
      : Boolean(actor.profile.identification_consent_at);

  if (wantsId && !hasConsent) {
    return apiError("CONSENT_REQUIRED", "Consent is required before storing identification details.", 422);
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("profiles")
    .update(body.data)
    .eq("user_id", actor.user.id)
    .select("*")
    .single();

  if (error) return apiError("UPDATE_FAILED", "Profile could not be updated.", 500);
  return apiOk(data);
}
