import { PollManager } from "@/components/admin/poll-manager";

export const metadata = { title: "Poll Management" };

export default function AdminPollsPage() {
  return (
    <section>
      <h2 className="font-serif text-2xl text-ink">Polls</h2>
      <p className="mt-1 text-sm text-muted">
        Schedule polls from approved ideas and control when results become visible.
      </p>
      <div className="mt-6">
        <PollManager />
      </div>
    </section>
  );
}
