import Link from "next/link";
import { ArrowRight, Compass, Lightbulb, Vote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageContainer } from "@/components/layout/page-container";
import { StatCard } from "@/components/common/stat-card";
import { IdeaCard } from "@/components/common/idea-card";
import { CATEGORIES } from "@/lib/constants";
import { getPlatformStats, listApprovedIdeas } from "@/lib/data/ideas";

export const dynamic = "force-dynamic";

const steps = [
  { icon: Lightbulb, title: "Share an idea", text: "Answer a few guided questions about the app you wish existed." },
  { icon: Compass, title: "Explore ideas", text: "Discover what other people need and how they describe it." },
  { icon: Vote, title: "Vote and learn", text: "Support the strongest concepts and see transparent results." },
];

export default async function HomePage() {
  const [stats, ideas] = await Promise.all([getPlatformStats(), listApprovedIdeas()]);

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <PageContainer className="grid gap-12 py-16 lg:grid-cols-2 lg:items-center lg:py-24">
          <div>
            <Badge className="mb-5 bg-brand-50 text-brand-700">Community idea research</Badge>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              What does your <span className="text-brand-600">perfect app</span> look like?
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
              Describe the app you wish existed, explore ideas from other people, and vote for the
              concepts you believe are most valuable.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/submit">Submit an Idea <ArrowRight size={16} aria-hidden="true" /></Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link href="/explore">Explore Ideas</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-50 to-white p-8 shadow-card">
            <p className="text-sm font-medium text-brand-700">The core loop</p>
            <div className="mt-6 space-y-6">
              {steps.map((step, index) => (
                <div key={step.title} className="flex gap-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-brand-600 shadow-sm">
                    <step.icon size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-medium text-slate-900">
                      {index + 1}. {step.title}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </PageContainer>
      </section>

      <PageContainer className="py-14">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Approved ideas" value={stats.ideas} hint="Live platform data" />
          <StatCard label="Participants" value={stats.participants} hint="Registered accounts" />
          <StatCard label="Votes cast" value={stats.votes} hint="Valid poll votes" />
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Recently approved</h2>
            <p className="mt-1 text-sm text-slate-600">A selection of the latest community ideas.</p>
          </div>
          <Link href="/explore" className="text-sm font-medium text-brand-700 hover:text-brand-900">
            Browse all ideas →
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
                category="Idea"
                createdAt={idea.created_at}
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            No ideas have been approved yet. Be the first to submit one.
          </div>
        )}

        <div className="mt-14">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Explore by category</h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {CATEGORIES.map((category) => (
              <Link
                key={category}
                href={`/explore?category=${encodeURIComponent(category)}`}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 transition-colors hover:border-brand-300 hover:text-brand-700"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>
      </PageContainer>
    </>
  );
}
