import { getActor, isActiveVerified, unauthorized, unverified } from "@/lib/api/auth";
import { apiError, apiOk } from "@/lib/api/response";
import { idempotencyKey, parseJson } from "@/lib/api/validate";
import { rateLimit } from "@/lib/api/rate-limit";
import { effectivePollStatus } from "@/lib/data/poll-status";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { voteSchema } from "@/lib/validation/vote";

const uuidPattern = /^[0-9a-f-]{36}$/i;

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidPattern.test(id)) return apiError("INVALID_ID", "Invalid poll id.", 400);

  const actor = await getActor();
  if (!actor) return unauthorized();
  if (!isActiveVerified(actor)) return unverified();

  const limit = await rateLimit(`vote:${actor.user.id}`, 10, 60_000);
  if (!limit.allowed) return apiError("RATE_LIMITED", "Too many vote attempts. Try again later.", 429);

  const body = await parseJson(request, voteSchema);
  if (!body.ok) return body.response;

  const admin = createAdminClient();
  const key = idempotencyKey(request);

  if (key) {
    const { data: previous } = await admin
      .from("votes")
      .select("id")
      .eq("poll_id", id)
      .eq("user_id", actor.user.id)
      .eq("idempotency_key", key)
      .maybeSingle();
    if (previous) return readResults(id);
  }

  const { data: poll } = await admin.from("polls").select("*").eq("id", id).maybeSingle();
  if (!poll) return apiError("NOT_FOUND", "Poll not found.", 404);
  if (effectivePollStatus(poll) !== "active") return apiError("POLL_CLOSED", "Voting is closed for this poll.", 409);

  const { data: eligible } = await admin
    .from("poll_ideas")
    .select("idea_id")
    .eq("poll_id", id)
    .eq("idea_id", body.data.ideaId)
    .maybeSingle();
  if (!eligible) return apiError("INELIGIBLE_IDEA", "That idea is not in this poll.", 400);

  const values = {
    poll_id: id,
    idea_id: body.data.ideaId,
    user_id: actor.user.id,
    idempotency_key: key,
  };

  const result = poll.allow_vote_change
    ? await admin.from("votes").upsert(values, { onConflict: "poll_id,user_id" })
    : await admin.from("votes").insert(values);

  if (result.error) {
    const message = result.error.message ?? "";
    if (message.includes("POLL_CLOSED")) return apiError("POLL_CLOSED", "Voting is closed for this poll.", 409);
    if (message.includes("DUPLICATE_VOTE") || result.error.code === "23505") {
      return apiError("DUPLICATE_VOTE", "You have already voted in this poll.", 409);
    }
    return apiError("VOTE_FAILED", "Your vote could not be recorded.", 500);
  }

  return readResults(id, 201);
}

async function readResults(pollId: string, status = 200) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("poll_results", { p_poll_id: pollId });
  if (error) return apiError("RESULTS_FAILED", "Results could not be loaded.", 500);
  return apiOk({ results: data ?? [] }, status);
}
