import { requireAdmin } from "@/lib/api/auth";
import { apiError, apiOk } from "@/lib/api/response";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const admin = createAdminClient();
  const [participants, verified, ideas, pending, approved, votes, polls] = await Promise.all([
    admin.from("profiles").select("*", { count: "exact", head: true }),
    admin.from("profiles").select("*", { count: "exact", head: true }).eq("email_verified", true),
    admin.from("ideas").select("*", { count: "exact", head: true }),
    admin.from("ideas").select("*", { count: "exact", head: true }).eq("status", "pending_review"),
    admin.from("ideas").select("*", { count: "exact", head: true }).eq("status", "approved"),
    admin.from("votes").select("*", { count: "exact", head: true }),
    admin.from("polls").select("*", { count: "exact", head: true }).gte("ends_at", new Date().toISOString()),
  ]);

  if ([participants, verified, ideas, pending, approved, votes, polls].some((result) => result.error)) {
    return apiError("QUERY_FAILED", "Metrics could not be loaded.", 500);
  }

  const { data: approvedIdeas } = await admin.from("ideas").select("category_id").eq("status", "approved");
  const { data: categories } = await admin.from("categories").select("id, name");
  const counts = new Map<string, number>();
  for (const idea of approvedIdeas ?? []) {
    counts.set(idea.category_id, (counts.get(idea.category_id) ?? 0) + 1);
  }
  const popularCategories = (categories ?? [])
    .map((category) => ({ name: category.name, count: counts.get(category.id) ?? 0 }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return apiOk({
    participants: participants.count ?? 0,
    verified: verified.count ?? 0,
    ideas: ideas.count ?? 0,
    pending: pending.count ?? 0,
    approved: approved.count ?? 0,
    votes: votes.count ?? 0,
    active_polls: polls.count ?? 0,
    popular_categories: popularCategories,
  });
}
