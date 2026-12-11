"use client";

import { useEffect, useState } from "react";
import type { Poll, PollStatus } from "@/lib/types";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/field";

type PollRow = Poll & { status?: PollStatus };
type IdeaOption = { id: string; app_name: string };

const isoLocal = (date: Date) => date.toISOString().slice(0, 16);

export function PollManager() {
  const [polls, setPolls] = useState<PollRow[]>([]);
  const [ideas, setIdeas] = useState<IdeaOption[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startsAt, setStartsAt] = useState(isoLocal(new Date()));
  const [endsAt, setEndsAt] = useState(isoLocal(new Date(Date.now() + 7 * 86_400_000)));
  const [visibility, setVisibility] = useState<"live" | "after_close">("after_close");
  const [allowChange, setAllowChange] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const [pollResponse, ideaResponse] = await Promise.all([
        fetch("/api/v1/admin/polls"),
        fetch("/api/v1/admin/submissions?status=approved"),
      ]);
      if (!pollResponse.ok || !ideaResponse.ok) {
        setMessage("Poll data could not be loaded.");
        return;
      }
      const pollBody = await pollResponse.json();
      const ideaBody = await ideaResponse.json();
      setPolls(pollBody.data ?? []);
      setIdeas(
        (ideaBody.data?.items ?? []).map((idea: { id: string; app_name: string }) => ({
          id: idea.id,
          app_name: idea.app_name,
        })),
      );
    } catch {
      setMessage("Network error. Please try again.");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (new Date(endsAt) <= new Date(startsAt)) {
      setMessage("The closing date must be after the opening date.");
      return;
    }
    if (!selected.length) {
      setMessage("Select at least one approved idea.");
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/v1/admin/polls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: description || null,
          starts_at: new Date(startsAt).toISOString(),
          ends_at: new Date(endsAt).toISOString(),
          results_visibility: visibility,
          allow_vote_change: allowChange,
          idea_ids: selected,
        }),
      });
      const body = await response.json();
      if (!response.ok) {
        setMessage(body.error?.message ?? "Poll could not be created.");
        return;
      }
      setTitle("");
      setDescription("");
      setSelected([]);
      setMessage("Poll created.");
      await load();
    } catch {
      setMessage("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <section>
        <h3 className="mb-4 font-serif text-xl text-ink">Scheduled polls</h3>
        {polls.length ? (
          <Card className="divide-y divide-line overflow-hidden">
            {polls.map((poll) => (
              <div key={poll.id} className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-ink">{poll.title}</p>
                  <StatusBadge status={poll.status ?? "closed"} />
                </div>
                <p className="mt-1 text-xs text-muted">
                  {new Date(poll.starts_at).toLocaleString()} – {new Date(poll.ends_at).toLocaleString()}
                </p>
                {poll.description && <p className="mt-2 text-sm text-muted">{poll.description}</p>}
                <p className="mt-2 text-xs text-muted">
                  Results {poll.results_visibility === "live" ? "visible live" : "after close"}
                  {poll.allow_vote_change ? " · vote can be changed" : ""}
                </p>
              </div>
            ))}
          </Card>
        ) : (
          <Card className="border-dashed bg-transparent p-8 text-sm text-muted shadow-none">
            No polls scheduled yet.
          </Card>
        )}
      </section>

      <section>
        <h3 className="mb-4 font-serif text-xl text-ink">Create a poll</h3>
        <Card className="p-5">
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <Label htmlFor="poll-title">Title</Label>
              <Input
                id="poll-title"
                value={title}
                minLength={3}
                maxLength={150}
                required
                onChange={(event) => setTitle(event.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="poll-description">Description</Label>
              <Textarea
                id="poll-description"
                value={description}
                maxLength={2000}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="poll-start">Opens</Label>
                <Input
                  id="poll-start"
                  type="datetime-local"
                  value={startsAt}
                  required
                  onChange={(event) => setStartsAt(event.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="poll-end">Closes</Label>
                <Input
                  id="poll-end"
                  type="datetime-local"
                  value={endsAt}
                  required
                  onChange={(event) => setEndsAt(event.target.value)}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="poll-visibility">Results visibility</Label>
              <Select
                id="poll-visibility"
                value={visibility}
                onChange={(event) => setVisibility(event.target.value as "live" | "after_close")}
              >
                <option value="after_close">After the poll closes</option>
                <option value="live">Live</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="poll-ideas">Approved ideas</Label>
              <Select
                id="poll-ideas"
                multiple
                size={Math.min(Math.max(ideas.length, 3), 6)}
                value={selected}
                onChange={(event) =>
                  setSelected(Array.from(event.target.selectedOptions, (option) => option.value))
                }
              >
                {ideas.map((idea) => (
                  <option key={idea.id} value={idea.id}>
                    {idea.app_name}
                  </option>
                ))}
              </Select>
              <p className="mt-1 text-xs text-muted">Hold Ctrl/Cmd to select several.</p>
            </div>
            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={allowChange}
                onChange={(event) => setAllowChange(event.target.checked)}
                className="h-4 w-4 rounded border-line accent-brand-700"
              />
              Allow participants to change their vote
            </label>
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? "Creating…" : "Create poll"}
            </Button>
            {message && (
              <p role="status" aria-live="polite" className="text-sm text-brand-700">
                {message}
              </p>
            )}
          </form>
        </Card>
      </section>
    </div>
  );
}
