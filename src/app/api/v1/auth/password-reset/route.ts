import { apiError, apiOk } from "@/lib/api/response";
import { clientIp, parseJson } from "@/lib/api/validate";
import { rateLimit } from "@/lib/api/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { passwordResetSchema } from "@/lib/validation/api";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function POST(request: Request) {
  const limit = await rateLimit(`auth:${clientIp(request)}`, 10, 15 * 60_000);
  if (!limit.allowed) return apiError("RATE_LIMITED", "Too many attempts. Try again later.", 429);

  const body = await parseJson(request, passwordResetSchema);
  if (!body.ok) return body.response;

  const supabase = await createClient();
  // Always return success so accounts cannot be enumerated.
  await supabase.auth.resetPasswordForEmail(body.data.email, {
    redirectTo: `${siteUrl}/api/v1/auth/callback?next=/reset-password`,
  });

  return apiOk({ ok: true });
}
