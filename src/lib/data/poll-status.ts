import type { Poll, PollStatus } from "@/lib/types";

/** Mirrors public.poll_status() so the UI and API agree on effective status. */
export function effectivePollStatus(
  poll: Pick<Poll, "starts_at" | "ends_at" | "force_closed_at">,
  now = Date.now(),
): PollStatus {
  if (poll.force_closed_at) return "closed";
  if (now < new Date(poll.starts_at).getTime()) return "upcoming";
  if (now >= new Date(poll.ends_at).getTime()) return "closed";
  return "active";
}
