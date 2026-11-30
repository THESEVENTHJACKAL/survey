import { requireAdmin } from "@/lib/api/auth";
import { apiError, apiOk } from "@/lib/api/response";
import { parseJson } from "@/lib/api/validate";
import { effectivePollStatus } from "@/lib/data/poll-status";
import { createAdminClient } from "@/lib/supabase/admin";
import { pollCreateSchema } from "@/lib/validation/api";

export async function GET() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("polls")
    .select("*")
    .order("starts_at", { ascending: false })
    .limit(50);

  if (error) return apiError("QUERY_FAILED", "Polls could not be loaded.", 500);

  return apiOk(
    (data ?? []).map((poll) => ({ ...poll, status: effectivePollStatus(poll) })),
  );
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const body = await parseJson(request, pollCreateSchema);
  if (!body.ok) return body.response;

  const admin = createAdminClient();
  const { data: ideas } = await admin
    .from("ideas")
    .select("id")
    .in("id", body.data.idea_ids)
    .eq("status", "approved");

  if ((ideas?.length ?? 0) !== body.data.idea_ids.length) {
    return apiError("INELIGIBLE_IDEA", "Every idea in a poll must be approved.", 422);
  }

  const { data: poll, error } = await admin
    .from("polls")
    .insert({
      title: body.data.title,
      description: body.data.description ?? null,
      starts_at: body.data.starts_at,
      ends_at: body.data.ends_at,
      results_visibility: body.data.results_visibility,
      allow_vote_change: body.data.allow_vote_change,
      created_by: auth.actor.user.id,
    })
    .select("*")
    .single();

  if (error) return apiError("CREATE_FAILED", "Poll could not be created.", 500);

  await admin.from("poll_ideas").insert(
    body.data.idea_ids.map((idea_id) => ({ poll_id: poll.id, idea_id })),
  );

  await admin.from("audit_logs").insert({
    admin_user_id: auth.actor.user.id,
    action: "poll.create",
    target_type: "poll",
    target_id: poll.id,
    metadata: { idea_count: body.data.idea_ids.length },
  });

  return apiOk(poll, 201);
}
