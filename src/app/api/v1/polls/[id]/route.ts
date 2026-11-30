import { apiError, apiOk } from "@/lib/api/response";
import { effectivePollStatus } from "@/lib/data/poll-status";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const uuidPattern = /^[0-9a-f-]{36}$/i;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidPattern.test(id)) return apiError("INVALID_ID", "Invalid poll id.", 400);
  if (!isSupabaseConfigured()) return apiError("NOT_FOUND", "Poll not found.", 404);

  const admin = createAdminClient();
  const { data: poll } = await admin.from("polls").select("*").eq("id", id).maybeSingle();
  if (!poll) return apiError("NOT_FOUND", "Poll not found.", 404);

  const { data: links } = await admin.from("poll_ideas").select("idea_id").eq("poll_id", id);
  const ids = (links ?? []).map((link) => link.idea_id);
  const { data: ideas } = ids.length
    ? await admin.from("ideas").select("id, app_name, short_summary").in("id", ids)
    : { data: [] };

  return apiOk({
    ...poll,
    status: effectivePollStatus(poll),
    ideas: ideas ?? [],
  });
}
