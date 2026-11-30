import { PAGE_SIZE } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { Idea, PlatformStats } from "@/lib/types";

const configured = isSupabaseConfigured();

export interface IdeaSearchRow {
  id: string;
  app_name: string;
  short_summary: string;
  category_name: string;
  created_at: string;
  vote_count: number;
  total_count: number;
}

/** Approved ideas with server-side search, filters and ordering. */
export async function searchApprovedIdeas(filters: {
  q?: string;
  category?: string;
  platform?: string;
  sort?: string;
  page?: number;
}): Promise<IdeaSearchRow[]> {
  if (!configured) return [];

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("search_ideas", {
    p_q: filters.q || null,
    p_category: filters.category || null,
    p_platform: filters.platform || null,
    p_sort: filters.sort === "most_voted" ? "most_voted" : "newest",
    p_limit: PAGE_SIZE,
    p_offset: Math.max(0, (filters.page ?? 1) - 1) * PAGE_SIZE,
  });

  return error ? [] : ((data ?? []) as IdeaSearchRow[]);
}

/** Returns only approved ideas, as exposed by RLS. */
export async function listApprovedIdeas(): Promise<Idea[]> {
  if (!configured) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("ideas")
    .select("*")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(PAGE_SIZE);

  return error ? [] : (data as Idea[]);
}

export async function getIdea(id: string): Promise<Idea | null> {
  if (!configured) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("ideas")
    .select("*")
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();

  return (data as Idea | null) ?? null;
}

export async function getPlatformStats(): Promise<PlatformStats> {
  const empty: PlatformStats = { ideas: 0, participants: 0, votes: 0 };
  if (!configured) return empty;

  try {
    const admin = createAdminClient();
    const [ideas, participants, votes] = await Promise.all([
      admin.from("ideas").select("*", { count: "exact", head: true }).eq("status", "approved"),
      admin.from("profiles").select("*", { count: "exact", head: true }),
      admin.from("votes").select("*", { count: "exact", head: true }),
    ]);

    return {
      ideas: ideas.count ?? 0,
      participants: participants.count ?? 0,
      votes: votes.count ?? 0,
    };
  } catch {
    return empty;
  }
}
