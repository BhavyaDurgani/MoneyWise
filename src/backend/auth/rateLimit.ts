interface Bucket {
  timestamps: number[];
}

const MAX_BUCKETS = 2000;
const buckets = new Map<string, Bucket>();

/**
 * Extracts a best-effort client identifier from standard proxy headers.
 */
export function getClientIp(headers: Headers | Record<string, string | string[] | undefined>): string {
  const get = (name: string): string | undefined => {
    if (headers instanceof Headers) return headers.get(name) ?? undefined;
    const raw = headers[name] ?? headers[name.toLowerCase()];
    return Array.isArray(raw) ? raw[0] : raw;
  };

  const forwarded = get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return get("x-real-ip")?.trim() || "unknown";
}

/**
 * In-memory sliding-window rate limiter intended for single-node/dev protection
 * against brute-force and bcrypt DoS on auth endpoints.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;

  if (buckets.size > MAX_BUCKETS) {
    for (const [k, b] of buckets.entries()) {
      const fresh = b.timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) buckets.delete(k);
      else b.timestamps = fresh;
    }
  }

  const bucket = buckets.get(key) ?? { timestamps: [] };
  const recent = bucket.timestamps.filter((t) => t > cutoff);

  if (recent.length >= limit) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    bucket.timestamps = recent;
    buckets.set(key, bucket);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  bucket.timestamps = recent;
  buckets.set(key, bucket);
  return { allowed: true, retryAfterSec: 0 };
}
