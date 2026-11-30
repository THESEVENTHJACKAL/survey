import { z } from "zod";

export const passwordResetSchema = z.object({ email: z.string().email() });
export const updatePasswordSchema = z.object({ password: z.string().min(8).max(128) });

export const profileUpdateSchema = z.object({
  full_name: z.string().min(2).max(100).optional(),
  display_name: z.string().max(60).nullable().optional(),
  country: z.string().min(2).max(100).optional(),
  phone_number: z.string().max(30).nullable().optional(),
  identification_type: z.string().max(40).nullable().optional(),
  identification_number: z.string().max(120).nullable().optional(),
  identification_consent_at: z.string().datetime().nullable().optional(),
});

export const reportSchema = z.object({
  reason: z.enum(["spam", "duplicate", "abusive", "misleading", "other"]),
  details: z.string().max(1000).optional(),
});

export const decisionSchema = z.object({
  decision: z.enum(["approve", "reject", "archive"]),
  note: z.string().max(2000).optional(),
  reason: z.string().max(500).optional(),
});

export const reportResolveSchema = z.object({
  status: z.enum(["resolved", "dismissed"]),
  note: z.string().max(2000).optional(),
});

export const categorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(2).max(60),
  description: z.string().max(500).nullable().optional(),
  is_active: z.boolean().optional(),
});

export const pollCreateSchema = z
  .object({
    title: z.string().min(3).max(150),
    description: z.string().max(2000).nullable().optional(),
    starts_at: z.string().datetime(),
    ends_at: z.string().datetime(),
    results_visibility: z.enum(["live", "after_close"]),
    allow_vote_change: z.boolean(),
    idea_ids: z.array(z.string().uuid()).min(1).max(100),
  })
  .refine((value) => new Date(value.ends_at) > new Date(value.starts_at), {
    message: "The closing date must be after the opening date.",
    path: ["ends_at"],
  });
