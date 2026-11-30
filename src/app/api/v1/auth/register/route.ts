import { apiError, apiOk } from "@/lib/api/response";
import { clientIp, parseJson } from "@/lib/api/validate";
import { rateLimit } from "@/lib/api/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { registerSchema } from "@/lib/validation/auth";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function POST(request: Request) {
  const limit = await rateLimit(`auth:${clientIp(request)}`, 10, 15 * 60_000);
  if (!limit.allowed) return apiError("RATE_LIMITED", "Too many attempts. Try again later.", 429);

  const body = await parseJson(request, registerSchema);
  if (!body.ok) return body.response;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: body.data.email,
    password: body.data.password,
    options: {
      data: {
        full_name: body.data.fullName,
        country: body.data.country,
        phone_number: body.data.phoneNumber ?? null,
      },
      emailRedirectTo: `${siteUrl}/api/v1/auth/callback?next=/dashboard`,
    },
  });

  if (error) return apiError("REGISTRATION_FAILED", error.message, 400);

  return apiOk(
    { userId: data.user?.id ?? null, needsVerification: !data.session },
    201,
  );
}
