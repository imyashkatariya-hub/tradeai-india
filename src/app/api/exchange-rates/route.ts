import { NextResponse } from 'next/server';

interface CachedRates {
  rates: Record<string, number>;
  timestamp: number;
  source: string;
}

let cachedRates: CachedRates | null = null;
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours — refresh once per day to save API quota

// Shared function to fetch rates directly (used by both this route AND tools API)
export async function fetchLiveRates(): Promise<{ rates: Record<string, number>; source: string } | null> {
  const now = Date.now();

  // Return cached if fresh
  if (cachedRates && (now - cachedRates.timestamp) < CACHE_DURATION) {
    return { rates: cachedRates.rates, source: cachedRates.source };
  }

  // Try primary API: exchangerate-api.com (paid key — most reliable)
  const exchangeRateKey = process.env.EXCHANGE_RATE_API_KEY;
  if (exchangeRateKey) {
    try {
      const res = await fetch(`https://v6.exchangerate-api.com/v6/${exchangeRateKey}/latest/INR`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`exchangerate-api ${res.status}`);

      const data = await res.json();
      if (data.result === 'success') {
        const allRates = data.conversion_rates as Record<string, number>;
        const ratesToINR: Record<string, number> = { INR: 1 };
        const needed = ['USD', 'EUR', 'GBP', 'AED', 'JPY', 'CNY', 'SAR', 'AUD', 'CAD', 'SGD', 'THB', 'MYR', 'KRW', 'BDT', 'LKR'];

        for (const code of needed) {
          if (allRates[code]) {
            ratesToINR[code] = Math.round((1 / allRates[code]) * 100) / 100;
          }
        }

        cachedRates = { rates: ratesToINR, timestamp: now, source: 'exchangerate-api.com' };
        return { rates: ratesToINR, source: 'exchangerate-api.com' };
      }
    } catch (err) {
      console.error('[ExchangeRates] Primary (exchangerate-api.com) failed:', err);
    }
  }

  // Fallback 1: open.er-api.com (free)
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/INR', {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`er-api ${res.status}`);

    const data = await res.json();
    const allRates = data.rates as Record<string, number>;
    const ratesToINR: Record<string, number> = { INR: 1 };
    const needed = ['USD', 'EUR', 'GBP', 'AED', 'JPY', 'CNY', 'SAR', 'AUD', 'CAD', 'SGD', 'THB', 'MYR', 'KRW', 'BDT', 'LKR'];

    for (const code of needed) {
      if (allRates[code]) {
        ratesToINR[code] = Math.round((1 / allRates[code]) * 100) / 100;
      }
    }

    cachedRates = { rates: ratesToINR, timestamp: now, source: 'open.er-api.com' };
    return { rates: ratesToINR, source: 'open.er-api.com' };
  } catch (err) {
    console.error('[ExchangeRates] Fallback 1 (er-api) failed:', err);
  }

  // Try backup: fawazahmed0 currency-api on CDN (very reliable, free, open-source)
  try {
    const res = await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/inr.json', {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`currency-api CDN ${res.status}`);

    const data = await res.json();
    const inrRates = data.inr as Record<string, number>;
    const ratesToINR: Record<string, number> = { INR: 1 };
    const codeMap: Record<string, string> = {
      usd: 'USD', eur: 'EUR', gbp: 'GBP', aed: 'AED', jpy: 'JPY',
      cny: 'CNY', sar: 'SAR', aud: 'AUD', cad: 'CAD', sgd: 'SGD',
      thb: 'THB', myr: 'MYR', krw: 'KRW', bdt: 'BDT', lkr: 'LKR',
    };

    for (const [lower, upper] of Object.entries(codeMap)) {
      if (inrRates[lower]) {
        ratesToINR[upper] = Math.round((1 / inrRates[lower]) * 100) / 100;
      }
    }

    cachedRates = { rates: ratesToINR, timestamp: now, source: 'currency-api-cdn' };
    return { rates: ratesToINR, source: 'currency-api-cdn' };
  } catch (err) {
    console.error('[ExchangeRates] CDN API failed:', err);
  }

  // Try third backup: Frankfurter
  try {
    const res = await fetch('https://api.frankfurter.app/latest?from=INR&to=USD,EUR,GBP,JPY,CNY,AUD,CAD,SGD', {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Frankfurter ${res.status}`);

    const data = await res.json();
    const ratesFromINR = data.rates as Record<string, number>;
    const ratesToINR: Record<string, number> = { INR: 1 };
    for (const [code, rate] of Object.entries(ratesFromINR)) {
      ratesToINR[code] = Math.round((1 / (rate as number)) * 100) / 100;
    }

    // Cross-rates for AED & SAR via USD peg
    if (ratesToINR['USD']) {
      ratesToINR['AED'] = Math.round((ratesToINR['USD'] / 3.6725) * 100) / 100;
      ratesToINR['SAR'] = Math.round((ratesToINR['USD'] / 3.75) * 100) / 100;
    }

    cachedRates = { rates: ratesToINR, timestamp: now, source: 'frankfurter' };
    return { rates: ratesToINR, source: 'frankfurter' };
  } catch (err) {
    console.error('[ExchangeRates] Frankfurter API failed:', err);
  }

  // Return stale cache if available
  if (cachedRates) {
    return { rates: cachedRates.rates, source: `${cachedRates.source} (stale)` };
  }

  return null;
}

export async function GET() {
  const result = await fetchLiveRates();

  if (result) {
    return NextResponse.json({
      rates: result.rates,
      cachedAt: new Date().toISOString(),
      fresh: true,
      source: result.source,
    });
  }

  // Absolute last resort — hardcoded rates with staleness warning, return 503
  return NextResponse.json({
    rates: { INR: 1, USD: 85.5, EUR: 92.0, GBP: 108.0, AED: 23.3, JPY: 0.57, CNY: 11.8, SAR: 22.8, AUD: 55.0, CAD: 62.0, SGD: 63.0 },
    cachedAt: new Date().toISOString(),
    fresh: false,
    fallback: true,
    stale: true,
    staleWarning: 'These are hardcoded fallback rates and may be significantly outdated. Do not use for financial decisions.',
    source: 'hardcoded-emergency',
  }, { status: 503 });
}
