/**
 * Database-backed rate limiter for API routes.
 * Uses SQLite instead of in-memory store so limits persist across restarts
 * and work correctly in multi-process deployments.
 */

import getDb from './db';

interface RateLimitConfig {
  windowMs: number;  // Time window in milliseconds
  max: number;       // Max requests per window
}

interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

// Ensure rate_limit table exists (created lazily)
let tableCreated = false;
function ensureTable() {
  if (tableCreated) return;
  const db = getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS rate_limits (
      key TEXT PRIMARY KEY,
      count INTEGER NOT NULL DEFAULT 0,
      reset_at INTEGER NOT NULL
    )
  `);
  tableCreated = true;
}

export function rateLimit(key: string, config: RateLimitConfig): RateLimitResult {
  ensureTable();
  const db = getDb();
  const now = Date.now();

  // Use a transaction for atomicity
  const result = db.transaction(() => {
    const entry = db.prepare('SELECT count, reset_at FROM rate_limits WHERE key = ?').get(key) as {
      count: number; reset_at: number;
    } | undefined;

    if (!entry || now > entry.reset_at) {
      // First request or window expired — reset
      const resetAt = now + config.windowMs;
      db.prepare('INSERT OR REPLACE INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?)').run(key, resetAt);
      return { success: true, limit: config.max, remaining: config.max - 1, resetAt };
    }

    if (entry.count >= config.max) {
      return { success: false, limit: config.max, remaining: 0, resetAt: entry.reset_at };
    }

    db.prepare('UPDATE rate_limits SET count = count + 1 WHERE key = ?').run(key);
    return { success: true, limit: config.max, remaining: config.max - entry.count - 1, resetAt: entry.reset_at };
  })();

  return result;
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
  auth: { windowMs: 60 * 1000, max: 5 },         // 5 per minute for auth endpoints
  tools: { windowMs: 60 * 1000, max: 30 },        // 30 per minute for tool queries
  chat: { windowMs: 60 * 1000, max: 20 },         // 20 per minute for chat
  marketplace: { windowMs: 60 * 1000, max: 10 },   // 10 per minute for marketplace writes
  general: { windowMs: 60 * 1000, max: 60 },      // 60 per minute general
} as const;

// Periodic cleanup of expired entries (run every 10 minutes)
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    try {
      ensureTable();
      const db = getDb();
      db.prepare('DELETE FROM rate_limits WHERE reset_at < ?').run(Date.now());
    } catch { /* ignore cleanup errors */ }
  }, 10 * 60 * 1000);
}
