import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getAvailableYears } from '@/app/api/comtrade/available-years/route';
import { getFtaForCountry } from '@/lib/fta-partners';

// DB imports — wrapped because DB might be unavailable
let incrementQueryCount: ((userId: string) => void) | null = null;
let getUserQueryCount: ((userId: string) => { used: number; limit: number; cycleResetDate: string }) | null = null;
let getUserByEmail: ((email: string) => { subscriptionTier?: string } | null) | null = null;

try {
  const db = require('@/lib/db');
  incrementQueryCount = db.incrementQueryCount;
  getUserQueryCount = db.getUserQueryCount;
  getUserByEmail = db.getUserByEmail;
} catch {
  console.warn('[MarketOpportunity] DB module unavailable');
}

// ── Constants ──
const BASE = 'https://comtradeapi.un.org/data/v1/get/C/A/HS';
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

// ── In-memory cache ──
const cache = new Map<string, { data: unknown; ts: number }>();

function getCached(key: string): unknown | null {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.ts < CACHE_TTL) return entry.data;
  if (entry) cache.delete(key);
  return null;
}

function setCache(key: string, data: unknown) {
  cache.set(key, { data, ts: Date.now() });
}

// ── Tier limits ──
const TIER_LIMITS: Record<string, number> = {
  FREE: 3,
  STARTER: 10,
  PRO: 10,
  ENTERPRISE: 9999,
};

// ── Comtrade fetch helper (retries on 429/5xx — the free tier rate-limits bursts) ──
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function comtradeFetch(params: Record<string, string>, apiKey: string, attempt = 0): Promise<any> {
  const qs = new URLSearchParams({ ...params, includeDesc: 'true' });
  const url = `${BASE}?${qs.toString()}`;
  const res = await fetch(url, {
    headers: { 'Ocp-Apim-Subscription-Key': apiKey },
  });
  if (res.ok) return res.json();

  // Retry transient rate-limit / server errors with backoff (1s, 2s, 4s).
  if ((res.status === 429 || res.status >= 500) && attempt < 3) {
    const waitMs = 1000 * Math.pow(2, attempt);
    await new Promise((r) => setTimeout(r, waitMs));
    return comtradeFetch(params, apiKey, attempt + 1);
  }
  const text = await res.text();
  if (res.status === 429) {
    throw new Error('UN Comtrade is rate-limiting free requests right now. Please try again in a few seconds — results are cached once loaded.');
  }
  throw new Error(`Comtrade ${res.status}: ${text.slice(0, 200)}`);
}

// ── Opportunity score calculation ──
function calculateScore(
  totalImports: number,
  fromIndia: number,
  growthRate: number,
  maxMarketSize: number
): number {
  const marketSizeScore = maxMarketSize > 0 ? (totalImports / maxMarketSize) * 30 : 0;
  const growthScore = growthRate > 0 ? Math.min(growthRate * 2, 20) : 0;
  const indiaShare = totalImports > 0 ? (fromIndia / totalImports) * 100 : 0;
  const shareScore = indiaShare < 5 ? 25 : indiaShare < 15 ? 15 : 5;
  const dutyScore = 15; // default since we don't have duty data from comtrade
  return Math.min(100, Math.round(marketSizeScore + growthScore + shareScore + dutyScore));
}

// ── Clean HS code: strip dots, truncate to 6 digits (Comtrade max) ──
function cleanHsCode(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, '');
  // Comtrade supports 2, 4, or 6 digit codes
  if (digits.length <= 6) return digits;
  return digits.slice(0, 6);
}

function getMarketStatus(score: number): string {
  if (score >= 75) return 'High Opportunity';
  if (score >= 50) return 'Moderate Opportunity';
  if (score >= 30) return 'Emerging';
  return 'Low Priority';
}

// ── Main handler ──
export async function GET(req: NextRequest) {
  try {
    // Auth check
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = session.user as Record<string, unknown>;
    const userId = user.id as string;
    const email = user.email as string;

    // Admin bypass
    const adminEmail = process.env.ADMIN_EMAIL;
    const isAdmin =
      userId === 'admin-master' ||
      (adminEmail && email?.toLowerCase() === adminEmail.toLowerCase());

    // API key check
    const apiKey = process.env.COMTRADE_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Comtrade API key not configured' },
        { status: 503 }
      );
    }

    // Determine user tier
    let tier = 'FREE';
    if (isAdmin) {
      tier = 'ENTERPRISE';
    } else {
      try {
        if (getUserByEmail && email) {
          const dbUser = getUserByEmail(email);
          if (dbUser?.subscriptionTier) {
            tier = dbUser.subscriptionTier;
          }
        }
      } catch {
        console.warn('[MarketOpportunity] Could not fetch user tier, defaulting to FREE');
      }
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');

    if (!type) {
      return NextResponse.json(
        { error: 'Missing required parameter: type' },
        { status: 400 }
      );
    }

    let result: unknown;

    switch (type) {
      case 'opportunity-scan':
        result = await handleOpportunityScan(searchParams, apiKey, tier);
        break;
      case 'growth-trends':
        result = await handleGrowthTrends(searchParams, apiKey);
        break;
      case 'market-deep-dive':
        result = await handleMarketDeepDive(searchParams, apiKey);
        break;
      default:
        return NextResponse.json(
          { error: `Unknown type: ${type}. Supported: opportunity-scan, growth-trends, market-deep-dive` },
          { status: 400 }
        );
    }

    // Increment query count (best-effort)
    if (!isAdmin && incrementQueryCount) {
      try {
        incrementQueryCount(userId);
      } catch {
        console.warn('[MarketOpportunity] incrementQueryCount failed');
      }
    }

    return NextResponse.json({
      success: true,
      type,
      tier,
      timestamp: new Date().toISOString(),
      data: result,
    });
  } catch (error) {
    console.error('[MarketOpportunity] Error:', error);
    const message = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// ── Type 1: Opportunity Scan ──
async function handleOpportunityScan(
  params: URLSearchParams,
  apiKey: string,
  tier: string
) {
  const { latestYear } = await getAvailableYears(apiKey);
  const year = params.get('year') || String(latestYear);
  const rawHsCode = params.get('hsCode');
  const reporterCode = params.get('reporterCode') || '699'; // India
  const analysisType = params.get('analysisType') || 'export';

  if (!rawHsCode) {
    throw new Error('Missing required parameter: hsCode');
  }

  const hsCode = cleanHsCode(rawHsCode);

  const cacheKey = `opportunity:${year}:${hsCode}:${reporterCode}:${analysisType}`;
  const cached = getCached(cacheKey);
  if (cached) {
    const allResults = cached as Array<Record<string, unknown>>;
    const maxResults = TIER_LIMITS[tier] ?? TIER_LIMITS.FREE;
    return {
      opportunities: allResults.slice(0, maxResults),
      totalFound: allResults.length,
      limitApplied: maxResults,
      cached: true,
    };
  }

  // Fetch world imports of this product (who imports it globally)
  const worldImportsData = await comtradeFetch({
    reporterCode: '0',
    partnerCode: '0',
    cmdCode: hsCode,
    period: year,
    flowCode: 'M',
    maxRecords: '500',
  }, apiKey);

  // Fetch India's exports to the world for this product
  const indiaExportsData = await comtradeFetch({
    reporterCode,
    partnerCode: '0',
    cmdCode: hsCode,
    period: year,
    flowCode: 'X',
    maxRecords: '500',
  }, apiKey);

  const worldRecords: Array<Record<string, unknown>> = worldImportsData?.data || [];
  const indiaRecords: Array<Record<string, unknown>> = indiaExportsData?.data || [];

  // Build map of India's exports by partner country
  const indiaExportsByPartner = new Map<string, number>();
  for (const rec of indiaRecords) {
    const partnerCode = String(rec.partnerCode || rec.partner2Code || '');
    const value = Number(rec.primaryValue || rec.cifvalue || rec.fobvalue || 0);
    if (partnerCode && partnerCode !== '0') {
      indiaExportsByPartner.set(
        partnerCode,
        (indiaExportsByPartner.get(partnerCode) || 0) + value
      );
    }
  }

  // Build country import totals from world data
  const countryImports = new Map<
    string,
    { totalImports: number; countryName: string }
  >();
  for (const rec of worldRecords) {
    const code = String(rec.reporterCode || '');
    const name = String(rec.reporterDesc || rec.reporterCodeDesc || `Country ${code}`);
    const value = Number(rec.primaryValue || rec.cifvalue || 0);
    if (code && code !== '0' && code !== reporterCode) {
      const existing = countryImports.get(code);
      countryImports.set(code, {
        totalImports: (existing?.totalImports || 0) + value,
        countryName: existing?.countryName || name,
      });
    }
  }

  // Find max market size for scoring
  let maxMarketSize = 0;
  for (const { totalImports } of countryImports.values()) {
    if (totalImports > maxMarketSize) maxMarketSize = totalImports;
  }

  // Score and rank
  const opportunities: Array<Record<string, unknown>> = [];
  for (const [countryCode, { totalImports, countryName }] of countryImports) {
    const fromIndia = indiaExportsByPartner.get(countryCode) || 0;
    const indiaShare = totalImports > 0 ? (fromIndia / totalImports) * 100 : 0;
    // Growth rate placeholder (would need multi-year data)
    const growthRate = 5;
    const score = calculateScore(totalImports, fromIndia, growthRate, maxMarketSize);

    const fta = getFtaForCountry(countryCode);
    // An in-force FTA is a genuine duty advantage for an Indian exporter, so it
    // lifts the ranking modestly (transparent +8, capped at 100).
    const rankedScore = fta ? Math.min(100, score + 8) : score;
    opportunities.push({
      countryCode,
      countryName,
      opportunityScore: rankedScore,
      totalImports,
      fromIndia,
      indiaSharePercent: Math.round(indiaShare * 100) / 100,
      growthRate,
      marketStatus: getMarketStatus(score),
      // FTA advantage: whether India has an in-force trade agreement with this
      // destination (a fact). The preferential rate itself must be verified on
      // DGFT — we never show a fabricated rate.
      fta: fta ? { hasAgreement: true, agreement: fta.agreement, short: fta.short } : { hasAgreement: false },
    });
  }

  // Sort by score descending
  opportunities.sort(
    (a, b) => (b.opportunityScore as number) - (a.opportunityScore as number)
  );

  // Add rank
  opportunities.forEach((o, i) => {
    o.rank = i + 1;
  });

  // Cache the full results
  setCache(cacheKey, opportunities);

  // Tier-based slicing
  const maxResults = TIER_LIMITS[tier] ?? TIER_LIMITS.FREE;
  return {
    opportunities: opportunities.slice(0, maxResults),
    totalFound: opportunities.length,
    limitApplied: maxResults,
    cached: false,
  };
}

// ── Type 2: Growth Trends ──
async function handleGrowthTrends(params: URLSearchParams, apiKey: string) {
  const rawHs = params.get('hsCode');
  const countryCode = params.get('countryCode');

  if (!rawHs || !countryCode) {
    throw new Error('Missing required parameters: hsCode, countryCode');
  }

  const hsCode = cleanHsCode(rawHs);
  const { latestYear } = await getAvailableYears(apiKey);
  const cacheKey = `growth:${hsCode}:${countryCode}:${latestYear}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  // Most recent 5 available years (dynamic)
  const years = [
    latestYear - 4,
    latestYear - 3,
    latestYear - 2,
    latestYear - 1,
    latestYear,
  ];
  const trends: Array<{ year: number; value: number }> = [];

  for (const year of years) {
    try {
      const data = await comtradeFetch({
        reporterCode: '699',
        partnerCode: countryCode,
        cmdCode: hsCode,
        period: String(year),
        flowCode: 'X',
        maxRecords: '100',
      }, apiKey);
      const records: Array<Record<string, unknown>> = data?.data || [];
      let total = 0;
      for (const rec of records) {
        total += Number(rec.primaryValue || rec.fobvalue || 0);
      }
      trends.push({ year, value: total });
    } catch (err) {
      console.warn(`[MarketOpportunity] Growth data fetch failed for ${year}:`, err);
      trends.push({ year, value: 0 });
    }
  }

  setCache(cacheKey, trends);
  return trends;
}

// ── Type 3: Market Deep Dive ──
async function handleMarketDeepDive(
  params: URLSearchParams,
  apiKey: string
) {
  const rawHs = params.get('hsCode');
  const countryCode = params.get('countryCode');
  const { latestYear } = await getAvailableYears(apiKey);
  const year = params.get('year') || String(latestYear);

  if (!rawHs || !countryCode) {
    throw new Error('Missing required parameters: hsCode, countryCode');
  }

  const hsCode = cleanHsCode(rawHs);
  const cacheKey = `deepdive:${hsCode}:${countryCode}:${year}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  // Fetch bilateral trade: India -> target country
  const bilateralData = await comtradeFetch({
    reporterCode: '699',
    partnerCode: countryCode,
    cmdCode: hsCode,
    period: year,
    flowCode: 'X',
    maxRecords: '100',
  }, apiKey);

  // Fetch who else supplies this country (all reporters to this country)
  const competitorsData = await comtradeFetch({
    reporterCode: '0',
    partnerCode: countryCode,
    cmdCode: hsCode,
    period: year,
    flowCode: 'M',
    maxRecords: '500',
  }, apiKey);

  const bilateralRecords: Array<Record<string, unknown>> = bilateralData?.data || [];
  const competitorRecords: Array<Record<string, unknown>> = competitorsData?.data || [];

  // Bilateral summary
  let bilateralValue = 0;
  for (const rec of bilateralRecords) {
    bilateralValue += Number(rec.primaryValue || rec.fobvalue || 0);
  }

  // Competitor analysis
  const competitorMap = new Map<
    string,
    { name: string; value: number }
  >();
  for (const rec of competitorRecords) {
    const code = String(rec.reporterCode || '');
    const name = String(rec.reporterDesc || rec.reporterCodeDesc || `Country ${code}`);
    const value = Number(rec.primaryValue || rec.fobvalue || 0);
    if (code && code !== '0') {
      const existing = competitorMap.get(code);
      competitorMap.set(code, {
        name: existing?.name || name,
        value: (existing?.value || 0) + value,
      });
    }
  }

  // Sort competitors by value
  const competitors = Array.from(competitorMap.entries())
    .map(([code, { name, value }]) => ({
      countryCode: code,
      countryName: name,
      exportValue: value,
      isIndia: code === '699',
    }))
    .sort((a, b) => b.exportValue - a.exportValue);

  // Calculate total market and India's position
  const totalMarket = competitors.reduce((sum, c) => sum + c.exportValue, 0);
  const indiaEntry = competitors.find((c) => c.isIndia);
  const indiaRank = competitors.findIndex((c) => c.isIndia) + 1;

  const result = {
    bilateralTrade: {
      fromIndia: bilateralValue,
      year: Number(year),
    },
    totalMarketValue: totalMarket,
    indiaPosition: {
      rank: indiaRank || null,
      value: indiaEntry?.exportValue || 0,
      marketSharePercent:
        totalMarket > 0
          ? Math.round(((indiaEntry?.exportValue || 0) / totalMarket) * 10000) / 100
          : 0,
    },
    topCompetitors: competitors.slice(0, 15).map((c, i) => ({
      rank: i + 1,
      countryCode: c.countryCode,
      countryName: c.countryName,
      exportValue: c.exportValue,
      marketSharePercent:
        totalMarket > 0 ? Math.round((c.exportValue / totalMarket) * 10000) / 100 : 0,
      isIndia: c.isIndia,
    })),
  };

  setCache(cacheKey, result);
  return result;
}
