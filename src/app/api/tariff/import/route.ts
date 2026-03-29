import { NextRequest, NextResponse } from 'next/server';
import { rateLimit, rateLimitHeaders, RATE_LIMITS } from '@/lib/rate-limit';
import { getImportDuty } from '@/lib/tariff-icegate';

/**
 * GET /api/tariff/import?hs={hsCode}
 *
 * Returns Indian import duty from ICEGATE for the given HS code.
 */
export async function GET(req: NextRequest) {
  const start = Date.now();
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';

  // Rate limiting
  const rl = rateLimit(`tariff:${ip}`, RATE_LIMITS.tools);
  if (!rl.success) {
    return NextResponse.json(
      { success: false, error: 'Rate limit exceeded. Max 30 requests per minute.' },
      { status: 429, headers: rateLimitHeaders(rl) }
    );
  }

  // Parse and validate HS code
  const hsCode = req.nextUrl.searchParams.get('hs');
  if (!hsCode) {
    return NextResponse.json(
      { success: false, error: 'Missing required parameter: hs (HS code)' },
      { status: 400 }
    );
  }

  const cleaned = hsCode.replace(/[^0-9]/g, '');
  if (cleaned.length < 2 || cleaned.length > 8 || !/^\d+$/.test(cleaned)) {
    return NextResponse.json(
      { success: false, error: `Invalid HS code: "${hsCode}". Must be 2-8 numeric digits.` },
      { status: 400 }
    );
  }

  try {
    const data = await getImportDuty(cleaned);
    const elapsed = Date.now() - start;
    console.log(`[Tariff/Import] HS ${cleaned} → ${elapsed}ms`);

    if (!data) {
      return NextResponse.json({
        success: false,
        error: `No import duty data found for HS code ${cleaned}`,
        dataNote: 'The HS code may not be valid or duty data is unavailable. Try a broader HS code (first 4 or 6 digits).',
      }, { status: 404, headers: rateLimitHeaders(rl) });
    }

    return NextResponse.json({
      success: true,
      data,
      responseTimeMs: elapsed,
    }, { headers: rateLimitHeaders(rl) });
  } catch (err) {
    console.error('[Tariff/Import] Error:', (err as Error).message);
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500, headers: rateLimitHeaders(rl) }
    );
  }
}
