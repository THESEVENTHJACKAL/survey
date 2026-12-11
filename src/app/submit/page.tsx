import Link from "next/link";
import { PageHeader } from "@/components/common/page-header";
import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { IdeaWizard } from "@/components/submit/idea-wizard";

export const metadata = { title: "Submit an Idea" };

const guidance = [
  {
    title: "Be specific",
    text: "Name the app and explain the exact problem it solves for a real group of people.",
  },
  {
    title: "Keep it honest",
    text: "Original concepts only. Duplicates, spam and abusive content are removed in review.",
  },
  {
    title: "Think in features",
    text: "List up to five capabilities that make the idea useful, not just a wish list.",
  },
];

export default function SubmitPage() {
  return (
    <PageContainer className="py-12">
      <PageHeader
        eyebrow="Participate"
        title="Submit an idea"
        description={
          <>
            Five short steps. A verified account is required before an idea can be reviewed.{" "}
            <Link className="font-medium text-brand-700 hover:underline" href="/register">
              Create one here
            </Link>
            .
          </>
        }
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
        <IdeaWizard />

        <aside className="space-y-4 lg:sticky lg:top-24">
          <Card className="p-5">
            <h2 className="font-serif text-lg text-ink">What makes a strong idea</h2>
            <ul className="mt-4 space-y-4">
              {guidance.map((item, index) => (
                <li key={item.title} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 font-serif text-xs text-brand-700">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-ink">{item.title}</p>
                    <p className="mt-1 text-xs leading-5 text-muted">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="border-brand-200 bg-brand-50/60 p-5">
            <h2 className="font-serif text-lg text-ink">What happens next</h2>
            <p className="mt-2 text-xs leading-5 text-muted">
              A moderator reviews every submission. Approved ideas become public and can appear in
              polls. You can follow the status on your dashboard.
            </p>
          </Card>
        </aside>
      </div>
    </PageContainer>
  );
}
