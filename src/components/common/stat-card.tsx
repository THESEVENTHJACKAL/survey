import { Card } from "@/components/ui/card";

export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <Card className="border-t-2 border-t-brand-600 p-5">
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="mt-3 font-serif text-4xl tabular-nums text-ink">{value}</p>
      {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}
    </Card>
  );
}
