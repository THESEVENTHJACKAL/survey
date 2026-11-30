/** Pure helpers shared by API results and unit tests. */

export function calculatePercentages(counts: Record<string, number>): Record<string, number> {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

  return Object.fromEntries(
    Object.entries(counts).map(([id, count]) => [
      id,
      total === 0 ? 0 : Math.round((count / total) * 1000) / 10,
    ]),
  );
}

export function rankByVotes<T extends { voteCount: number }>(items: T[]): (T & { rank: number })[] {
  let rank = 0;
  let previous = Number.POSITIVE_INFINITY;

  return [...items]
    .sort((a, b) => b.voteCount - a.voteCount)
    .map((item, index) => {
      if (item.voteCount !== previous) {
        rank = index + 1;
        previous = item.voteCount;
      }
      return { ...item, rank };
    });
}
