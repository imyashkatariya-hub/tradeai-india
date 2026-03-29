import { NextRequest, NextResponse } from 'next/server';
import { rateLimit, rateLimitHeaders, RATE_LIMITS } from '@/lib/rate-limit';
import { getCompleteDutyProfile, validateCountry, validateHsCode, COUNTRY_CODES } from '@/lib/tariff-service';

/**
 * GET /api/tariff/full?hs={hsCode}&country={countryCode}
 *
 * Returns complete duty profile — both Indian import duty AND destination country's export tariff.
 * Used by the Landed Cost Calculator.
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

  // Parse params
  const hsCode = req.nextUrl.searchParams.get('hs');
  const country = req.nextUrl.searchParams.get('country');

  // Validate HS code
  if (!hsCode) {
    return NextResponse.json(
      { success: false, error: 'Missing required parameter: hs (HS code)' },
      { status: 400 }
    );
  }

  const validHs = validateHsCode(hsCode);
  if (!validHs) {
    return NextResponse.json(
      { success: false, error: `Invalid HS code: "${hsCode}". Must be 2-8 numeric digits.` },
      { status: 400 }
    );
  }

  // Validate country
  if (!country) {
    return NextResponse.json(
      { success: false, error: `Missing required parameter: country. Supported: ${Object.keys(COUNTRY_CODES).join(', ')}` },
      { status: 400 }
    );
  }

  const resolved = validateCountry(country);
  if (!resolved) {
    return NextResponse.json(
      { success: false, error: `Unknown country: "${country}". Supported: ${Object.keys(COUNTRY_CODES).join(', ')}` },
      { status: 400 }
    );
  }

  try {
    const data = await getCompleteDutyProfile(validHs, country);
    const elapsed = Date.now() - start;
    console.log(`[Tariff/Full] HS ${validHs}, ${resolved.name} → ${elapsed}ms`);

    return NextResponse.json({
      success: true,
      data,
      responseTimeMs: elapsed,
    }, { headers: rateLimitHeaders(rl) });
  } catch (err) {
    console.error('[Tariff/Full] Error:', (err as Error).message);
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500, headers: rateLimitHeaders(rl) }
    );
  }
}
