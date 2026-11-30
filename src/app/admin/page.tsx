import { StatCard } from "@/components/common/stat-card";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin Overview" };

export default async function AdminPage() {
  const admin = createAdminClient();
  const [pending, approved, votes, participants] = await Promise.all([
    admin.from("ideas").select("*", { count: "exact", head: true }).eq("status", "pending_review"),
    admin.from("ideas").select("*", { count: "exact", head: true }).eq("status", "approved"),
    admin.from("votes").select("*", { count: "exact", head: true }),
    admin.from("profiles").select("*", { count: "exact", head: true }),
  ]);

  return (
    <section>
      <h2 className="mb-6 text-2xl font-semibold text-slate-900">Overview</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pending review" value={pending.count ?? 0} />
        <StatCard label="Approved ideas" value={approved.count ?? 0} />
        <StatCard label="Valid votes" value={votes.count ?? 0} />
        <StatCard label="Participants" value={participants.count ?? 0} />
      </div>
    </section>
  );
}
