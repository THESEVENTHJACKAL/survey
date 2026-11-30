import { describe, expect, it } from "vitest";
import { effectivePollStatus } from "@/lib/data/poll-status";

const poll = {
  starts_at: "2026-12-01T00:00:00.000Z",
  ends_at: "2026-12-02T00:00:00.000Z",
  force_closed_at: null,
};

describe("effectivePollStatus", () => {
  it("is upcoming before the start date", () => {
    expect(effectivePollStatus(poll, Date.parse("2026-11-30T00:00:00.000Z"))).toBe("upcoming");
  });

  it("is active inside the window", () => {
    expect(effectivePollStatus(poll, Date.parse("2026-12-01T12:00:00.000Z"))).toBe("active");
  });

  it("is closed after the end date", () => {
    expect(effectivePollStatus(poll, Date.parse("2026-12-03T00:00:00.000Z"))).toBe("closed");
  });

  it("honours a forced close", () => {
    expect(
      effectivePollStatus(
        { ...poll, force_closed_at: "2026-12-01T06:00:00.000Z" },
        Date.parse("2026-12-01T12:00:00.000Z"),
      ),
    ).toBe("closed");
  });
});
