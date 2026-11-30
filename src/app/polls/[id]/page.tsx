import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/common/page-header";
import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
    <PageContainer className="py-12">
      <PageHeader
        eyebrow="Voting"
        title={details.poll.title}
        description={details.poll.description ?? "Choose the idea you think deserves support."}
      />
      <Card className="mb-8 flex flex-wrap items-center justify-between gap-3 p-4 text-sm text-slate-500">
        <span className="capitalize">Status: {status}</span>
        <span>
          {new Date(details.poll.starts_at).toLocaleDateString()} –{" "}
          {new Date(details.poll.ends_at).toLocaleDateString()}
        </span>
        <Button asChild variant="ghost" size="sm">
          <Link href="/polls">All polls</Link>
        </Button>
      </Card>
      <PollBallot poll={details.poll} ideas={details.ideas} initialResults={details.results} />
    </PageContainer>
  );
}
