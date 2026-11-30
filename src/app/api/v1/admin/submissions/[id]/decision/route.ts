import { requireAdmin } from "@/lib/api/auth";
import { apiError, apiOk } from "@/lib/api/response";
import { parseJson } from "@/lib/api/validate";
import { createAdminClient } from "@/lib/supabase/admin";
import { decisionSchema } from "@/lib/validation/api";

const uuidPattern = /^[0-9a-f-]{36}$/i;

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidPattern.test(id)) return apiError("INVALID_ID", "Invalid idea id.", 400);

  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const body = await parseJson(request, decisionSchema);
  if (!body.ok) return body.response;

  if (body.data.decision === "reject" && !body.data.reason) {
    return apiError("REASON_REQUIRED", "Provide a participant-visible rejection reason.", 422);
  }

  const admin = createAdminClient();
  const { data: idea } = await admin.from("ideas").select("*").eq("id", id).maybeSingle();
  if (!idea) return apiError("NOT_FOUND", "Idea not found.", 404);

  if (body.data.decision !== "archive" && idea.status !== "pending_review") {
    return apiError("INVALID_STATE", "Only pending ideas can be approved or rejected.", 409);
  }

  const note = body.data.note ?? null;
  const patch =
    body.data.decision === "approve"
      ? { status: "approved", approved_at: new Date().toISOString(), moderation_note: note, rejection_reason: null }
      : body.data.decision === "reject"
        ? { status: "rejected", rejection_reason: body.data.reason ?? null, moderation_note: note, approved_at: null }
        : { status: "archived", moderation_note: note };

  const { data, error } = await admin.from("ideas").update(patch).eq("id", id).select("*").single();
  if (error) return apiError("UPDATE_FAILED", "Moderation decision could not be saved.", 500);

  await admin.from("audit_logs").insert({
    admin_user_id: auth.actor.user.id,
    action: `idea.${body.data.decision}`,
    target_type: "idea",
    target_id: id,
    metadata: { previous_status: idea.status },
  });

  return apiOk(data);
}
