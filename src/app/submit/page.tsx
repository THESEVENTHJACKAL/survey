import Link from "next/link";
import { PageHeader } from "@/components/common/page-header";
import { PageContainer } from "@/components/layout/page-container";
import { IdeaWizard } from "@/components/submit/idea-wizard";

export const metadata = { title: "Submit an Idea" };

export default function SubmitPage() {
  return (
    <PageContainer className="max-w-4xl py-12">
      <PageHeader
        eyebrow="Participate"
        title="Submit an idea"
        description={
          <>
            Five short steps. You need a verified account before this idea can be reviewed.{" "}
            <Link className="text-brand-700 hover:underline" href="/register">Create one here</Link>.
          </>
        }
      />
      <IdeaWizard />
    </PageContainer>
  );
}
