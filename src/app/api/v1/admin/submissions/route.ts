import { requireAdmin } from "@/lib/api/auth";
import { apiError, apiOk } from "@/lib/api/response";
import { createAdminClient } from "@/lib/supabase/admin";
import type { IdeaStatus } from "@/lib/types";

const allowed = ["draft", "pending_review", "approved", "rejected", "archived"];

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const url = new URL(request.url);
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") ?? "1", 10) || 1);
  const status = url.searchParams.get("status");
  const admin = createAdminClient();

  let query = admin
    .from("ideas")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * 20, page * 20 - 1);

  if (status && allowed.includes(status)) query = query.eq("status", status as IdeaStatus);

  const { data, error, count } = await query;
  if (error) return apiError("QUERY_FAILED", "Submissions could not be loaded.", 500);

  return apiOk({ items: data ?? [], meta: { page, pageSize: 20, total: count ?? 0 } });
}
