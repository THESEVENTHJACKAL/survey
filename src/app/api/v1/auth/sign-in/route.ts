import { apiError, apiOk } from "@/lib/api/response";
import { clientIp, parseJson } from "@/lib/api/validate";
import { rateLimit } from "@/lib/api/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { signInSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const limit = await rateLimit(`auth:${clientIp(request)}`, 10, 15 * 60_000);
  if (!limit.allowed) return apiError("RATE_LIMITED", "Too many attempts. Try again later.", 429);

  const body = await parseJson(request, signInSchema);
  if (!body.ok) return body.response;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: body.data.email,
    password: body.data.password,
  });

  if (error) return apiError("INVALID_CREDENTIALS", "Email or password is incorrect.", 401);

  return apiOk({ userId: data.user.id, email: data.user.email });
}
