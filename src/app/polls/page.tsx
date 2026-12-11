import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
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
              <Card
                key={poll.id}
                className="group flex flex-col p-6 transition-colors hover:border-brand-300"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <StatusBadge status={status} />
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                    <CalendarDays size={14} aria-hidden="true" />
                    Closes {new Date(poll.ends_at).toLocaleDateString()}
                  </span>
                </div>
                <h2 className="font-serif text-2xl leading-snug text-ink">
                  <Link href={`/polls/${poll.id}`} className="hover:text-brand-800">
                    {poll.title}
                  </Link>
                </h2>
                {poll.description && (
                  <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-muted">
                    {poll.description}
                  </p>
                )}
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
                  <p className="text-xs text-muted">
                    Results{" "}
                    {poll.results_visibility === "live" ? "visible live" : "published after close"}
                  </p>
                  <Link
                    href={`/polls/${poll.id}`}
                    className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-900"
                  >
                    {status === "active" ? "Vote now" : "View poll"}
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No polls yet"
          description="Polls appear here once an administrator schedules one."
          action={
            <Button asChild variant="secondary">
              <Link href="/explore">Explore ideas</Link>
            </Button>
          }
        />
      )}
    </PageContainer>
  );
}
