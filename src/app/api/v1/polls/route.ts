import { apiError, apiOk } from "@/lib/api/response";
import { effectivePollStatus } from "@/lib/data/poll-status";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  if (!isSupabaseConfigured()) return apiOk([]);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("polls")
    .select("*")
    .order("starts_at", { ascending: false })
    .limit(20);

  if (error) return apiError("QUERY_FAILED", "Polls could not be loaded.", 500);

  return apiOk(
    (data ?? []).map((poll) => ({
      ...poll,
      status: effectivePollStatus(poll),
      results_visible: poll.results_visibility === "live" || effectivePollStatus(poll) === "closed",
    })),
  );
}
