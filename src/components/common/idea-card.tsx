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
    <Card className="group flex h-full flex-col p-5 transition-colors hover:border-brand-300">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Badge>{category}</Badge>
        <span className="text-xs text-muted">
          {new Date(createdAt).toLocaleDateString()}
        </span>
      </div>
      <h3 className="font-serif text-2xl leading-tight text-ink">
        <Link href={`/ideas/${id}`} className="hover:text-brand-800">
          {appName}
        </Link>
      </h3>
      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-muted">{shortSummary}</p>
      <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
        <span className="text-xs tabular-nums text-muted">
          {voteCount ?? 0} {voteCount === 1 ? "vote" : "votes"}
        </span>
        <Link
          href={`/ideas/${id}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-900"
        >
          Read idea <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
}
