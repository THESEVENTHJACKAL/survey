import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Lightbulb, Vote } from "lucide-react";
import { getActor } from "@/lib/api/auth";
import { effectivePollStatus } from "@/lib/data/poll-status";
import { createAdminClient } from "@/lib/supabase/admin";
import { PageHeader } from "@/components/common/page-header";
import { PageContainer } from "@/components/layout/page-container";
import { StatCard } from "@/components/common/stat-card";
import { EmptyState } from "@/components/common/empty-state";
import { StatusBadge } from "@/components/common/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Dashboard" };

export default async function DashboardPage() {
  const actor = await getActor();
  if (!actor) redirect("/sign-in?next=/dashboard");

  const admin = createAdminClient();
  const [ideas, polls, votes] = await Promise.all([
    admin.from("ideas").select("id, app_name, status, rejection_reason, created_at")
      .eq("user_id", actor.user.id).order("created_at", { ascending: false }).limit(20),
    admin.from("polls").select("id, title, starts_at, ends_at, force_closed_at")
      .order("starts_at", { ascending: false }).limit(20),
    admin.from("votes").select("poll_id").eq("user_id", actor.user.id).limit(100),
  ]);

  const votedPollIds = new Set((votes.data ?? []).map((vote) => vote.poll_id));
  const openPolls = (polls.data ?? []).filter((poll) => effectivePollStatus(poll) === "active");

  return (
    <PageContainer className="py-12">
      <PageHeader
        eyebrow="Your activity"
        title="My dashboard"
        description="Track your submissions, verification status and voting activity."
      />

      <div className="mb-12 grid gap-4 sm:grid-cols-3">
        <StatCard label="My ideas" value={ideas.data?.length ?? 0} hint="Submissions linked to your account" />
        <StatCard label="Votes cast" value={votes.data?.length ?? 0} hint="Across every poll" />
        <StatCard label="Open polls" value={openPolls.length} hint="Accepting votes now" />
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-serif text-2xl text-ink">My submissions</h2>
            <Button asChild variant="ghost" size="sm">
              <Link href="/submit">New idea</Link>
            </Button>
          </div>
          {(ideas.data ?? []).length ? (
            <Card className="divide-y divide-line overflow-hidden">
              {(ideas.data ?? []).map((idea) => (
                <div key={idea.id} className="p-4 transition-colors hover:bg-paper/60">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      className="font-medium text-ink hover:text-brand-800"
                      href={`/ideas/${idea.id}`}
                    >
                      {idea.app_name}
                    </Link>
                    <StatusBadge status={idea.status} />
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {new Date(idea.created_at).toLocaleDateString()}
                  </p>
                  {idea.status === "rejected" && idea.rejection_reason && (
                    <p className="mt-2 rounded-md bg-red-50 p-2 text-sm text-red-700">
                      {idea.rejection_reason}
                    </p>
                  )}
                </div>
              ))}
            </Card>
          ) : (
            <EmptyState
              title="No ideas yet"
              description="Share an app concept and it will appear here while it is reviewed."
              action={
                <Button asChild>
                  <Link href="/submit">
                    <Lightbulb size={15} aria-hidden="true" /> Submit an Idea
                  </Link>
                </Button>
              }
            />
          )}
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-serif text-2xl text-ink">Polls</h2>
            <Button asChild variant="ghost" size="sm">
              <Link href="/polls">Browse all</Link>
            </Button>
          </div>
          {(polls.data ?? []).length ? (
            <Card className="divide-y divide-line overflow-hidden">
              {(polls.data ?? []).map((poll) => {
                const status = effectivePollStatus(poll);
                return (
                  <div
                    key={poll.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-4 transition-colors hover:bg-paper/60"
                  >
                    <div className="min-w-0">
                      <Link
                        className="font-medium text-ink hover:text-brand-800"
                        href={`/polls/${poll.id}`}
                      >
                        {poll.title}
                      </Link>
                      <p className="mt-1 text-xs text-muted">
                        Closes {new Date(poll.ends_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {votedPollIds.has(poll.id) && (
                        <Badge className="bg-brand-50 text-brand-700">
                          <Vote size={11} aria-hidden="true" /> Voted
                        </Badge>
                      )}
                      <StatusBadge status={status} />
                    </div>
                  </div>
                );
              })}
            </Card>
          ) : (
            <EmptyState
              title="No polls yet"
              description="Polls opened by the team will appear here."
              action={
                <Button asChild variant="secondary">
                  <Link href="/polls">
                    Browse polls <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </Button>
              }
            />
          )}
        </section>
      </div>
    </PageContainer>
  );
}
