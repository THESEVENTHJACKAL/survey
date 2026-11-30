import { requireAdmin } from "@/lib/api/auth";
import { apiError, apiOk } from "@/lib/api/response";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const page = Math.max(1, Number.parseInt(new URL(request.url).searchParams.get("page") ?? "1", 10) || 1);
  const admin = createAdminClient();
  const { data, error, count } = await admin
    .from("audit_logs")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * 20, page * 20 - 1);

  if (error) return apiError("QUERY_FAILED", "Audit history could not be loaded.", 500);

  return apiOk({ items: data ?? [], meta: { page, pageSize: 20, total: count ?? 0 } });
}
