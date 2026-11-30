import type { NextResponse } from "next/server";
import type { User } from "@supabase/supabase-js";
import { apiError } from "@/lib/api/response";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export type Actor = { user: User; profile: Profile };

/** Resolves the signed-in user and their profile. Never trusts client-supplied roles. */
export async function getActor(): Promise<Actor | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const admin = createAdminClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();
    if (!profile) return null;

    return { user, profile: profile as Profile };
  } catch {
    return null;
  }
}

export const unauthorized = () => apiError("UNAUTHORIZED", "Sign in to continue.", 401);

export const forbidden = (message = "You do not have permission to do this.") =>
  apiError("FORBIDDEN", message, 403);

export const unverified = () =>
  apiError("EMAIL_NOT_VERIFIED", "Verify your email address before continuing.", 403);

export const isActiveVerified = (actor: Actor) =>
  actor.profile.email_verified && actor.profile.account_status === "active";

export async function requireAdmin(): Promise<{ actor: Actor } | { response: NextResponse }> {
  const actor = await getActor();
  if (!actor) return { response: unauthorized() };
  if (actor.profile.role !== "admin" || actor.profile.account_status !== "active") {
    return { response: forbidden("Administrator access required.") };
  }
  return { actor };
}
