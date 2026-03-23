/**
 * Rate limiter for API routes.
 * Primary: in-memory store (always works, fast, no DB dependency).
 * No SQLite dependency — avoids crashes when DB is unavailable on Render.
 */

interface RateLimitConfig {
  windowMs: number;  // Time window in milliseconds
  max: number;       // Max requests per window
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

// In-memory store: key → { count, resetAt }
const store = new Map<string, { count: number; resetAt: number }>();

// Cleanup expired entries every 10 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
      if (now > entry.resetAt) store.delete(key);
    }
  }, 10 * 60 * 1000);
}

export function rateLimit(key: string, config: RateLimitConfig): RateLimitResult {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    // First request or window expired — reset
    const resetAt = now + config.windowMs;
    store.set(key, { count: 1, resetAt });
    return { success: true, limit: config.max, remaining: config.max - 1, resetAt };
  }

  if (entry.count >= config.max) {
    return { success: false, limit: config.max, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count += 1;
  return {
    success: true,
    limit: config.max,
    remaining: config.max - entry.count,
    resetAt: entry.resetAt,
  };
}

export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    'X-RateLimit-Limit': String(result.limit),
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': String(Math.ceil(result.resetAt / 1000)),
  };
}

// Preset configurations
export const RATE_LIMITS = {
  auth:        { windowMs: 60 * 1000, max: 5  },   // 5 per minute for auth endpoints
  tools:       { windowMs: 60 * 1000, max: 30 },   // 30 per minute for tool queries
  chat:        { windowMs: 60 * 1000, max: 20 },   // 20 per minute for chat
  marketplace: { windowMs: 60 * 1000, max: 10 },   // 10 per minute for marketplace writes
  general:     { windowMs: 60 * 1000, max: 60 },   // 60 per minute general
} as const;
