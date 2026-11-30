"use client";

import { useState } from "react";
import type { Poll, PollResult } from "@/lib/types";
import { effectivePollStatus } from "@/lib/data/poll-status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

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
      setMessage("Vote recorded.");
    } catch {
      setError(true);
      setMessage("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          {status === "active" ? "Cast your vote" : "Candidates"}
        </h2>
        <Card className="space-y-3 p-5">
          {ideas.length ? (
            ideas.map((idea) => (
              <label
                key={idea.id}
                className={`flex cursor-pointer gap-3 rounded-lg border p-4 transition-colors ${
                  selected === idea.id ? "border-brand-500 bg-brand-50" : "border-slate-200"
                } ${status !== "active" ? "cursor-default" : ""}`}
              >
                <input
                  type="radio"
                  name="idea"
                  value={idea.id}
                  checked={selected === idea.id}
                  disabled={status !== "active" || pending}
                  onChange={() => setSelected(idea.id)}
                  className="mt-1 h-4 w-4 accent-brand-600"
                />
                <span>
                  <span className="block font-medium text-slate-900">{idea.app_name}</span>
                  <span className="mt-1 block text-sm text-slate-600">{idea.short_summary}</span>
                </span>
              </label>
            ))
          ) : (
            <p className="text-sm text-slate-500">No ideas in this poll.</p>
          )}
          {status === "active" && (
            <>
              <Button onClick={vote} disabled={!selected || pending} className="w-full">
                {pending ? "Recording…" : "Submit vote"}
              </Button>
              <p className="text-xs text-slate-400">
                {poll.allow_vote_change
                  ? "You can change your vote while the poll is open."
                  : "One vote per participant. It cannot be changed."}
              </p>
            </>
          )}
          {status === "upcoming" && (
            <p className="text-sm text-slate-500">
              Voting opens {new Date(poll.starts_at).toLocaleString()}.
            </p>
          )}
          {status === "closed" && (
            <p className="text-sm text-slate-500">Voting closed {new Date(poll.ends_at).toLocaleString()}.</p>
          )}
          {message && (
            <p className={`text-sm ${error ? "text-red-600" : "text-brand-700"}`}>{message}</p>
          )}
        </Card>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Results</h2>
        {resultsVisible && results.length ? (
          <Card className="divide-y divide-slate-100 p-5">
            {results.map((result) => (
              <div key={result.idea_id} className="py-3 first:pt-0 last:pb-0">
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-slate-800">{result.app_name}</span>
                  <span className="flex items-center gap-2">
                    <Badge className="bg-brand-50 text-brand-700">#{result.rank}</Badge>
                    <span className="text-sm text-slate-600">{Number(result.percentage)}%</span>
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-brand-500"
                    style={{ width: `${Math.min(100, Number(result.percentage))}%` }}
                  />
                </div>
                <p className="mt-1 text-xs text-slate-400">{Number(result.vote_count)} votes</p>
              </div>
            ))}
          </Card>
        ) : (
          <Card className="p-8 text-sm text-slate-500">
            {resultsVisible
              ? "No votes have been cast yet."
              : "Results are published once this poll closes."}
          </Card>
        )}
      </section>
    </div>
  );
}
