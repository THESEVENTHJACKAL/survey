import { createClient } from "@/lib/supabase/server";
import type { Poll, PollResult } from "@/lib/types";

const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

export async function listPolls(): Promise<Poll[]> {
  if (!configured) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("polls")
    .select("*")
    .order("starts_at", { ascending: false })
    .limit(20);

  return error ? [] : (data as Poll[]);
}

/** Public poll detail. The results RPC enforces result visibility. */
export async function getPollDetails(id: string): Promise<{
  poll: Poll;
  ideas: { id: string; app_name: string; short_summary: string }[];
  results: PollResult[];
} | null> {
  if (!configured) return null;

  const supabase = await createClient();
  const { data: poll } = await supabase.from("polls").select("*").eq("id", id).maybeSingle();
  if (!poll) return null;

  const { data: links } = await supabase.from("poll_ideas").select("idea_id").eq("poll_id", id);
  const ids = (links ?? []).map((link) => link.idea_id);
  const { data: ideas } = ids.length
    ? await supabase.from("ideas").select("id, app_name, short_summary").in("id", ids)
    : { data: [] };

  const { data: results } = await supabase.rpc("poll_results", { p_poll_id: id });

  return {
    poll: poll as Poll,
    ideas: (ideas ?? []) as { id: string; app_name: string; short_summary: string }[],
    results: (results ?? []) as PollResult[],
  };
}
