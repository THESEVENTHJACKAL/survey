import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays, MonitorSmartphone, Sparkles } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getIdea } from "@/lib/data/ideas";
import { ReportButton } from "@/components/ideas/report-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Idea details" };

const label = (value: string) =>
  value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

function Section({
  index,
  title,
  children,
}: {
  index: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-2 border-t border-line py-7 first:border-0 first:pt-0 sm:grid-cols-[48px_1fr]">
      <span className="font-serif text-lg leading-7 text-brand-500">
        {String(index).padStart(2, "0")}
      </span>
      <div>
        <h2 className="font-serif text-xl text-ink">{title}</h2>
        <div className="mt-2 whitespace-pre-line text-[0.95rem] leading-7 text-muted">
          {children}
        </div>
      </div>
    </section>
  );
}

export default async function IdeaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const idea = await getIdea(id);
  if (!idea) notFound();

  let index = 1;

  return (
    <PageContainer className="py-10 sm:py-14">
      <Button asChild variant="ghost" size="sm" className="-ml-3 mb-8">
        <Link href="/explore">
          <ArrowLeft size={15} aria-hidden="true" /> Back to ideas
        </Link>
      </Button>

      <header className="max-w-3xl">
        <div className="flex flex-wrap items-center gap-3">
          <Badge className="bg-brand-700 text-white">
            <Sparkles size={12} aria-hidden="true" /> Approved idea
          </Badge>
          <span className="text-sm text-muted">
            Submitted {new Date(idea.created_at).toLocaleDateString(undefined, {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
        </div>
        <h1 className="mt-5 text-balance font-serif text-4xl leading-[1.05] text-ink sm:text-5xl lg:text-6xl">
          {idea.app_name}
        </h1>
        <p className="mt-5 max-w-2xl text-pretty text-lg leading-8 text-muted">
          {idea.short_summary}
        </p>
      </header>

      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <Card className="p-6 sm:p-9">
          <Section index={index++} title="The problem">
            {idea.problem_statement}
          </Section>
          <Section index={index++} title="Who benefits">
            {idea.target_audience}
          </Section>
          {idea.current_alternatives && (
            <Section index={index++} title="What people use today">
              {idea.current_alternatives}
            </Section>
          )}
          <Section index={index++} title="Key features">
            <ul className="space-y-2">
              {idea.key_features.map((feature) => (
                <li key={feature} className="flex gap-3">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500"
                    aria-hidden="true"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </Section>
          <Section index={index++} title="What makes it different">
            {idea.differentiation}
          </Section>
          {idea.example_app && (
            <Section index={index++} title="Reference point">
              {idea.example_app}
            </Section>
          )}
        </Card>

        <aside className="space-y-5 lg:sticky lg:top-24">
          <Card className="overflow-hidden">
            <div className="border-b border-line bg-paper/60 px-5 py-4">
              <h2 className="font-serif text-lg text-ink">Idea snapshot</h2>
            </div>
            <dl className="divide-y divide-line text-sm">
              <div className="flex items-start justify-between gap-4 px-5 py-4">
                <dt className="inline-flex items-center gap-2 text-muted">
                  <MonitorSmartphone size={15} aria-hidden="true" /> Platform
                </dt>
                <dd className="text-right font-medium text-ink">
                  {idea.platform_preferences.map(label).join(", ") || "Not specified"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 px-5 py-4">
                <dt className="inline-flex items-center gap-2 text-muted">
                  <Sparkles size={15} aria-hidden="true" /> Experience
                </dt>
                <dd className="text-right font-medium text-ink">
                  {idea.experience_preferences ? label(idea.experience_preferences) : "Open"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 px-5 py-4">
                <dt className="inline-flex items-center gap-2 text-muted">
                  <CalendarDays size={15} aria-hidden="true" /> Published
                </dt>
                <dd className="text-right font-medium text-ink">
                  {new Date(idea.approved_at ?? idea.created_at).toLocaleDateString()}
                </dd>
              </div>
            </dl>
          </Card>

          <Card className="space-y-3 p-5">
            <Button asChild className="w-full">
              <Link href="/polls">
                Vote in polls <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="secondary" className="w-full">
              <Link href="/explore">Explore more ideas</Link>
            </Button>
            <div className="border-t border-line pt-3">
              <ReportButton ideaId={idea.id} />
            </div>
          </Card>
        </aside>
      </div>
    </PageContainer>
  );
}
