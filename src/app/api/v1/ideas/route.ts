import { apiError, apiOk } from "@/lib/api/response";
import { getActor, isActiveVerified, unauthorized, unverified } from "@/lib/api/auth";
import { idempotencyKey, parseJson } from "@/lib/api/validate";
import { rateLimit } from "@/lib/api/rate-limit";
import { toIdeaColumns } from "@/lib/data/idea-columns";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { ideaSchema } from "@/lib/validation/idea";

/** Public directory: approved ideas only, via a security-definer RPC. */
export async function GET(request: Request) {
  if (!isSupabaseConfigured()) {
    return apiOk({ items: [], meta: { page: 1, pageSize: 20, total: 0 } });
  }

  const url = new URL(request.url);
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") ?? "1", 10) || 1);
  const filters = {
    p_q: url.searchParams.get("q") || null,
    p_category: url.searchParams.get("category") || null,
    p_platform: url.searchParams.get("platform") || null,
  };
  const supabase = await createClient();

  const [result, count] = await Promise.all([
    supabase.rpc("search_ideas", {
      ...filters,
      p_sort: url.searchParams.get("sort") === "most_voted" ? "most_voted" : "newest",
      p_limit: 20,
      p_offset: (page - 1) * 20,
    }),
    supabase.rpc("search_ideas_count", filters),
  ]);

  if (result.error || count.error) {
    return apiError("QUERY_FAILED", "Ideas could not be loaded.", 500);
  }

  // total_count is a window helper on each row; expose it once under meta.
  const items = ((result.data ?? []) as Record<string, unknown>[]).map((row) =>
    Object.fromEntries(Object.entries(row).filter(([key]) => key !== "total_count")),
  );
  return apiOk({
    items,
    meta: { page, pageSize: 20, total: Number(count.data ?? 0) },
  });
}

/** Verified participants submit a structured idea for moderation. */
export async function POST(request: Request) {
  const actor = await getActor();
  if (!actor) return unauthorized();
  if (!isActiveVerified(actor)) return unverified();

  const limit = await rateLimit(`submit:${actor.user.id}`, 10, 60 * 60_000);
  if (!limit.allowed) return apiError("RATE_LIMITED", "Too many submissions. Try again later.", 429);

  const body = await parseJson(request, ideaSchema);
  if (!body.ok) return body.response;

  const admin = createAdminClient();
  const key = idempotencyKey(request);
  if (key) {
    const { data: existing } = await admin
      .from("ideas")
      .select("*")
      .eq("user_id", actor.user.id)
      .eq("idempotency_key", key)
      .maybeSingle();
    if (existing) return apiOk(existing, 200);
  }

  const { data, error } = await admin
    .from("ideas")
    .insert({
      ...toIdeaColumns(body.data),
      user_id: actor.user.id,
      status: "pending_review",
      idempotency_key: key,
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") return apiError("DUPLICATE_REQUEST", "This submission was already received.", 409);
    return apiError("SUBMISSION_FAILED", "The idea could not be saved.", 500);
  }

  return apiOk(data, 201);
}
