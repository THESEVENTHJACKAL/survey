import { ModerationList } from "@/components/admin/moderation-list";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Moderation Queue" };

export default async function SubmissionsPage() {
  const admin = createAdminClient();
  const { data } = await admin
    .from("ideas")
    .select("id, app_name, short_summary, problem_statement, created_at")
    .eq("status", "pending_review")
    .order("created_at", { ascending: true })
    .limit(50);

  return (
    <section>
      <h2 className="mb-2 text-2xl font-semibold text-slate-900">Moderation queue</h2>
      <p className="mb-6 text-sm text-slate-600">Oldest pending submissions first.</p>
      <ModerationList initialItems={data ?? []} />
    </section>
  );
}
