import { getActor, unauthorized } from "@/lib/api/auth";
import { apiOk } from "@/lib/api/response";
import { createAdminClient } from "@/lib/supabase/admin";
import { effectivePollStatus } from "@/lib/data/poll-status";

export async function GET() {
  const actor = await getActor();
  if (!actor) return unauthorized();

  const admin = createAdminClient();
  const [ideas, polls, votes] = await Promise.all([
    admin.from("ideas").select("*").eq("user_id", actor.user.id).order("created_at", { ascending: false }).limit(20),
    admin.from("polls").select("*").order("starts_at", { ascending: false }).limit(20),
    admin.from("votes").select("poll_id, idea_id, created_at").eq("user_id", actor.user.id).order("created_at", { ascending: false }).limit(20),
  ]);

  const votedPollIds = new Set((votes.data ?? []).map((vote) => vote.poll_id));

  return apiOk({
    ideas: ideas.data ?? [],
    polls: (polls.data ?? []).map((poll) => ({
      ...poll,
      status: effectivePollStatus(poll),
      has_voted: votedPollIds.has(poll.id),
    })),
    votes: votes.data ?? [],
  });
}
