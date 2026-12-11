"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label, Select, Textarea } from "@/components/ui/field";

type Reason = "spam" | "duplicate" | "abusive" | "misleading" | "other";

export function ReportButton({ ideaId }: { ideaId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<Reason>("spam");
  const [details, setDetails] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError(false);
    try {
      const response = await fetch(`/api/v1/ideas/${ideaId}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason, details: details || undefined }),
      });
      const body = await response.json();
      if (!response.ok) {
        setError(true);
        setMessage(body.error?.message ?? "The report could not be saved.");
        return;
      }
      setMessage("Thanks — the moderation team will review this idea.");
      setOpen(false);
    } catch {
      setError(true);
      setMessage("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="w-full">
      <Button variant="ghost" size="sm" onClick={() => setOpen((current) => !current)}>
        {open ? "Cancel report" : "Report this idea"}
      </Button>
      {open && (
        <Card className="mt-3 max-w-lg p-4">
          <form onSubmit={onSubmit} className="space-y-3">
            <div>
              <Label htmlFor="report-reason">Reason</Label>
              <Select
                id="report-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value as Reason)}
              >
                <option value="spam">Spam</option>
                <option value="duplicate">Duplicate</option>
                <option value="abusive">Abusive</option>
                <option value="misleading">Misleading</option>
                <option value="other">Other</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="report-details">Details (optional)</Label>
              <Textarea
                id="report-details"
                value={details}
                maxLength={1000}
                onChange={(event) => setDetails(event.target.value)}
              />
            </div>
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? "Sending…" : "Send report"}
            </Button>
          </form>
        </Card>
      )}
      {message && (
        <p
          role="status"
          aria-live="polite"
          className={`mt-2 text-sm ${error ? "text-red-700" : "text-brand-700"}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
