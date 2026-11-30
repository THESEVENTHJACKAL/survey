import { describe, expect, it } from "vitest";
import { passwordResetSchema, pollCreateSchema, profileUpdateSchema } from "@/lib/validation/api";
import { registerSchema, signInSchema } from "@/lib/validation/auth";
import { ideaSchema } from "@/lib/validation/idea";
import { voteSchema } from "@/lib/validation/vote";

const validIdea = {
  appName: "StudyBuddy",
  shortSummary: "A focused planner for university revision sessions.",
  categoryId: "11111111-1111-4111-8111-111111111111",
  problem: "Students struggle to coordinate revision across several courses.",
  audience: "Undergraduates taking multiple modules.",
  features: ["Revision planner", "Shared timetable"],
  differentiation: "The plan adapts as deadlines change.",
  platform: "web",
  experience: "simple",
  agreedToGuidelines: true,
};

describe("ideaSchema", () => {
  it("accepts a complete submission", () => {
    expect(ideaSchema.safeParse(validIdea).success).toBe(true);
  });

  it("rejects a short name, invalid category and missing agreement", () => {
    const result = ideaSchema.safeParse({
      ...validIdea,
      appName: "A",
      categoryId: "not-a-uuid",
      agreedToGuidelines: false,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((issue) => issue.path[0]);
      expect(fields).toEqual(expect.arrayContaining(["appName", "categoryId", "agreedToGuidelines"]));
    }
  });

  it("rejects more than five features", () => {
    const result = ideaSchema.safeParse({
      ...validIdea,
      features: ["a", "b", "c", "d", "e", "f"],
    });
    expect(result.success).toBe(false);
  });
});

describe("voteSchema", () => {
  it("accepts a body containing only the idea id", () => {
    expect(voteSchema.safeParse({ ideaId: validIdea.categoryId }).success).toBe(true);
  });

  it("rejects a non-uuid idea id", () => {
    expect(voteSchema.safeParse({ ideaId: "abc" }).success).toBe(false);
  });
});

describe("auth schemas", () => {
  it("requires a verified-email-ready registration payload", () => {
    expect(
      registerSchema.safeParse({
        fullName: "Ada Lovelace",
        email: "ada@example.com",
        password: "long-enough",
        country: "United Kingdom",
      }).success,
    ).toBe(true);
    expect(registerSchema.safeParse({ ...validIdea, email: "bad", password: "short" }).success).toBe(false);
  });

  it("validates sign-in and password reset emails", () => {
    expect(signInSchema.safeParse({ email: "ada@example.com", password: "x" }).success).toBe(true);
    expect(passwordResetSchema.safeParse({ email: "not-an-email" }).success).toBe(false);
  });
});

describe("profileUpdateSchema", () => {
  it("accepts a consent timestamp and nullable identifiers", () => {
    expect(
      profileUpdateSchema.safeParse({
        display_name: "Ada",
        identification_type: null,
        identification_number: null,
        identification_consent_at: "2026-11-30T00:00:00.000Z",
      }).success,
    ).toBe(true);
  });

  it("rejects an invalid consent timestamp", () => {
    expect(profileUpdateSchema.safeParse({ identification_consent_at: "yesterday" }).success).toBe(false);
  });
});

describe("pollCreateSchema", () => {
  it("rejects a closing date before the opening date", () => {
    const result = pollCreateSchema.safeParse({
      title: "Best study app",
      starts_at: "2026-12-02T00:00:00.000Z",
      ends_at: "2026-12-01T00:00:00.000Z",
      results_visibility: "after_close",
      allow_vote_change: false,
      idea_ids: [validIdea.categoryId],
    });
    expect(result.success).toBe(false);
  });
});
