"use client";

import { useState } from "react";
import type { Poll, PollResult } from "@/lib/types";
import { effectivePollStatus } from "@/lib/data/poll-status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface BallotIdea {
  id: string;
  app_name: string;
  short_summary: string;
}

export function PollBallot({
  poll,
  ideas,
  initialResults,
}: {
  poll: Poll;
  ideas: BallotIdea[];
  initialResults: PollResult[];
}) {
  const [selected, setSelected] = useState("");
  const [results, setResults] = useState(initialResults);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  const status = effectivePollStatus(poll);
  const resultsVisible = poll.results_visibility === "live" || status === "closed";

  async function vote() {
    if (!selected) return;
    setPending(true);
    setMessage("");
    setError(false);
    try {
      const response = await fetch(`/api/v1/polls/${poll.id}/vote`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": crypto.randomUUID(),
        },
        body: JSON.stringify({ ideaId: selected }),
      });
      const body = await response.json();
      if (!response.ok) {
        setError(true);
        setMessage(body.error?.message ?? "Your vote could not be recorded.");
        return;
      }
      setResults((body.data?.results ?? results) as PollResult[]);
      setMessage("Vote recorded. Thank you for participating.");
    } catch {
      setError(true);
      setMessage("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-2xl text-ink">
            {status === "active" ? "Cast your vote" : "Candidates"}
          </h2>
          <span className="text-xs text-muted">{ideas.length} ideas</span>
        </div>
        <Card className="space-y-3 p-5">
          {ideas.length ? (
            ideas.map((idea) => {
              const active = selected === idea.id;
              return (
                <label
                  key={idea.id}
                  className={cn(
                    "flex cursor-pointer gap-3 rounded-md border p-4 transition-colors",
                    active
                      ? "border-brand-500 bg-brand-50"
                      : "border-line hover:border-brand-300 hover:bg-paper/60",
                    status !== "active" && "cursor-default",
                  )}
                >
                  <input
                    type="radio"
                    name="idea"
                    value={idea.id}
                    checked={active}
                    disabled={status !== "active" || pending}
                    onChange={() => setSelected(idea.id)}
                    className="mt-1 h-4 w-4 accent-brand-600"
                  />
                  <span className="min-w-0">
                    <span className="block font-medium text-ink">{idea.app_name}</span>
                    <span className="mt-1 block text-sm leading-6 text-muted">
                      {idea.short_summary}
                    </span>
                  </span>
                </label>
              );
            })
          ) : (
            <p className="text-sm text-muted">No ideas in this poll.</p>
          )}

          {status === "active" && (
            <>
              <Button onClick={vote} disabled={!selected || pending} className="w-full">
                {pending ? "Recording…" : "Submit vote"}
              </Button>
              <p className="text-xs leading-5 text-muted">
                {poll.allow_vote_change
                  ? "You can change your vote while the poll is open."
                  : "One vote per participant. It cannot be changed."}
              </p>
            </>
          )}
          {status === "upcoming" && (
            <p className="text-sm text-muted">
              Voting opens {new Date(poll.starts_at).toLocaleString()}.
            </p>
          )}
          {status === "closed" && (
            <p className="text-sm text-muted">
              Voting closed {new Date(poll.ends_at).toLocaleString()}.
            </p>
          )}
          {message && (
            <p
              role="status"
              aria-live="polite"
              className={cn(
                "rounded-md p-3 text-sm",
                error ? "bg-red-50 text-red-700" : "bg-brand-50 text-brand-800",
              )}
            >
              {message}
            </p>
          )}
        </Card>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-2xl text-ink">Results</h2>
          {resultsVisible && (
            <span className="text-xs text-muted">
              {results.reduce((total, result) => total + Number(result.vote_count), 0)} votes
            </span>
          )}
        </div>
        {resultsVisible && results.length ? (
          <Card className="space-y-5 p-5">
            {results.map((result) => (
              <div key={result.idea_id}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-ink">
                    <Badge className="bg-brand-700 text-white">#{result.rank}</Badge>
                    <span className="truncate">{result.app_name}</span>
                  </span>
                  <span className="shrink-0 text-sm tabular-nums text-muted">
                    {Number(result.percentage)}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-brand-50">
                  <div
                    className="h-full rounded-full bg-brand-600"
                    style={{ width: `${Math.min(100, Number(result.percentage))}%` }}
                  />
                </div>
                <p className="mt-1.5 text-xs tabular-nums text-muted">
                  {Number(result.vote_count)}{" "}
                  {Number(result.vote_count) === 1 ? "vote" : "votes"}
                </p>
              </div>
            ))}
          </Card>
        ) : (
          <Card className="p-8 text-sm leading-6 text-muted">
            {resultsVisible
              ? "No votes have been cast yet. Be the first to weigh in."
              : "Results are published once this poll closes."}
          </Card>
        )}
      </section>
    </div>
  );
}
