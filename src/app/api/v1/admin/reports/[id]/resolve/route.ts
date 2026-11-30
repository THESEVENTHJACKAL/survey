import { requireAdmin } from "@/lib/api/auth";
import { apiError, apiOk } from "@/lib/api/response";
import { parseJson } from "@/lib/api/validate";
import { createAdminClient } from "@/lib/supabase/admin";
import { reportResolveSchema } from "@/lib/validation/api";

const uuidPattern = /^[0-9a-f-]{36}$/i;

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidPattern.test(id)) return apiError("INVALID_ID", "Invalid report id.", 400);

  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const body = await parseJson(request, reportResolveSchema);
  if (!body.ok) return body.response;

  const admin = createAdminClient();
  const patch: Record<string, unknown> = {
    status: body.data.status,
    reviewed_by: auth.actor.user.id,
    reviewed_at: new Date().toISOString(),
  };
  if (body.data.note) patch.details = body.data.note;

  const { data, error } = await admin
    .from("reports")
    .update(patch)
    .eq("id", id)
    .select("id, idea_id, reason, status, reviewed_at")
    .single();

  if (error) return apiError("UPDATE_FAILED", "Report could not be resolved.", 500);

  await admin.from("audit_logs").insert({
    admin_user_id: auth.actor.user.id,
    action: `report.${body.data.status}`,
    target_type: "report",
    target_id: id,
    metadata: {},
  });

  return apiOk(data);
}
