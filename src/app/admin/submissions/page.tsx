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
      <h2 className="font-serif text-2xl text-ink">Moderation queue</h2>
      <p className="mt-1 text-sm text-muted">Oldest pending submissions first.</p>
      <div className="mt-6">
        <ModerationList initialItems={data ?? []} />
      </div>
    </section>
  );
}
