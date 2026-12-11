import { Badge } from "@/components/ui/badge";
import type { IdeaStatus, PollStatus } from "@/lib/types";

const styles: Record<string, string> = {
  draft: "bg-slate-100 text-muted",
  pending_review: "bg-amber-50 text-amber-700",
  approved: "bg-brand-50 text-brand-700",
  rejected: "bg-red-50 text-red-700",
  archived: "bg-slate-100 text-muted",
  upcoming: "bg-blue-50 text-blue-700",
  active: "bg-brand-700 text-white",
  closed: "bg-slate-100 text-muted",
};

export function StatusBadge({ status }: { status: IdeaStatus | PollStatus | string }) {
  return (
    <Badge className={`capitalize ${styles[status] ?? styles.draft}`}>
      {status.replaceAll("_", " ")}
    </Badge>
  );
}
