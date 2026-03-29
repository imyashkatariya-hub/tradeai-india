import { NextRequest, NextResponse } from 'next/server';
import { rateLimit, rateLimitHeaders, RATE_LIMITS } from '@/lib/rate-limit';
import { getTariffAcrossMarkets, validateCountry, validateHsCode, COUNTRY_CODES } from '@/lib/tariff-wits';

/**
 * GET /api/tariff/compare?hs={hsCode}&countries={USA,UAE,UK}&year={year}
 *
 * Returns tariff comparison across multiple destination countries (WITS parallel calls).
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
  const countriesParam = req.nextUrl.searchParams.get('countries');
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

  // Validate countries
  if (!countriesParam) {
    return NextResponse.json(
      { success: false, error: `Missing required parameter: countries (comma-separated). Supported: ${Object.keys(COUNTRY_CODES).join(', ')}` },
      { status: 400 }
    );
  }

  const countries = countriesParam.split(',').map(c => c.trim()).filter(Boolean);
  if (countries.length === 0) {
    return NextResponse.json(
      { success: false, error: 'At least one country is required.' },
      { status: 400 }
    );
  }

  if (countries.length > 20) {
    return NextResponse.json(
      { success: false, error: 'Maximum 20 countries per comparison request.' },
      { status: 400 }
    );
  }

  // Validate each country
  const invalidCountries = countries.filter(c => !validateCountry(c));
  if (invalidCountries.length > 0) {
    return NextResponse.json(
      { success: false, error: `Unknown countries: ${invalidCountries.join(', ')}. Supported: ${Object.keys(COUNTRY_CODES).join(', ')}` },
      { status: 400 }
    );
  }

  // Validate year
  let year: number | undefined;
  if (yearParam) {
    year = parseInt(yearParam, 10);
    if (isNaN(year) || year < 2000 || year > new Date().getFullYear()) {
      return NextResponse.json(
        { success: false, error: `Invalid year: "${yearParam}".` },
        { status: 400 }
      );
    }
  }

  try {
    const results = await getTariffAcrossMarkets(validHs, countries, year);
    const elapsed = Date.now() - start;
    console.log(`[Tariff/Compare] HS ${validHs}, ${countries.length} countries → ${elapsed}ms`);

    // Sort by applied rate (lowest first) for easy comparison
    const sorted = [...results].sort((a, b) => {
      const rateA = a.result?.appliedRate ?? a.result?.mfnRate ?? Infinity;
      const rateB = b.result?.appliedRate ?? b.result?.mfnRate ?? Infinity;
      return rateA - rateB;
    });

    return NextResponse.json({
      success: true,
      data: {
        hsCode: validHs,
        countriesQueried: countries.length,
        countriesWithData: results.filter(r => r.result !== null).length,
        results: sorted,
        bestMarket: sorted[0]?.result ? {
          country: sorted[0].country,
          appliedRate: sorted[0].result.appliedRate,
          mfnRate: sorted[0].result.mfnRate,
        } : null,
        dataNote: `Tariff comparison from WITS/UNCTAD-TRAINS. Rates shown are weighted average applied tariffs. Verify current rates with official sources.`,
      },
      responseTimeMs: elapsed,
    }, { headers: rateLimitHeaders(rl) });
  } catch (err) {
    console.error('[Tariff/Compare] Error:', (err as Error).message);
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500, headers: rateLimitHeaders(rl) }
    );
  }
}
