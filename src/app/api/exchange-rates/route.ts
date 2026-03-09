import { NextResponse } from 'next/server';

interface CachedRates {
  rates: Record<string, number>;
  timestamp: number;
}

let cachedRates: CachedRates | null = null;
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

export async function GET() {
  const now = Date.now();

  // Return cached rates if fresh
  if (cachedRates && (now - cachedRates.timestamp) < CACHE_DURATION) {
    return NextResponse.json({
      rates: cachedRates.rates,
      cachedAt: new Date(cachedRates.timestamp).toISOString(),
      fresh: false,
    });
  }

  try {
    const res = await fetch(
      'https://api.frankfurter.app/latest?from=INR&to=USD,EUR,GBP,AED,JPY,CNY',
      { next: { revalidate: 3600 } }
    );

    if (!res.ok) throw new Error(`API returned ${res.status}`);

    const data = await res.json();
    const ratesFromINR = data.rates as Record<string, number>;

    // Convert to "1 foreign = X INR" format
    const ratesToINR: Record<string, number> = { INR: 1 };
    for (const [code, rate] of Object.entries(ratesFromINR)) {
      ratesToINR[code] = Math.round((1 / (rate as number)) * 100) / 100;
    }

    cachedRates = { rates: ratesToINR, timestamp: now };

    return NextResponse.json({
      rates: ratesToINR,
      cachedAt: new Date(now).toISOString(),
      fresh: true,
    });
  } catch {
    // Stale cache fallback
    if (cachedRates) {
      return NextResponse.json({
        rates: cachedRates.rates,
        cachedAt: new Date(cachedRates.timestamp).toISOString(),
        fresh: false,
        stale: true,
      });
    }

    // Hardcoded fallback
    return NextResponse.json({
      rates: { INR: 1, USD: 83.5, EUR: 91.0, GBP: 106.0, AED: 22.7, JPY: 0.56, CNY: 11.5 },
      cachedAt: new Date(now).toISOString(),
      fresh: false,
      fallback: true,
    });
  }
}
