import { Badge } from "@/components/ui/badge";
import type { IdeaStatus, PollStatus } from "@/lib/types";

const styles: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700",
  pending_review: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  archived: "bg-slate-100 text-slate-500",
  upcoming: "bg-blue-50 text-blue-700",
  active: "bg-emerald-50 text-emerald-700",
  closed: "bg-slate-100 text-slate-600",
};

export function StatusBadge({ status }: { status: IdeaStatus | PollStatus | string }) {
  return (
    <Badge className={styles[status] ?? styles.draft}>
      {status.replaceAll("_", " ")}
    </Badge>
  );
}
