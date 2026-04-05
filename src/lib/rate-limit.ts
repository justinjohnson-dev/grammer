/**
 * Simple in-memory rate limiter using a sliding window.
 * Not suitable for distributed deployments — use Redis-backed
 * rate limiting (e.g. @upstash/ratelimit) for production at scale.
 */

interface RateLimitOptions {
  /** Time window in milliseconds */
  windowMs: number;
  /** Max requests per window */
  max: number;
}

interface ClientRecord {
  timestamps: number[];
}

export function rateLimit({ windowMs, max }: RateLimitOptions) {
  const clients = new Map<string, ClientRecord>();

  // Periodically clean up stale entries to prevent memory leaks
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of clients) {
      record.timestamps = record.timestamps.filter((t) => now - t < windowMs);
      if (record.timestamps.length === 0) {
        clients.delete(key);
      }
    }
  }, windowMs * 2).unref();

  return {
    /** Returns true if the request is allowed, false if rate limited. */
    check(key: string): boolean {
      const now = Date.now();
      let record = clients.get(key);
      if (!record) {
        record = { timestamps: [] };
        clients.set(key, record);
      }

      // Remove timestamps outside the window
      record.timestamps = record.timestamps.filter((t) => now - t < windowMs);

      if (record.timestamps.length >= max) {
        return false;
      }

      record.timestamps.push(now);
      return true;
    },
  };
}
