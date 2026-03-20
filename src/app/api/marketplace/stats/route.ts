import { NextRequest, NextResponse } from 'next/server';
import { getMarketplaceStats } from '@/lib/db';
import { rateLimit, rateLimitHeaders, RATE_LIMITS } from '@/lib/rate-limit';

export async function GET(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'anonymous';
    const rl = rateLimit(`marketplace-stats:${ip}`, RATE_LIMITS.general);
    if (!rl.success) {
      return NextResponse.json(
        { error: { code: 'rate_limit_exceeded', message: 'Too many requests' } },
        { status: 429, headers: rateLimitHeaders(rl) }
      );
    }

    const stats = getMarketplaceStats();
    return NextResponse.json({ stats }, { headers: rateLimitHeaders(rl) });
  } catch {
    return NextResponse.json(
      { error: { code: 'internal_error', message: 'Failed to fetch marketplace stats' } },
      { status: 500 }
    );
  }
}
