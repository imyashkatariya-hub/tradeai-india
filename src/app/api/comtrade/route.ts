import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const BASE = 'https://comtradeapi.un.org/data/v1/get/C/A';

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

async function comtradeFetch(path: string, apiKey: string) {
  const res = await fetch(`${BASE}/${path}&includeDesc=true`, {
    headers: { 'Ocp-Apim-Subscription-Key': apiKey },
    next: { revalidate: 0 },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Comtrade ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const apiKey = process.env.COMTRADE_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'COMTRADE_API_KEY not configured on server' }, { status: 500 });

  const { searchParams } = req.nextUrl;
  const type = searchParams.get('type');

  try {
    // ── TOOL 1: Trade Data Search ──────────────────────────────────────────
    if (type === 'search') {
      const year = searchParams.get('year') || '2023';
      const reporterCode = searchParams.get('reporterCode') || '356';
      const partnerCode = searchParams.get('partnerCode') || '0';
      const cmdCode = searchParams.get('cmdCode') || 'TOTAL';

      const key = `search:${year}:${reporterCode}:${partnerCode}:${cmdCode}`;
      const cached = fromCache(key);
      if (cached) return NextResponse.json({ ...cached as object, cached: true });

      const data = await comtradeFetch(
        `${year}/${reporterCode}/${partnerCode}/${cmdCode}?limit=500`,
        apiKey
      );
      toCache(key, data);
      return NextResponse.json(data);
    }

    // ── TOOL 2: HS Code Trade Values ────────────────────────────────────────
    if (type === 'hs-lookup') {
      const hsCode = searchParams.get('hsCode') || 'TOTAL';
      const key = `hs-lookup:${hsCode}`;
      const cached = fromCache(key);
      if (cached) return NextResponse.json({ ...cached as object, cached: true });

      // Year-over-year: 2021, 2022, 2023
      const years = ['2021', '2022', '2023'];
      const yearlyResults = await Promise.allSettled(
        years.map(y => comtradeFetch(`${y}/356/0/${hsCode}?limit=50`, apiKey).then(d => ({ year: y, data: d.data || [] })))
      );

      // Top partners: fetch 2023 data for major partner codes
      const MAJOR_PARTNERS = '156,840,784,276,826,764,643,36,124,392,410,702,682,528,380';
      const topPartnersResult = await comtradeFetch(
        `2023/356/${MAJOR_PARTNERS}/${hsCode}?limit=100`,
        apiKey
      ).catch(() => ({ data: [] }));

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
      const year = searchParams.get('year') || '2023';
      const key = `country-profile:${countryCode}:${year}`;
      const cached = fromCache(key);
      if (cached) return NextResponse.json({ ...cached as object, cached: true });

      // India (356) ↔ selected country trade (reporter = India)
      const [bilateral, topCmds] = await Promise.allSettled([
        comtradeFetch(`${year}/356/${countryCode}/TOTAL?limit=50`, apiKey),
        comtradeFetch(`${year}/356/${countryCode}/AG2?limit=30`, apiKey),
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
