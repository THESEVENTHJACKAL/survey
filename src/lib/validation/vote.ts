import { z } from "zod";

/** The idempotency key travels in the Idempotency-Key header, not the body. */
export const voteSchema = z.object({
  ideaId: z.string().uuid(),
});

export type VoteInput = z.infer<typeof voteSchema>;
