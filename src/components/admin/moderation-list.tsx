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
    return (
      <Card className="border-dashed bg-transparent px-6 py-12 text-center shadow-none">
        <h3 className="font-serif text-xl text-ink">The moderation queue is empty</h3>
        <p className="mt-2 text-sm text-muted">New submissions will appear here for review.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {message && (
        <p role="status" aria-live="polite" className="rounded-md bg-brand-50 p-3 text-sm text-brand-800">
          {message}
        </p>
      )}
      {items.map((item) => (
        <Card key={item.id} className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="font-serif text-xl text-ink">{item.app_name}</h3>
              <p className="mt-1 text-xs text-muted">
                Submitted {new Date(item.created_at).toLocaleDateString()}
              </p>
              <p className="mt-3 text-sm leading-6 text-muted">{item.short_summary}</p>
              <p className="mt-2 text-sm leading-6 text-muted">{item.problem_statement}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" disabled={busy === item.id} onClick={() => decide(item.id, "approve")}>
                Approve
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={busy === item.id}
                onClick={() => decide(item.id, "reject")}
              >
                Reject
              </Button>
              <Button
                size="sm"
                variant="ghost"
                disabled={busy === item.id}
                onClick={() => decide(item.id, "archive")}
              >
                Archive
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
