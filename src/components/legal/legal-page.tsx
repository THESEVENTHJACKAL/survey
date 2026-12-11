import { PageHeader } from "@/components/common/page-header";
import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";

export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <PageContainer className="max-w-3xl py-12">
      <PageHeader title={title} description={intro} />
      <p className="mb-6 text-xs text-muted">Last updated {updated}</p>
      <Card className="divide-y divide-line p-7">
        {sections.map((section, index) => (
          <section key={section.heading} className="py-6 first:pt-0 last:pb-0">
            <div className="flex items-baseline gap-3">
              <span className="font-serif text-sm text-brand-500">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h2 className="font-serif text-lg text-ink">{section.heading}</h2>
            </div>
            <p className="mt-2 pl-7 text-sm leading-7 text-muted">{section.body}</p>
          </section>
        ))}
      </Card>
    </PageContainer>
  );
}
