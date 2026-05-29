// In-memory rate limiter with Vercel KV / Redis REST fallback for Next.js API routes
const store = new Map();

const kvUrl = process.env.KV_REST_API_URL;
const kvToken = process.env.KV_REST_API_TOKEN;

/**
 * @param {string} key - Unique key (e.g., IP address)
 * @param {number} limit - Max requests allowed in the window
 * @param {number} windowMs - Window size in milliseconds
 * @returns {Promise<boolean>} true if request should be blocked
 */
export async function isRateLimited(key, limit = 10, windowMs = 60_000) {
  if (kvUrl && kvToken) {
    try {
      const redisKey = `ratelimit:${key}`;
      const response = await fetch(`${kvUrl}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${kvToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify([
          ['INCR', redisKey],
          ['TTL', redisKey]
        ]),
        // Prevent hanging on KV requests
        signal: AbortSignal.timeout(2000)
      });
      
      if (response.ok) {
        const results = await response.json();
        const count = results[0]?.result;
        const ttl = results[1]?.result;
        
        if (count === 1 || ttl === -1) {
          const expireSec = Math.max(1, Math.ceil(windowMs / 1000));
          await fetch(`${kvUrl}/EXPIRE/${redisKey}/${expireSec}`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${kvToken}` },
            signal: AbortSignal.timeout(1500)
          });
        }
        
        return count > limit;
      }
    } catch (err) {
      console.error('KV Rate limiter error, falling back to local memory:', err);
    }
  }

  // Fallback to in-memory map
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
