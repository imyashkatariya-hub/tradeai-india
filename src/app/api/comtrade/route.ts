import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getAvailableYears } from './available-years/route';

const BASE = 'https://comtradeapi.un.org/data/v1/get/C/A/HS';

// In-memory cache (24 hours)
const cache = new Map<string, { data: unknown; expiresAt: number }>();
const CACHE_TTL = 24 * 60 * 60 * 1000;

function fromCache(key: string): unknown | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) { cache.delete(key); return null; }
  return entry.data;
}
function toCache(key: string, data: unknown) {
  cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL });
}

// Clean HS code: strip dots, truncate to 6 digits
function cleanHsCode(raw: string): string {
  if (raw === 'TOTAL' || raw === 'AG2') return raw;
  const digits = raw.replace(/[^0-9]/g, '');
  if (digits.length <= 6) return digits;
  return digits.slice(0, 6);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function comtradeFetch(params: Record<string, string>, apiKey: string, attempt = 0): Promise<any> {
  const qs = new URLSearchParams({ ...params, includeDesc: 'true' });
  const url = `${BASE}?${qs.toString()}`;
  console.log('[Comtrade] Fetching:', url);
  const res = await fetch(url, {
    headers: { 'Ocp-Apim-Subscription-Key': apiKey },
    next: { revalidate: 0 },
  });
  if (res.ok) return res.json();

  // Retry transient rate-limit / server errors with backoff (1s, 2s, 4s).
  if ((res.status === 429 || res.status >= 500) && attempt < 3) {
    await new Promise((r) => setTimeout(r, 1000 * Math.pow(2, attempt)));
    return comtradeFetch(params, apiKey, attempt + 1);
  }
  const text = await res.text();
  if (res.status === 429) {
    throw new Error('UN Comtrade is rate-limiting free requests right now. Please try again in a few seconds — results are cached once loaded.');
  }
  throw new Error(`Comtrade ${res.status}: ${text.slice(0, 200)}`);
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const apiKey = process.env.COMTRADE_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'COMTRADE_API_KEY not configured on server' }, { status: 500 });

  const { searchParams } = req.nextUrl;
  const type = searchParams.get('type');

  // Resolve the latest available Comtrade year (cached 24h, fallback-safe).
  const availability = await getAvailableYears(apiKey);
  const latestYear = String(availability.latestYear);

  try {
    // ── TOOL 1: Trade Data Search ──────────────────────────────────────────
    if (type === 'search') {
      const year = searchParams.get('year') || latestYear;
      const reporterCode = searchParams.get('reporterCode') || '699';
      const partnerCode = searchParams.get('partnerCode') || '0';
      const cmdCode = cleanHsCode(searchParams.get('cmdCode') || 'TOTAL');

      const key = `search:${year}:${reporterCode}:${partnerCode}:${cmdCode}`;
      const cached = fromCache(key);
      if (cached) return NextResponse.json({ ...cached as object, cached: true });

      const data = await comtradeFetch({
        reporterCode,
        partnerCode,
        cmdCode,
        period: year,
        flowCode: 'M,X',
        maxRecords: '500',
      }, apiKey);
      toCache(key, data);
      return NextResponse.json(data);
    }

    // ── TOOL 2: HS Code Trade Values ────────────────────────────────────────
    if (type === 'hs-lookup') {
      const hsCode = cleanHsCode(searchParams.get('hsCode') || 'TOTAL');
      const key = `hs-lookup:${hsCode}:${latestYear}`;
      const cached = fromCache(key);
      if (cached) return NextResponse.json({ ...cached as object, cached: true });

      // Year-over-year: latest 3 available years (dynamic)
      const years = [
        String(availability.latestYear - 2),
        String(availability.latestYear - 1),
        String(availability.latestYear),
      ];
      const yearlyResults = await Promise.allSettled(
        years.map(y =>
          comtradeFetch({
            reporterCode: '699',
            partnerCode: '0',
            cmdCode: hsCode,
            period: y,
            flowCode: 'M,X',
            maxRecords: '50',
          }, apiKey).then(d => ({ year: y, data: d.data || [] }))
        )
      );

      // Top partners: fetch 2023 data for major partner codes
      const MAJOR_PARTNERS = '156,840,784,276,826,764,643,36,124,392,410,702,682,528,380';
      const topPartnersResult = await comtradeFetch({
        reporterCode: '699',
        partnerCode: MAJOR_PARTNERS,
        cmdCode: hsCode,
        period: latestYear,
        flowCode: 'M,X',
        maxRecords: '100',
      }, apiKey).catch(() => ({ data: [] }));

      const result = {
        yearlyData: yearlyResults
          .filter(r => r.status === 'fulfilled')
          .map(r => (r as PromiseFulfilledResult<{ year: string; data: unknown[] }>).value),
        topPartners: topPartnersResult.data || [],
      };
      toCache(key, result);
      return NextResponse.json(result);
    }

    // ── TOOL 3: Country Trade Profile ───────────────────────────────────────
    if (type === 'country-profile') {
      const countryCode = searchParams.get('countryCode') || '156';
      const year = searchParams.get('year') || latestYear;
      const key = `country-profile:${countryCode}:${year}`;
      const cached = fromCache(key);
      if (cached) return NextResponse.json({ ...cached as object, cached: true });

      const [bilateral, topCmds] = await Promise.allSettled([
        comtradeFetch({
          reporterCode: '699',
          partnerCode: countryCode,
          cmdCode: 'TOTAL',
          period: year,
          flowCode: 'M,X',
          maxRecords: '50',
        }, apiKey),
        comtradeFetch({
          reporterCode: '699',
          partnerCode: countryCode,
          cmdCode: 'AG2',
          period: year,
          flowCode: 'M,X',
          maxRecords: '30',
        }, apiKey),
      ]);

      const result = {
        bilateral: bilateral.status === 'fulfilled' ? bilateral.value.data || [] : [],
        topCommodities: topCmds.status === 'fulfilled' ? topCmds.value.data || [] : [],
      };
      toCache(key, result);
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: 'Invalid type. Use: search | hs-lookup | country-profile' }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    console.error('[Comtrade]', msg);
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
