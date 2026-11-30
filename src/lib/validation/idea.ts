import { z } from "zod";

/** Single schema split across the five steps of the submission wizard. */
export const ideaSchema = z.object({
  appName: z.string().min(2).max(80),
  shortSummary: z.string().min(10).max(160),
  categoryId: z.string().uuid(),
  problem: z.string().min(20),
  audience: z.string().min(10),
  currentAlternatives: z.string().max(1000).optional(),
  features: z.array(z.string().min(2)).min(1).max(5),
  differentiation: z.string().min(10),
  exampleApp: z.string().max(120).optional(),
  platform: z.enum(["web", "android", "ios", "desktop", "multiple"]),
  experience: z.enum(["simple", "professional", "modern", "customisable", "other"]),
  accessibilityNotes: z.string().max(1000).optional(),
  agreedToGuidelines: z.literal(true),
});

export type IdeaInput = z.infer<typeof ideaSchema>;

export const stepFields = [
  ["appName", "shortSummary", "categoryId"],
  ["problem", "audience", "currentAlternatives"],
  ["features", "differentiation", "exampleApp"],
  ["platform", "experience", "accessibilityNotes"],
  ["agreedToGuidelines"],
] as const satisfies readonly (readonly (keyof IdeaInput)[])[];
