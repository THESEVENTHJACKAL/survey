import { requireAdmin } from "@/lib/api/auth";
import { apiError, apiOk } from "@/lib/api/response";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const status = new URL(request.url).searchParams.get("status");
  const admin = createAdminClient();
  let query = admin.from("reports").select("*").order("created_at", { ascending: false }).limit(50);
  if (status && ["open", "in_review", "resolved", "dismissed"].includes(status)) {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) return apiError("QUERY_FAILED", "Reports could not be loaded.", 500);

  // Reporter identity is deliberately left out of the response payload.
  const items = (data ?? []).map((report) => ({
    id: report.id,
    idea_id: report.idea_id,
    reason: report.reason,
    details: report.details,
    status: report.status,
    reviewed_at: report.reviewed_at,
    created_at: report.created_at,
  }));
  return apiOk(items);
}
