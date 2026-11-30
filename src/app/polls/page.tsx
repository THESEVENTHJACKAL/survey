import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { PageContainer } from "@/components/layout/page-container";
import { EmptyState } from "@/components/common/empty-state";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/common/status-badge";
import { listPolls } from "@/lib/data/polls";
import { effectivePollStatus } from "@/lib/data/poll-status";

export const dynamic = "force-dynamic";
export const metadata = { title: "Polls & Rankings" };

export default async function PollsPage() {
  const polls = await listPolls();

  return (
    <PageContainer className="py-12">
      <PageHeader
        eyebrow="Voting"
        title="Polls & rankings"
        description="One vote per participant per poll. Results are calculated from valid votes only."
      />

      {polls.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {polls.map((poll) => {
            const status = effectivePollStatus(poll);

            return (
              <Card key={poll.id} className="p-6">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <StatusBadge status={status} />
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <CalendarDays size={14} aria-hidden="true" />
                    Closes {new Date(poll.ends_at).toLocaleDateString()}
                  </span>
                </div>
                <h2 className="text-xl font-semibold text-slate-900">
                  <Link href={`/polls/${poll.id}`} className="hover:text-brand-700">
                    {poll.title}
                  </Link>
                </h2>
                {poll.description && <p className="mt-2 text-sm text-slate-600">{poll.description}</p>}
                <p className="mt-4 text-xs text-slate-500">
                  Results: {poll.results_visibility === "live" ? "visible while active" : "after close"}
                </p>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No polls yet"
          description="Polls appear here once an administrator schedules one."
          action={<Button asChild variant="secondary"><Link href="/explore">Explore ideas</Link></Button>}
        />
      )}
    </PageContainer>
  );
}
