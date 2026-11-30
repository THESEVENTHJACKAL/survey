import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getIdea } from "@/lib/data/ideas";
import { ReportButton } from "@/components/ideas/report-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Idea details" };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-slate-100 py-5 first:border-0 first:pt-0">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</h2>
      <p className="mt-2 whitespace-pre-line leading-7 text-slate-700">{children}</p>
    </section>
  );
}

export default async function IdeaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const idea = await getIdea(id);
  if (!idea) notFound();

  return (
    <PageContainer className="max-w-4xl py-12">
      <Button asChild variant="ghost" size="sm" className="mb-6 -ml-3">
        <Link href="/explore"><ArrowLeft size={15} aria-hidden="true" /> Back to ideas</Link>
      </Button>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Badge className="bg-brand-50 text-brand-700">Approved idea</Badge>
        <span className="text-sm text-slate-500">
          Submitted {new Date(idea.created_at).toLocaleDateString()}
        </span>
      </div>

      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">{idea.app_name}</h1>
      <p className="mt-4 text-lg leading-8 text-slate-600">{idea.short_summary}</p>

      <Card className="mt-10 p-6 sm:p-8">
        <Section title="Problem">{idea.problem_statement}</Section>
        <Section title="Who benefits">{idea.target_audience}</Section>
        {idea.current_alternatives && (
          <Section title="Current alternatives">{idea.current_alternatives}</Section>
        )}
        <Section title="Key features">
          <ul className="list-inside list-disc space-y-1">
            {idea.key_features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </Section>
        <Section title="What makes it different">{idea.differentiation}</Section>
        <Section title="Platform">
          {idea.platform_preferences.join(", ") || "Not specified"}
        </Section>
      </Card>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button asChild><Link href="/polls">Visit polls &amp; rankings</Link></Button>
        <Button asChild variant="secondary"><Link href="/sign-in">Sign in to vote</Link></Button>
        <ReportButton ideaId={idea.id} />
      </div>
    </PageContainer>
  );
}
