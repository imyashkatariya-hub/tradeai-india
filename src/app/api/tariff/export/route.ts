import { NextRequest, NextResponse } from 'next/server';
import { rateLimit, rateLimitHeaders, RATE_LIMITS } from '@/lib/rate-limit';
import { getTariffRateCached, validateCountry, validateHsCode, COUNTRY_CODES } from '@/lib/tariff-wits';

/**
 * GET /api/tariff/export?hs={hsCode}&country={countryCode}&year={year}
 *
 * Returns tariff the destination country charges on Indian exports (WITS).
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
  const yearParam = req.nextUrl.searchParams.get('year');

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
      { success: false, error: `Unknown country: "${country}". Supported codes: ${Object.keys(COUNTRY_CODES).join(', ')}` },
      { status: 400 }
    );
  }

  // Validate year
  let year: number | undefined;
  if (yearParam) {
    year = parseInt(yearParam, 10);
    if (isNaN(year) || year < 2000 || year > new Date().getFullYear()) {
      return NextResponse.json(
        { success: false, error: `Invalid year: "${yearParam}". Must be 2000-${new Date().getFullYear()}.` },
        { status: 400 }
      );
    }
  }

  try {
    const data = await getTariffRateCached(validHs, country, year);
    const elapsed = Date.now() - start;
    console.log(`[Tariff/Export] HS ${validHs}, ${resolved.name} → ${elapsed}ms`);

    if (!data) {
      return NextResponse.json({
        success: false,
        error: `No tariff data found for HS ${validHs} in ${resolved.name}`,
        dataNote: `WITS may not have data for this HS code/country/year combination. Try a broader HS code (first 4 digits) or a different year.`,
      }, { status: 404, headers: rateLimitHeaders(rl) });
    }

    return NextResponse.json({
      success: true,
      data,
      responseTimeMs: elapsed,
    }, { headers: rateLimitHeaders(rl) });
  } catch (err) {
    console.error('[Tariff/Export] Error:', (err as Error).message);
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500, headers: rateLimitHeaders(rl) }
    );
  }
}
