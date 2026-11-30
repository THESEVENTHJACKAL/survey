import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Privileged client. SERVER ONLY — never import from a Client Component.
 * Bypasses RLS, so every call must first pass an explicit admin role check.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured");

  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    key,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
