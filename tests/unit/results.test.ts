import { describe, expect, it } from "vitest";
import { calculatePercentages, rankByVotes } from "@/lib/results";

describe("calculatePercentages", () => {
  it("returns 0% for every idea when there are no votes", () => {
    expect(calculatePercentages({ a: 0, b: 0 })).toEqual({ a: 0, b: 0 });
  });

  it("calculates shares of valid votes", () => {
    expect(calculatePercentages({ a: 3, b: 1 })).toEqual({ a: 75, b: 25 });
  });
});

describe("rankByVotes", () => {
  it("gives tied ideas the same rank", () => {
    const ranked = rankByVotes([
      { id: "a", voteCount: 2 },
      { id: "b", voteCount: 5 },
      { id: "c", voteCount: 5 },
      { id: "d", voteCount: 1 },
    ]);

    expect(ranked.map((item) => [item.id, item.rank])).toEqual([
      ["b", 1],
      ["c", 1],
      ["a", 3],
      ["d", 4],
    ]);
  });
});
