import "server-only";

import { Redis } from "@upstash/redis";

/** ponytail: fixed-window limiter. Upstash when configured; otherwise an
 *  in-memory map that only protects a single instance. Move to a shared store
 *  before running more than one serverless region. */
const memory = new Map<string, { count: number; resetAt: number }>();

const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? Redis.fromEnv()
    : null;

export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  const window = Math.floor(Date.now() / (windowSeconds * 1000));

  if (redis) {
    const bucket = `${process.env.UPSTASH_KEY_PREFIX ?? ""}rl:${key}:${window}`;
    const count = await redis.incr(bucket);
    if (count === 1) await redis.expire(bucket, windowSeconds);
    return count <= limit;
  }

  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || entry.resetAt <= now) {
    memory.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}

/** Best-effort client address from the proxy headers Next exposes. */
export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}
