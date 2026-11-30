import { apiError, apiOk } from "@/lib/api/response";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

/** Active categories available to the submission form and public filters. */
export async function GET() {
  if (!isSupabaseConfigured()) return apiOk([]);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, description")
    .eq("is_active", true)
    .order("name");

  if (error) return apiError("QUERY_FAILED", "Categories could not be loaded.", 500);
  return apiOk(data ?? []);
}
