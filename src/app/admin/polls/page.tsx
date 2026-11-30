import { PollManager } from "@/components/admin/poll-manager";
import { PageHeader } from "@/components/common/page-header";

export const metadata = { title: "Poll Management" };

export default function AdminPollsPage() {
  return (
    <section>
      <PageHeader
        title="Polls"
        description="Schedule polls from approved ideas and control when results become visible."
      />
      <PollManager />
    </section>
  );
}
