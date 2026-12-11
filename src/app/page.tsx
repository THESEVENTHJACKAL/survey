import Link from "next/link";
import { ArrowRight, Compass, Lightbulb, Vote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageContainer } from "@/components/layout/page-container";
import { IdeaCard } from "@/components/common/idea-card";
import { CATEGORIES } from "@/lib/constants";
import { getPlatformStats, searchApprovedIdeas } from "@/lib/data/ideas";

export const dynamic = "force-dynamic";

const steps = [
  { icon: Lightbulb, title: "Share an idea", text: "Answer a few guided questions about the app you wish existed." },
  { icon: Compass, title: "Explore ideas", text: "Discover what other people need and how they describe it." },
  { icon: Vote, title: "Vote and learn", text: "Support the strongest concepts and see transparent results." },
];

export default async function HomePage() {
  const [stats, ideas] = await Promise.all([getPlatformStats(), searchApprovedIdeas({})]);

  return (
    <>
      <section className="border-b border-line">
        <PageContainer className="grid gap-12 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-24">
          <div>
            <p className="flex items-center gap-3 text-sm text-muted">
              <span className="h-px w-8 bg-brand-500" aria-hidden="true" />
              Community app research
            </p>
            <h1 className="mt-5 max-w-3xl text-balance font-serif text-5xl leading-[1.02] text-ink sm:text-6xl lg:text-7xl">
              What does your perfect app look like?
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-lg leading-8 text-muted">
              Describe the app you wish existed, explore ideas from other people, and vote for the
              concepts you believe are most valuable.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/submit">
                  Submit an Idea <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link href="/explore">Explore Ideas</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-lg border border-line bg-white p-6 shadow-card">
            <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
              <h2 className="font-serif text-xl text-ink">How it works</h2>
              <Badge>3 steps</Badge>
            </div>
            <ol className="mt-5 space-y-5">
              {steps.map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-brand-200 bg-brand-50 font-serif text-sm text-brand-800">
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-medium text-ink">{step.title}</p>
                    <p className="mt-1 text-sm leading-6 text-muted">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Button asChild variant="secondary" className="mt-6 w-full">
              <Link href="/submit">Start with an idea</Link>
            </Button>
          </div>
        </PageContainer>
      </section>

      <PageContainer className="py-12">
        <dl className="grid divide-y divide-line border-b border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="py-6 sm:pr-6">
            <dt className="text-xs font-medium text-muted">Approved ideas</dt>
            <dd className="mt-1 font-serif text-4xl tabular-nums text-ink">{stats.ideas}</dd>
            <p className="mt-1 text-xs text-muted">Live platform data</p>
          </div>
          <div className="py-6 sm:px-6">
            <dt className="text-xs font-medium text-muted">Participants</dt>
            <dd className="mt-1 font-serif text-4xl tabular-nums text-ink">{stats.participants}</dd>
            <p className="mt-1 text-xs text-muted">Registered accounts</p>
          </div>
          <div className="py-6 sm:pl-6">
            <dt className="text-xs font-medium text-muted">Votes cast</dt>
            <dd className="mt-1 font-serif text-4xl tabular-nums text-ink">{stats.votes}</dd>
            <p className="mt-1 text-xs text-muted">Valid poll votes</p>
          </div>
        </dl>

        <div className="mt-14 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl text-ink">Recently approved</h2>
            <p className="mt-2 text-sm text-muted">A selection of the latest community ideas.</p>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-900"
          >
            Browse all ideas <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {ideas.length > 0 ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ideas.slice(0, 3).map((idea) => (
              <IdeaCard
                key={idea.id}
                id={idea.id}
                appName={idea.app_name}
                shortSummary={idea.short_summary}
                category={idea.category_name}
                createdAt={idea.created_at}
                voteCount={Number(idea.vote_count)}
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-lg border border-dashed border-line bg-white/60 p-10 text-center">
            <p className="font-serif text-xl text-ink">No ideas have been approved yet.</p>
            <p className="mt-2 text-sm text-muted">Be the first to put a concept on the board.</p>
            <Button asChild className="mt-5">
              <Link href="/submit">Submit an Idea</Link>
            </Button>
          </div>
        )}

        <div className="mt-16 border-t border-line pt-10">
          <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
            <div>
              <h2 className="font-serif text-2xl text-ink">Explore by category</h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Start with a field you know well, or browse the whole board.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <Link
                  key={category}
                  href={`/explore?category=${encodeURIComponent(category)}`}
                  className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink transition-colors hover:border-brand-300 hover:text-brand-800"
                >
                  {category}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </PageContainer>
    </>
  );
}
