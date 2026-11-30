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
      <p className="mb-6 text-xs text-slate-400">Last updated {updated}</p>
      <Card className="space-y-6 p-7">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-semibold text-slate-900">{section.heading}</h2>
            <p className="mt-2 leading-7 text-slate-600">{section.body}</p>
          </section>
        ))}
      </Card>
    </PageContainer>
  );
}
