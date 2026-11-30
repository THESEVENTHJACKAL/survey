"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export interface ModerationItem {
  id: string;
  app_name: string;
  short_summary: string;
  problem_statement: string;
  created_at: string;
}

type Decision = "approve" | "reject" | "archive";

export function ModerationList({ initialItems }: { initialItems: ModerationItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function decide(id: string, decision: Decision) {
    const reason = decision === "reject" ? window.prompt("Reason shown to the participant:") : null;
    if (decision === "reject" && !reason) return;

    setBusy(id);
    setMessage("");
    try {
      const response = await fetch(`/api/v1/admin/submissions/${id}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, reason: reason ?? undefined }),
      });
      const body = await response.json();
      if (!response.ok) {
        setMessage(body.error?.message ?? "Decision could not be saved.");
        return;
      }
      setItems((current) => current.filter((item) => item.id !== id));
      setMessage(`Idea ${decision}d. The audit log has been updated.`);
    } catch {
      setMessage("Network error. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  if (!items.length) {
    return <Card className="p-8 text-sm text-slate-500">The moderation queue is empty.</Card>;
  }

  return (
    <div className="space-y-4">
      {message && <p className="rounded-lg bg-brand-50 p-3 text-sm text-brand-800">{message}</p>}
      {items.map((item) => (
        <Card key={item.id} className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-slate-900">{item.app_name}</h2>
              <p className="mt-1 text-xs text-slate-400">
                Submitted {new Date(item.created_at).toLocaleDateString()}
              </p>
              <p className="mt-3 text-sm text-slate-600">{item.short_summary}</p>
              <p className="mt-2 text-sm leading-6 text-slate-500">{item.problem_statement}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" disabled={busy === item.id} onClick={() => decide(item.id, "approve")}>
                Approve
              </Button>
              <Button size="sm" variant="secondary" disabled={busy === item.id} onClick={() => decide(item.id, "reject")}>
                Reject
              </Button>
              <Button size="sm" variant="ghost" disabled={busy === item.id} onClick={() => decide(item.id, "archive")}>
                Archive
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
