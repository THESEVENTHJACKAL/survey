import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { Card } from "@/components/ui/card";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Card className="flex flex-col items-center border-dashed bg-transparent px-6 py-14 text-center shadow-none">
      <span className="mb-4 grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-700">
        <Inbox size={20} aria-hidden="true" />
      </span>
      <h3 className="font-serif text-xl text-ink">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}
