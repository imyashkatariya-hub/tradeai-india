import { NextResponse } from 'next/server';

interface CachedRates {
  rates: Record<string, number>;
  timestamp: number;
  source: string;
}

let cachedRates: CachedRates | null = null;
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes (refreshes 2x/hour)

export async function GET() {
  const now = Date.now();

  // Return cached rates if fresh
  if (cachedRates && (now - cachedRates.timestamp) < CACHE_DURATION) {
    return NextResponse.json({
      rates: cachedRates.rates,
      cachedAt: new Date(cachedRates.timestamp).toISOString(),
      fresh: false,
      source: cachedRates.source,
    });
  }

  // Try primary API: open.er-api.com (supports ALL currencies including AED)
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/INR', { cache: 'no-store' });

    if (!res.ok) throw new Error(`er-api returned ${res.status}`);

    const data = await res.json();
    const allRates = data.rates as Record<string, number>;

    // Convert to "1 foreign = X INR" format
    const ratesToINR: Record<string, number> = { INR: 1 };
    const needed = ['USD', 'EUR', 'GBP', 'AED', 'JPY', 'CNY', 'SAR', 'AUD', 'CAD', 'SGD'];

    for (const code of needed) {
      if (allRates[code]) {
        ratesToINR[code] = Math.round((1 / allRates[code]) * 100) / 100;
      }
    }

    cachedRates = { rates: ratesToINR, timestamp: now, source: 'er-api' };

    return NextResponse.json({
      rates: ratesToINR,
      cachedAt: new Date(now).toISOString(),
      fresh: true,
      source: 'er-api',
    });
  } catch (err) {
    console.error('[ExchangeRates] Primary API failed:', err);
  }

  // Try backup API: Frankfurter (doesn't support AED, SAR)
  try {
    const res = await fetch(
      'https://api.frankfurter.app/latest?from=INR&to=USD,EUR,GBP,JPY,CNY',
      { cache: 'no-store' }
    );

    if (!res.ok) throw new Error(`Frankfurter returned ${res.status}`);

    const data = await res.json();
    const ratesFromINR = data.rates as Record<string, number>;

    const ratesToINR: Record<string, number> = { INR: 1 };
    for (const [code, rate] of Object.entries(ratesFromINR)) {
      ratesToINR[code] = Math.round((1 / (rate as number)) * 100) / 100;
    }

    // Calculate AED & SAR cross-rates via USD (pegged currencies)
    if (ratesToINR['USD']) {
      ratesToINR['AED'] = Math.round((ratesToINR['USD'] / 3.6725) * 100) / 100;
      ratesToINR['SAR'] = Math.round((ratesToINR['USD'] / 3.75) * 100) / 100;
    }

    cachedRates = { rates: ratesToINR, timestamp: now, source: 'frankfurter' };

    return NextResponse.json({
      rates: ratesToINR,
      cachedAt: new Date(now).toISOString(),
      fresh: true,
      source: 'frankfurter',
    });
  } catch (err) {
    console.error('[ExchangeRates] Backup API also failed:', err);
  }

  // Stale cache fallback
  if (cachedRates) {
    return NextResponse.json({
      rates: cachedRates.rates,
      cachedAt: new Date(cachedRates.timestamp).toISOString(),
      fresh: false,
      stale: true,
      source: cachedRates.source,
    });
  }

  // Hardcoded fallback (last resort)
  return NextResponse.json({
    rates: { INR: 1, USD: 85.5, EUR: 92.0, GBP: 108.0, AED: 23.3, JPY: 0.57, CNY: 11.8, SAR: 22.8 },
    cachedAt: new Date(now).toISOString(),
    fresh: false,
    fallback: true,
    source: 'hardcoded',
  });
}
