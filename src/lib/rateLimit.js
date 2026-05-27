// In-memory rate limiter for Next.js API routes
// Resets on cold start but good enough for serverless abuse prevention

const store = new Map();

/**
 * @param {string} key - Unique key (e.g., IP address)
 * @param {number} limit - Max requests allowed in the window
 * @param {number} windowMs - Window size in milliseconds
 * @returns {boolean} true if request should be blocked
 */
export function isRateLimited(key, limit = 10, windowMs = 60_000) {
  const now = Date.now();
  const record = store.get(key);

  if (!record || now - record.windowStart > windowMs) {
    store.set(key, { windowStart: now, count: 1 });
    return false;
  }

  record.count++;
  if (record.count > limit) return true;
  return false;
}

/**
 * Extract best available IP from Next.js request headers.
 * Prefers x-forwarded-for (set by Vercel), falls back to 'unknown'.
 */
export function getClientIp(request) {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}
