import { afterEach, describe, expect, it, vi } from "vitest";
import { rateLimit } from "@/lib/api/rate-limit";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("rateLimit", () => {
  it("limits per process when no shared store is configured", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");

    const key = `local-${crypto.randomUUID()}`;
    expect((await rateLimit(key, 2, 60_000)).allowed).toBe(true);
    expect((await rateLimit(key, 2, 60_000)).allowed).toBe(true);
    const third = await rateLimit(key, 2, 60_000);
    expect(third).toEqual({ allowed: false, remaining: 0 });
  });

  it("shares counters through Upstash when configured", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io/");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "secret-token");

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [{ result: 1 }, { result: 1 }],
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [{ result: 3 }, { result: 0 }],
      });
    vi.stubGlobal("fetch", fetchMock);

    expect(await rateLimit("shared-key", 2, 60_000)).toEqual({ allowed: true, remaining: 1 });
    expect(await rateLimit("shared-key", 2, 60_000)).toEqual({ allowed: false, remaining: 0 });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://example.upstash.io/pipeline");
    expect(init.headers.Authorization).toBe("Bearer secret-token");
    expect(JSON.parse(init.body)).toEqual([
      ["INCR", "appvision:rl:shared-key"],
      ["EXPIRE", "appvision:rl:shared-key", 60, "NX"],
    ]);
  });

  it("falls back to local limiting when the shared store is unavailable", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "secret-token");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    const key = `fallback-${crypto.randomUUID()}`;
    expect((await rateLimit(key, 1, 60_000)).allowed).toBe(true);
    expect((await rateLimit(key, 1, 60_000)).allowed).toBe(false);
  });
});
