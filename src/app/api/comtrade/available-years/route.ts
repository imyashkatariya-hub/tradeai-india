import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// UN Comtrade Data Availability endpoint
// Docs: https://comtradeapi.un.org/data/v1/getDa
const AVAILABILITY_URL =
  'https://comtradeapi.un.org/data/v1/getDa?typeCode=C&freqCode=A&clCode=HS&reporterCode=699';

// 24-hour in-memory cache (module scope so it persists across requests in the same runtime)
type CachedYears = {
  availableYears: number[];
  latestYear: number;
  lastChecked: string;
  source: 'comtrade' | 'fallback';
};

let cached: { data: CachedYears; expiresAt: number } | null = null;
const CACHE_TTL = 24 * 60 * 60 * 1000;

function buildFallback(): CachedYears {
  const currentYear = new Date().getFullYear();
  const latestYear = currentYear - 1;
  const availableYears: number[] = [];
  for (let y = latestYear; y >= 2018; y--) availableYears.push(y);
  return {
    availableYears,
    latestYear,
    lastChecked: new Date().toISOString(),
    source: 'fallback',
  };
}

async function fetchAvailableYears(apiKey: string): Promise<CachedYears> {
  const res = await fetch(AVAILABILITY_URL, {
    headers: { 'Ocp-Apim-Subscription-Key': apiKey },
    next: { revalidate: 0 },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Comtrade availability ${res.status}: ${text.slice(0, 200)}`);
  }
  const json = await res.json();
  // Response shape: { data: [ { period: 2024, ... }, ... ] } or similar.
  const rows: unknown[] = Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : [];
  const yearSet = new Set<number>();
  for (const row of rows) {
    if (row && typeof row === 'object') {
      const r = row as Record<string, unknown>;
      const period = r.period ?? r.Period ?? r.refYear ?? r.refPeriodId;
      const n = typeof period === 'number' ? period : parseInt(String(period ?? ''), 10);
      if (!Number.isNaN(n) && n > 1900 && n < 3000) yearSet.add(n);
    }
  }
  if (yearSet.size === 0) throw new Error('No period values returned from Comtrade availability');
  const availableYears = Array.from(yearSet).sort((a, b) => b - a);
  return {
    availableYears,
    latestYear: availableYears[0],
    lastChecked: new Date().toISOString(),
    source: 'comtrade',
  };
}

/**
 * Get available Comtrade years, using the 24h cache if warm.
 * Exported so other routes / server startup can pre-warm and reuse.
 */
export async function getAvailableYears(apiKey?: string): Promise<CachedYears> {
  if (cached && Date.now() < cached.expiresAt) return cached.data;
  const key = apiKey ?? process.env.COMTRADE_API_KEY;
  if (!key) {
    const fb = buildFallback();
    cached = { data: fb, expiresAt: Date.now() + CACHE_TTL };
    return fb;
  }
  try {
    const data = await fetchAvailableYears(key);
    cached = { data, expiresAt: Date.now() + CACHE_TTL };
    return data;
  } catch (err) {
    console.error('[Comtrade available-years]', err instanceof Error ? err.message : err);
    const fb = buildFallback();
    // Cache fallback for a shorter window (1h) so we retry sooner.
    cached = { data: fb, expiresAt: Date.now() + 60 * 60 * 1000 };
    return fb;
  }
}

/** Synchronous helper returning the latest known year (fallback-safe). */
export function getLatestYearSync(): number {
  if (cached) return cached.data.latestYear;
  return new Date().getFullYear() - 1;
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const data = await getAvailableYears();
  return NextResponse.json(data);
}

// Fire-and-forget pre-warm on module load (server startup).
if (process.env.COMTRADE_API_KEY) {
  getAvailableYears().catch(() => {});
}
