import { getActor, isActiveVerified, unauthorized, unverified } from "@/lib/api/auth";
import { apiError, apiOk } from "@/lib/api/response";
import { parseJson } from "@/lib/api/validate";
import { toIdeaColumns } from "@/lib/data/idea-columns";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { ideaSchema } from "@/lib/validation/idea";

const uuidPattern = /^[0-9a-f-]{36}$/i;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidPattern.test(id)) return apiError("INVALID_ID", "Invalid idea id.", 400);
  if (!isSupabaseConfigured()) return apiError("NOT_FOUND", "Idea not found.", 404);

  const admin = createAdminClient();
  const { data: idea } = await admin
    .from("ideas")
    .select("*")
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();

  if (!idea) return apiError("NOT_FOUND", "Idea not found.", 404);

  const { count } = await admin
    .from("votes")
    .select("*", { count: "exact", head: true })
    .eq("idea_id", id);

  return apiOk({ ...idea, vote_count: count ?? 0 });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidPattern.test(id)) return apiError("INVALID_ID", "Invalid idea id.", 400);

  const actor = await getActor();
  if (!actor) return unauthorized();
  if (!isActiveVerified(actor)) return unverified();

  const body = await parseJson(request, ideaSchema.partial());
  if (!body.ok) return body.response;

  const admin = createAdminClient();
  const { data: idea } = await admin.from("ideas").select("*").eq("id", id).maybeSingle();
  if (!idea) return apiError("NOT_FOUND", "Idea not found.", 404);
  if (idea.user_id !== actor.user.id) return apiError("FORBIDDEN", "This is not your idea.", 403);
  if (!["draft", "pending_review", "rejected", "approved"].includes(idea.status)) {
    return apiError("INVALID_STATE", "This idea can no longer be edited.", 409);
  }

  const patch: Record<string, unknown> = toIdeaColumns(body.data);
  if (idea.status === "approved" || idea.status === "rejected") {
    patch.status = "pending_review";
    patch.approved_at = null;
  }

  const { data, error } = await admin.from("ideas").update(patch).eq("id", id).select("*").single();
  if (error) return apiError("UPDATE_FAILED", "The idea could not be updated.", 500);

  return apiOk(data);
}
