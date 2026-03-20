import { NextRequest, NextResponse } from 'next/server';
import { getSuppliers, getSupplierProfile } from '@/lib/db';
import { rateLimit, rateLimitHeaders, RATE_LIMITS } from '@/lib/rate-limit';

export async function GET(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'anonymous';
    const rl = rateLimit(`marketplace-suppliers:${ip}`, RATE_LIMITS.general);
    if (!rl.success) {
      return NextResponse.json(
        { error: { code: 'rate_limit_exceeded', message: 'Too many requests' } },
        { status: 429, headers: rateLimitHeaders(rl) }
      );
    }

    const { searchParams } = new URL(req.url);

    // If an id is provided, return a single supplier profile with products and reviews
    const id = searchParams.get('id');
    if (id) {
      const supplier = getSupplierProfile(id);
      if (!supplier) {
        return NextResponse.json(
          { error: { code: 'not_found', message: 'Supplier not found' } },
          { status: 404, headers: rateLimitHeaders(rl) }
        );
      }
      return NextResponse.json({ supplier }, { headers: rateLimitHeaders(rl) });
    }

    const suppliers = getSuppliers({
      search: searchParams.get('search') || undefined,
      category: searchParams.get('category') || undefined,
      state: searchParams.get('state') || undefined,
      verifiedOnly: searchParams.get('verified') === 'true',
      minTrustScore: searchParams.get('minTrustScore') ? Number(searchParams.get('minTrustScore')) : undefined,
      limit: searchParams.get('limit') ? Number(searchParams.get('limit')) : 20,
      offset: searchParams.get('offset') ? Number(searchParams.get('offset')) : 0,
    });

    return NextResponse.json({ suppliers }, { headers: rateLimitHeaders(rl) });
  } catch {
    return NextResponse.json(
      { error: { code: 'internal_error', message: 'Failed to fetch suppliers' } },
      { status: 500 }
    );
  }
}
