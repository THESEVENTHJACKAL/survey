"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { StatCard } from "@/components/common/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface Metrics {
  participants: number;
  verified: number;
  ideas: number;
  pending: number;
  approved: number;
  votes: number;
  active_polls: number;
  popular_categories: { name: string; count: number }[];
}

interface AuditRow {
  id: string;
  action: string;
  target_type: string;
  target_id: string | null;
  admin_user_id: string;
  created_at: string;
}

export function AnalyticsPanel() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [metricResponse, logResponse] = await Promise.all([
          fetch("/api/v1/admin/metrics"),
          fetch("/api/v1/admin/audit-logs"),
        ]);
        if (!active) return;
        if (!metricResponse.ok || !logResponse.ok) {
          setMessage("Metrics could not be loaded.");
          return;
        }
        const metricBody = await metricResponse.json();
        const logBody = await logResponse.json();
        setMetrics(metricBody.data);
        setLogs(logBody.data?.items ?? []);
      } catch {
        if (active) setMessage("Network error. Please try again.");
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-9">
      {message && (
        <p role="status" aria-live="polite" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {message}
        </p>
      )}

      <section>
        <h3 className="mb-4 font-serif text-xl text-ink">Platform totals</h3>
        {metrics ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Participants" value={metrics.participants} />
            <StatCard label="Verified emails" value={metrics.verified} />
            <StatCard label="Total ideas" value={metrics.ideas} />
            <StatCard label="Pending review" value={metrics.pending} />
            <StatCard label="Approved ideas" value={metrics.approved} />
            <StatCard label="Valid votes" value={metrics.votes} />
            <StatCard label="Active polls" value={metrics.active_polls} />
            <Card className="border-brand-200 bg-brand-50/60 p-5">
              <p className="text-xs font-medium text-muted">Approved idea export</p>
              <p className="mt-2 text-xs leading-5 text-muted">
                Survey fields only — no user identifiers or profile details.
              </p>
              <Button asChild size="sm" className="mt-4">
                <a href="/api/v1/admin/export" download>
                  <Download size={14} aria-hidden="true" /> Download CSV
                </a>
              </Button>
            </Card>
          </div>
        ) : (
          <Card className="p-8 text-sm text-muted">Loading metrics…</Card>
        )}
      </section>

      {metrics && metrics.popular_categories.length > 0 && (
        <section>
          <h3 className="mb-4 font-serif text-xl text-ink">Popular categories</h3>
          <Card className="flex flex-wrap gap-3 p-5">
            {metrics.popular_categories.map((category) => (
              <Badge key={category.name} className="bg-brand-50 text-brand-700">
                {category.name} · {category.count}
              </Badge>
            ))}
          </Card>
        </section>
      )}

      <section>
        <h3 className="mb-4 font-serif text-xl text-ink">Audit history</h3>
        {logs.length ? (
          <Card className="divide-y divide-line overflow-hidden">
            {logs.map((log) => (
              <div key={log.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-sm font-medium text-ink">{log.action}</p>
                  <p className="text-xs text-muted">
                    {log.target_type}
                    {log.target_id ? ` · ${log.target_id.slice(0, 8)}` : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted">{new Date(log.created_at).toLocaleString()}</p>
                  <p className="text-xs text-muted">{log.admin_user_id.slice(0, 8)}</p>
                </div>
              </div>
            ))}
          </Card>
        ) : (
          <Card className="border-dashed bg-transparent p-8 text-sm text-muted shadow-none">
            No admin actions recorded yet.
          </Card>
        )}
      </section>
    </div>
  );
}
