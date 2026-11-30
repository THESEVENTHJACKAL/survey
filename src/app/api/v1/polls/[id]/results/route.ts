import { apiError, apiOk } from "@/lib/api/response";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const uuidPattern = /^[0-9a-f-]{36}$/i;

/** Aggregate-only: the RPC enforces result visibility and hides voter identity. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidPattern.test(id)) return apiError("INVALID_ID", "Invalid poll id.", 400);
  if (!isSupabaseConfigured()) return apiOk([]);

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("poll_results", { p_poll_id: id });
  if (error) return apiError("QUERY_FAILED", "Results could not be loaded.", 500);

  return apiOk(data ?? []);
}
