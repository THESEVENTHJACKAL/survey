import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export interface IdeaCardProps {
  id: string;
  appName: string;
  shortSummary: string;
  category: string;
  createdAt: string;
  voteCount?: number;
}

export function IdeaCard({
  id,
  appName,
  shortSummary,
  category,
  createdAt,
  voteCount,
}: IdeaCardProps) {
  return (
    <Card className="flex h-full flex-col p-5 transition-shadow hover:shadow-lg">
      <div className="mb-3 flex items-center justify-between gap-3">
        <Badge className="bg-brand-50 text-brand-700">{category}</Badge>
        <span className="text-xs text-slate-400">
          {new Date(createdAt).toLocaleDateString()}
        </span>
      </div>
      <h3 className="text-lg font-semibold text-slate-900">{appName}</h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{shortSummary}</p>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs text-slate-500">
          {voteCount ?? 0} {voteCount === 1 ? "vote" : "votes"}
        </span>
        <Link
          href={`/ideas/${id}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-900"
        >
          View idea <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
}
