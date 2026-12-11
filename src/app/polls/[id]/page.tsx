import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/common/status-badge";
import { PollBallot } from "@/components/polls/poll-ballot";
import { getPollDetails } from "@/lib/data/polls";
import { effectivePollStatus } from "@/lib/data/poll-status";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const details = await getPollDetails(id);
  return { title: details?.poll.title ?? "Poll" };
}

export default async function PollDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const details = await getPollDetails(id);
  if (!details) notFound();

  const status = effectivePollStatus(details.poll);

  return (
    <PageContainer className="py-10 sm:py-14">
      <Button asChild variant="ghost" size="sm" className="-ml-3 mb-8">
        <Link href="/polls">
          <ArrowLeft size={15} aria-hidden="true" /> All polls
        </Link>
      </Button>

      <header className="max-w-3xl">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={status} />
          <span className="inline-flex items-center gap-1.5 text-sm text-muted">
            <CalendarDays size={14} aria-hidden="true" />
            {new Date(details.poll.starts_at).toLocaleDateString()} –{" "}
            {new Date(details.poll.ends_at).toLocaleDateString()}
          </span>
        </div>
        <h1 className="mt-4 text-balance font-serif text-4xl leading-[1.05] text-ink sm:text-5xl">
          {details.poll.title}
        </h1>
        <p className="mt-4 max-w-2xl text-pretty leading-7 text-muted">
          {details.poll.description ?? "Choose the idea you think deserves support."}
        </p>
      </header>

      <Card className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4 text-sm">
        <span className="text-muted">
          Voting rule:{" "}
          <span className="font-medium text-ink">
            {details.poll.allow_vote_change ? "Changes allowed while open" : "One vote, final"}
          </span>
        </span>
        <span className="text-muted">
          Results:{" "}
          <span className="font-medium text-ink">
            {details.poll.results_visibility === "live" ? "Visible live" : "Published after close"}
          </span>
        </span>
      </Card>

      <div className="mt-8">
        <PollBallot poll={details.poll} ideas={details.ideas} initialResults={details.results} />
      </div>
    </PageContainer>
  );
}
