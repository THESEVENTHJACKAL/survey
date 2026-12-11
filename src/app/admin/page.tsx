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
      <h2 className="font-serif text-2xl text-ink">Overview</h2>
      <p className="mt-1 text-sm text-muted">A live snapshot of platform activity.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pending review" value={pending.count ?? 0} hint="Awaiting a decision" />
        <StatCard label="Approved ideas" value={approved.count ?? 0} hint="Public on the board" />
        <StatCard label="Valid votes" value={votes.count ?? 0} hint="Across all polls" />
        <StatCard label="Participants" value={participants.count ?? 0} hint="Registered accounts" />
      </div>
    </section>
  );
}
