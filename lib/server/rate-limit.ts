const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 20;
/** Past this many visitors, clear out the ones who have gone quiet. */
const CLEANUP_THRESHOLD = 1_000;

/**
 * When each IP address made its recent requests.
 *
 * This lives in the memory of one server process, so it resets on restart, and
 * on serverless hosting each instance keeps its own count. That slows down
 * casual abuse. A strict limit would need a shared store such as Redis.
 */
const requestTimes = new Map<string, number[]>();

type RateLimitResult =
  { allowed: true } | { allowed: false; retryAfterSeconds: number };

/**
 * Sliding window: at most MAX_REQUESTS in any WINDOW_MS period. A counter that
 * resets on the clock would allow a double burst on either side of the reset.
 */
export function checkRateLimit(ip: string, now = Date.now()): RateLimitResult {
  if (requestTimes.size > CLEANUP_THRESHOLD) removeExpired(now);

  const recent = (requestTimes.get(ip) ?? []).filter(
    (time) => now - time < WINDOW_MS,
  );

  if (recent.length >= MAX_REQUESTS) {
    // A place opens up when the oldest request leaves the window.
    const retryAfterSeconds = Math.ceil((recent[0] + WINDOW_MS - now) / 1000);
    return { allowed: false, retryAfterSeconds };
  }

  requestTimes.set(ip, [...recent, now]);
  return { allowed: true };
}

function removeExpired(now: number) {
  for (const [ip, times] of requestTimes) {
    if (times.every((time) => now - time >= WINDOW_MS)) requestTimes.delete(ip);
  }
}

/**
 * The visitor's IP, as reported by the proxy in front of the app.
 *
 * Vercel overwrites this header, so visitors can't fake it there. On a host that
 * doesn't, they could, and the limit would be easy to dodge. Locally there may
 * be no proxy, so everyone shares one entry.
 */
export function getClientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}
