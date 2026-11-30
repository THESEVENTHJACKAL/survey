type Bucket = { count: number; resetAt: number };
export type RateLimitResult = { allowed: boolean; remaining: number };

const buckets = new Map<string, Bucket>();
const KEY_PREFIX = "appvision:rl:";

function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

/**
 * Per-instance fallback. Used only in development or when the shared store is
 * unavailable, so a Redis outage degrades rather than removes rate limiting.
 */
function localRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }

  if (bucket.count >= limit) return { allowed: false, remaining: 0 };

  bucket.count += 1;
  return { allowed: true, remaining: limit - bucket.count };
}

/**
 * Shared fixed-window limiter backed by Upstash Redis REST. `INCR` plus
 * `EXPIRE … NX` runs as one server-side pipeline, so concurrent requests in
 * different serverless instances share a single counter and TTL.
 */
export async function rateLimit(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
  const config = redisConfig();
  if (!config) return localRateLimit(key, limit, windowMs);

  const redisKey = `${KEY_PREFIX}${key}`;
  const seconds = Math.max(1, Math.ceil(windowMs / 1000));

  try {
    const response = await fetch(`${config.url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", redisKey],
        ["EXPIRE", redisKey, seconds, "NX"],
      ]),
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });

    if (!response.ok) throw new Error(`Redis responded ${response.status}`);

    const payload = await response.json();
    const entries = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.result)
        ? payload.result
        : [payload];
    const raw = entries[0]?.result ?? entries[0];
    const count = Number(raw);
    if (!Number.isFinite(count)) throw new Error("Redis returned an invalid counter");

    return {
      allowed: count <= limit,
      remaining: Math.max(0, limit - count),
    };
  } catch {
    // Degraded mode: still limit per instance instead of allowing unlimited traffic.
    console.warn("Shared rate limiter unavailable; using local fallback.");
    return localRateLimit(key, limit, windowMs);
  }
}
