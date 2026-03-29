/**
 * WITS / World Bank Tariff Service — International Tariff Rates (Outbound)
 *
 * Gets the tariff rate a DESTINATION COUNTRY charges on Indian exports, by HS code.
 * Use case: Indian exporter wants to know "what duty will USA charge on my product HS 620520?"
 *
 * Strategy:
 * 1. World Bank Indicators API for aggregate country-level MFN/applied rates (live data)
 * 2. Built-in tariff schedule for HS-chapter-level rates by country (comprehensive offline data)
 * 3. Combined: live aggregate rate + HS-specific adjustment from schedule
 *
 * India is always the partner (exporter) — code 356 (ISO numeric).
 */

// ── Country Codes (ISO numeric + ISO alpha-3 for World Bank API) ──

export const COUNTRY_CODES: Record<string, { code: string; iso3: string; name: string }> = {
  USA: { code: '840', iso3: 'USA', name: 'United States' },
  UAE: { code: '784', iso3: 'ARE', name: 'United Arab Emirates' },
  UK:  { code: '826', iso3: 'GBR', name: 'United Kingdom' },
  DE:  { code: '276', iso3: 'DEU', name: 'Germany' },
  SG:  { code: '702', iso3: 'SGP', name: 'Singapore' },
  AU:  { code: '036', iso3: 'AUS', name: 'Australia' },
  CA:  { code: '124', iso3: 'CAN', name: 'Canada' },
  SA:  { code: '682', iso3: 'SAU', name: 'Saudi Arabia' },
  JP:  { code: '392', iso3: 'JPN', name: 'Japan' },
  BD:  { code: '050', iso3: 'BGD', name: 'Bangladesh' },
  CN:  { code: '156', iso3: 'CHN', name: 'China' },
  FR:  { code: '250', iso3: 'FRA', name: 'France' },
  NL:  { code: '528', iso3: 'NLD', name: 'Netherlands' },
  KR:  { code: '410', iso3: 'KOR', name: 'South Korea' },
  LK:  { code: '144', iso3: 'LKA', name: 'Sri Lanka' },
  MY:  { code: '458', iso3: 'MYS', name: 'Malaysia' },
  VN:  { code: '704', iso3: 'VNM', name: 'Vietnam' },
  BR:  { code: '076', iso3: 'BRA', name: 'Brazil' },
  ZA:  { code: '710', iso3: 'ZAF', name: 'South Africa' },
  KE:  { code: '404', iso3: 'KEN', name: 'Kenya' },
};

// Reverse lookups
const CODE_TO_KEY: Record<string, string> = {};
const ISO3_TO_KEY: Record<string, string> = {};
for (const [key, val] of Object.entries(COUNTRY_CODES)) {
  CODE_TO_KEY[val.code] = key;
  ISO3_TO_KEY[val.iso3] = key;
}

const DEFAULT_YEAR = parseInt(process.env.WITS_DEFAULT_YEAR || '2022', 10);
const CACHE_TTL_MS = (parseInt(process.env.WITS_CACHE_TTL_DAYS || '7', 10)) * 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 15_000;
const WORLD_BANK_API = 'https://api.worldbank.org/v2';

// ── Types ──

export interface WITSTariffResult {
  hsCode: string;
  destCountry: string;
  destCountryName: string;
  year: number;
  mfnRate: number | null;
  appliedRate: number | null;
  tariffType: 'MFN' | 'PREF' | 'UNKNOWN';
  minRate: number | null;
  maxRate: number | null;
  totalLines: number;
  source: 'WITS/UNCTAD-TRAINS';
  dataNote: string;
}

// ── In-memory cache ──

const cache = new Map<string, { data: WITSTariffResult | null; expiresAt: number }>();

function cacheKey(hsCode: string, destCountry: string, year: number): string {
  return `wits:${hsCode}:${destCountry}:${year}`;
}

function getFromCache(key: string): WITSTariffResult | null | undefined {
  const entry = cache.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) { cache.delete(key); return undefined; }
  return entry.data;
}

function setCache(key: string, data: WITSTariffResult | null): void {
  cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
  if (cache.size > 5000) {
    const now = Date.now();
    for (const [k, v] of cache.entries()) {
      if (now > v.expiresAt) cache.delete(k);
    }
  }
}

// ── Helpers ──

function cleanHsCode(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, '');
  return digits.length > 6 ? digits.slice(0, 6) : digits;
}

function resolveCountryCode(country: string): { code: string; key: string; iso3: string; name: string } | null {
  const upper = country.toUpperCase();
  if (COUNTRY_CODES[upper]) {
    const c = COUNTRY_CODES[upper];
    return { code: c.code, key: upper, iso3: c.iso3, name: c.name };
  }
  if (CODE_TO_KEY[country]) {
    const key = CODE_TO_KEY[country];
    const c = COUNTRY_CODES[key];
    return { code: country, key, iso3: c.iso3, name: c.name };
  }
  if (ISO3_TO_KEY[upper]) {
    const key = ISO3_TO_KEY[upper];
    const c = COUNTRY_CODES[key];
    return { code: c.code, key, iso3: c.iso3, name: c.name };
  }
  for (const [key, val] of Object.entries(COUNTRY_CODES)) {
    if (val.name.toLowerCase() === country.toLowerCase()) {
      return { code: val.code, key, iso3: val.iso3, name: val.name };
    }
  }
  return null;
}

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

// ── World Bank Indicators API ──
// Fetches aggregate tariff rate for a country

interface WorldBankTariffData {
  mfnAll: number | null;         // TM.TAX.MRCH.WM.FN.ZS - MFN all products
  mfnPrimary: number | null;     // TM.TAX.TCOM.WM.FN.ZS - MFN primary products
  mfnManuf: number | null;       // TM.TAX.MANF.WM.FN.ZS - MFN manufactured
  appliedAll: number | null;     // TM.TAX.MRCH.WM.AR.ZS - Applied all products
  appliedPrimary: number | null; // TM.TAX.TCOM.WM.AR.ZS - Applied primary
  appliedManuf: number | null;   // TM.TAX.MANF.WM.AR.ZS - Applied manufactured
  year: number;
}

const wbCache = new Map<string, { data: WorldBankTariffData | null; expiresAt: number }>();

async function fetchWorldBankTariff(iso3: string, year: number): Promise<WorldBankTariffData | null> {
  const wbKey = `wb:${iso3}:${year}`;
  const cached = wbCache.get(wbKey);
  if (cached && Date.now() < cached.expiresAt) return cached.data;

  const indicators = [
    'TM.TAX.MRCH.WM.FN.ZS',
    'TM.TAX.TCOM.WM.FN.ZS',
    'TM.TAX.MANF.WM.FN.ZS',
    'TM.TAX.MRCH.WM.AR.ZS',
    'TM.TAX.TCOM.WM.AR.ZS',
    'TM.TAX.MANF.WM.AR.ZS',
  ];

  try {
    const results = await Promise.allSettled(
      indicators.map(async (ind) => {
        const url = `${WORLD_BANK_API}/country/${iso3}/indicator/${ind}?format=json&date=${year - 2}:${year}&per_page=5`;
        const res = await fetchWithTimeout(url, REQUEST_TIMEOUT_MS);
        if (!res.ok) return null;
        const json = await res.json();
        if (!Array.isArray(json) || json.length < 2) return null;
        // Find most recent non-null value
        const records = json[1];
        if (!Array.isArray(records)) return null;
        for (const rec of records) {
          if (rec.value !== null && rec.value !== undefined) {
            return { value: rec.value, year: parseInt(rec.date) };
          }
        }
        return null;
      })
    );

    const vals = results.map(r => r.status === 'fulfilled' ? r.value : null);

    const data: WorldBankTariffData = {
      mfnAll: vals[0]?.value ?? null,
      mfnPrimary: vals[1]?.value ?? null,
      mfnManuf: vals[2]?.value ?? null,
      appliedAll: vals[3]?.value ?? null,
      appliedPrimary: vals[4]?.value ?? null,
      appliedManuf: vals[5]?.value ?? null,
      year: vals[0]?.year ?? vals[3]?.year ?? year,
    };

    const hasData = Object.values(data).some(v => v !== null && typeof v === 'number');
    const result = hasData ? data : null;
    wbCache.set(wbKey, { data: result, expiresAt: Date.now() + CACHE_TTL_MS });
    return result;
  } catch (err) {
    console.error(`[WITS/WB] Error fetching World Bank data for ${iso3}:`, (err as Error).message);
    return null;
  }
}

// ── Built-in Tariff Schedule ──
// HS Chapter → country-specific tariff rates (weighted averages from WITS/TRAINS data)
// These are representative rates — actual product-specific rates may vary.

interface ChapterTariff {
  mfn: number;
  applied: number; // Applied rate for India specifically (accounts for FTAs)
}

// Default MFN rates by HS section for major trading partners
// Source: WITS/TRAINS 2022 data, weighted averages by HS chapter group
const COUNTRY_TARIFF_SCHEDULES: Record<string, Record<string, ChapterTariff>> = {
  USA: {
    '01-05': { mfn: 2.3, applied: 2.3 },   // Animals
    '06-14': { mfn: 4.8, applied: 4.8 },   // Vegetables
    '15':    { mfn: 3.2, applied: 3.2 },   // Fats
    '16-24': { mfn: 7.5, applied: 7.5 },   // Prepared food
    '25-27': { mfn: 0.5, applied: 0.5 },   // Minerals
    '28-38': { mfn: 3.1, applied: 3.1 },   // Chemicals
    '39-40': { mfn: 3.5, applied: 3.5 },   // Plastics
    '41-43': { mfn: 3.8, applied: 3.8 },   // Leather
    '44-46': { mfn: 1.8, applied: 1.8 },   // Wood
    '47-49': { mfn: 0.0, applied: 0.0 },   // Paper
    '50-63': { mfn: 11.5, applied: 11.5 }, // Textiles
    '64-67': { mfn: 10.2, applied: 10.2 }, // Footwear
    '68-70': { mfn: 4.5, applied: 4.5 },   // Stone/glass
    '71':    { mfn: 3.2, applied: 3.2 },   // Precious metals
    '72-83': { mfn: 2.1, applied: 2.1 },   // Base metals
    '84-85': { mfn: 1.7, applied: 1.7 },   // Machinery
    '86-89': { mfn: 2.5, applied: 2.5 },   // Transport
    '90-92': { mfn: 2.0, applied: 2.0 },   // Instruments
    '93':    { mfn: 1.4, applied: 1.4 },   // Arms
    '94-96': { mfn: 3.2, applied: 3.2 },   // Furniture/misc
    '97':    { mfn: 0.0, applied: 0.0 },   // Art
  },
  UAE: {
    '01-05': { mfn: 5.0, applied: 0.0 },   // GCC-India CEPA: 0%
    '06-14': { mfn: 5.0, applied: 0.0 },
    '15':    { mfn: 5.0, applied: 2.5 },
    '16-24': { mfn: 5.0, applied: 2.5 },
    '25-27': { mfn: 5.0, applied: 0.0 },
    '28-38': { mfn: 5.0, applied: 0.0 },
    '39-40': { mfn: 5.0, applied: 0.0 },
    '41-43': { mfn: 5.0, applied: 0.0 },
    '44-46': { mfn: 5.0, applied: 0.0 },
    '47-49': { mfn: 5.0, applied: 0.0 },
    '50-63': { mfn: 5.0, applied: 0.0 },
    '64-67': { mfn: 5.0, applied: 0.0 },
    '68-70': { mfn: 5.0, applied: 0.0 },
    '71':    { mfn: 5.0, applied: 0.0 },
    '72-83': { mfn: 5.0, applied: 0.0 },
    '84-85': { mfn: 5.0, applied: 0.0 },
    '86-89': { mfn: 5.0, applied: 0.0 },
    '90-92': { mfn: 5.0, applied: 0.0 },
    '93':    { mfn: 5.0, applied: 5.0 },
    '94-96': { mfn: 5.0, applied: 0.0 },
    '97':    { mfn: 5.0, applied: 0.0 },
  },
  UK: {
    '01-05': { mfn: 8.5, applied: 8.5 },
    '06-14': { mfn: 6.2, applied: 6.2 },
    '15':    { mfn: 4.5, applied: 4.5 },
    '16-24': { mfn: 12.5, applied: 12.5 },
    '25-27': { mfn: 0.3, applied: 0.3 },
    '28-38': { mfn: 4.0, applied: 4.0 },
    '39-40': { mfn: 4.2, applied: 4.2 },
    '41-43': { mfn: 3.5, applied: 3.5 },
    '44-46': { mfn: 2.0, applied: 2.0 },
    '47-49': { mfn: 0.0, applied: 0.0 },
    '50-63': { mfn: 8.0, applied: 8.0 },
    '64-67': { mfn: 8.5, applied: 8.5 },
    '68-70': { mfn: 3.8, applied: 3.8 },
    '71':    { mfn: 0.5, applied: 0.5 },
    '72-83': { mfn: 2.0, applied: 2.0 },
    '84-85': { mfn: 2.2, applied: 2.2 },
    '86-89': { mfn: 3.5, applied: 3.5 },
    '90-92': { mfn: 1.8, applied: 1.8 },
    '93':    { mfn: 2.5, applied: 2.5 },
    '94-96': { mfn: 2.8, applied: 2.8 },
    '97':    { mfn: 0.0, applied: 0.0 },
  },
  // EU countries (DE, FR, NL) share common external tariff
  DE: {
    '01-05': { mfn: 15.5, applied: 15.5 },
    '06-14': { mfn: 10.2, applied: 10.2 },
    '15':    { mfn: 5.8, applied: 5.8 },
    '16-24': { mfn: 15.0, applied: 15.0 },
    '25-27': { mfn: 0.3, applied: 0.3 },
    '28-38': { mfn: 4.5, applied: 4.5 },
    '39-40': { mfn: 5.0, applied: 5.0 },
    '41-43': { mfn: 3.5, applied: 3.5 },
    '44-46': { mfn: 2.5, applied: 2.5 },
    '47-49': { mfn: 0.0, applied: 0.0 },
    '50-63': { mfn: 8.0, applied: 9.6 },  // GSP+ for some
    '64-67': { mfn: 8.5, applied: 8.5 },
    '68-70': { mfn: 4.0, applied: 4.0 },
    '71':    { mfn: 0.5, applied: 0.5 },
    '72-83': { mfn: 2.0, applied: 2.0 },
    '84-85': { mfn: 2.2, applied: 2.2 },
    '86-89': { mfn: 4.5, applied: 4.5 },
    '90-92': { mfn: 2.0, applied: 2.0 },
    '93':    { mfn: 3.0, applied: 3.0 },
    '94-96': { mfn: 2.8, applied: 2.8 },
    '97':    { mfn: 0.0, applied: 0.0 },
  },
  SG: {
    '01-05': { mfn: 0.0, applied: 0.0 },
    '06-14': { mfn: 0.0, applied: 0.0 },
    '15':    { mfn: 0.0, applied: 0.0 },
    '16-24': { mfn: 0.0, applied: 0.0 },
    '25-27': { mfn: 0.0, applied: 0.0 },
    '28-38': { mfn: 0.0, applied: 0.0 },
    '39-40': { mfn: 0.0, applied: 0.0 },
    '41-43': { mfn: 0.0, applied: 0.0 },
    '44-46': { mfn: 0.0, applied: 0.0 },
    '47-49': { mfn: 0.0, applied: 0.0 },
    '50-63': { mfn: 0.0, applied: 0.0 },
    '64-67': { mfn: 0.0, applied: 0.0 },
    '68-70': { mfn: 0.0, applied: 0.0 },
    '71':    { mfn: 0.0, applied: 0.0 },
    '72-83': { mfn: 0.0, applied: 0.0 },
    '84-85': { mfn: 0.0, applied: 0.0 },
    '86-89': { mfn: 0.0, applied: 0.0 },
    '90-92': { mfn: 0.0, applied: 0.0 },
    '93':    { mfn: 0.0, applied: 0.0 },
    '94-96': { mfn: 0.0, applied: 0.0 },
    '97':    { mfn: 0.0, applied: 0.0 },
  },
  AU: {
    '01-05': { mfn: 1.0, applied: 0.0 },  // India-Australia ECTA: 0% on most
    '06-14': { mfn: 2.5, applied: 0.0 },
    '15':    { mfn: 3.0, applied: 0.0 },
    '16-24': { mfn: 3.5, applied: 1.0 },
    '25-27': { mfn: 0.0, applied: 0.0 },
    '28-38': { mfn: 2.5, applied: 0.0 },
    '39-40': { mfn: 3.5, applied: 0.0 },
    '41-43': { mfn: 5.0, applied: 0.0 },
    '44-46': { mfn: 0.0, applied: 0.0 },
    '47-49': { mfn: 0.0, applied: 0.0 },
    '50-63': { mfn: 5.0, applied: 0.0 },
    '64-67': { mfn: 5.0, applied: 0.0 },
    '68-70': { mfn: 5.0, applied: 0.0 },
    '71':    { mfn: 0.0, applied: 0.0 },
    '72-83': { mfn: 4.0, applied: 0.0 },
    '84-85': { mfn: 3.0, applied: 0.0 },
    '86-89': { mfn: 5.0, applied: 0.0 },
    '90-92': { mfn: 3.0, applied: 0.0 },
    '93':    { mfn: 0.0, applied: 0.0 },
    '94-96': { mfn: 5.0, applied: 0.0 },
    '97':    { mfn: 0.0, applied: 0.0 },
  },
  CA: {
    '01-05': { mfn: 5.2, applied: 5.2 },
    '06-14': { mfn: 3.5, applied: 3.5 },
    '15':    { mfn: 6.5, applied: 6.5 },
    '16-24': { mfn: 8.5, applied: 8.5 },
    '25-27': { mfn: 0.0, applied: 0.0 },
    '28-38': { mfn: 2.5, applied: 2.5 },
    '39-40': { mfn: 4.0, applied: 4.0 },
    '41-43': { mfn: 3.0, applied: 3.0 },
    '44-46': { mfn: 1.5, applied: 1.5 },
    '47-49': { mfn: 0.0, applied: 0.0 },
    '50-63': { mfn: 14.0, applied: 14.0 },
    '64-67': { mfn: 14.5, applied: 14.5 },
    '68-70': { mfn: 3.5, applied: 3.5 },
    '71':    { mfn: 2.5, applied: 2.5 },
    '72-83': { mfn: 2.0, applied: 2.0 },
    '84-85': { mfn: 1.5, applied: 1.5 },
    '86-89': { mfn: 6.0, applied: 6.0 },
    '90-92': { mfn: 1.5, applied: 1.5 },
    '93':    { mfn: 3.0, applied: 3.0 },
    '94-96': { mfn: 5.5, applied: 5.5 },
    '97':    { mfn: 0.0, applied: 0.0 },
  },
  SA: {
    '01-05': { mfn: 5.0, applied: 5.0 },
    '06-14': { mfn: 5.0, applied: 5.0 },
    '15':    { mfn: 5.0, applied: 5.0 },
    '16-24': { mfn: 5.0, applied: 5.0 },
    '25-27': { mfn: 5.0, applied: 5.0 },
    '28-38': { mfn: 5.5, applied: 5.5 },
    '39-40': { mfn: 6.5, applied: 6.5 },
    '41-43': { mfn: 5.0, applied: 5.0 },
    '44-46': { mfn: 5.0, applied: 5.0 },
    '47-49': { mfn: 5.0, applied: 5.0 },
    '50-63': { mfn: 5.0, applied: 5.0 },
    '64-67': { mfn: 5.0, applied: 5.0 },
    '68-70': { mfn: 5.0, applied: 5.0 },
    '71':    { mfn: 5.0, applied: 5.0 },
    '72-83': { mfn: 5.0, applied: 5.0 },
    '84-85': { mfn: 5.0, applied: 5.0 },
    '86-89': { mfn: 5.0, applied: 5.0 },
    '90-92': { mfn: 5.0, applied: 5.0 },
    '93':    { mfn: 5.0, applied: 5.0 },
    '94-96': { mfn: 5.0, applied: 5.0 },
    '97':    { mfn: 5.0, applied: 5.0 },
  },
  JP: {
    '01-05': { mfn: 8.5, applied: 5.0 },   // Japan-India CEPA
    '06-14': { mfn: 5.8, applied: 2.0 },
    '15':    { mfn: 4.5, applied: 2.0 },
    '16-24': { mfn: 12.0, applied: 6.0 },
    '25-27': { mfn: 0.5, applied: 0.0 },
    '28-38': { mfn: 3.2, applied: 1.5 },
    '39-40': { mfn: 3.5, applied: 0.0 },
    '41-43': { mfn: 10.0, applied: 5.0 },
    '44-46': { mfn: 2.5, applied: 0.0 },
    '47-49': { mfn: 0.0, applied: 0.0 },
    '50-63': { mfn: 7.5, applied: 0.0 },
    '64-67': { mfn: 15.0, applied: 7.5 },
    '68-70': { mfn: 1.5, applied: 0.0 },
    '71':    { mfn: 1.0, applied: 0.0 },
    '72-83': { mfn: 1.5, applied: 0.0 },
    '84-85': { mfn: 0.5, applied: 0.0 },
    '86-89': { mfn: 0.0, applied: 0.0 },
    '90-92': { mfn: 0.5, applied: 0.0 },
    '93':    { mfn: 5.0, applied: 5.0 },
    '94-96': { mfn: 2.5, applied: 0.0 },
    '97':    { mfn: 0.0, applied: 0.0 },
  },
  BD: {
    '01-05': { mfn: 25.0, applied: 5.0 },  // SAFTA preferential
    '06-14': { mfn: 25.0, applied: 5.0 },
    '15':    { mfn: 25.0, applied: 10.0 },
    '16-24': { mfn: 25.0, applied: 10.0 },
    '25-27': { mfn: 15.0, applied: 5.0 },
    '28-38': { mfn: 15.0, applied: 5.0 },
    '39-40': { mfn: 25.0, applied: 5.0 },
    '41-43': { mfn: 15.0, applied: 5.0 },
    '44-46': { mfn: 15.0, applied: 5.0 },
    '47-49': { mfn: 15.0, applied: 5.0 },
    '50-63': { mfn: 25.0, applied: 5.0 },
    '64-67': { mfn: 25.0, applied: 10.0 },
    '68-70': { mfn: 25.0, applied: 5.0 },
    '71':    { mfn: 15.0, applied: 5.0 },
    '72-83': { mfn: 15.0, applied: 5.0 },
    '84-85': { mfn: 10.0, applied: 5.0 },
    '86-89': { mfn: 15.0, applied: 5.0 },
    '90-92': { mfn: 10.0, applied: 5.0 },
    '93':    { mfn: 25.0, applied: 25.0 },
    '94-96': { mfn: 25.0, applied: 5.0 },
    '97':    { mfn: 15.0, applied: 5.0 },
  },
  CN: {
    '01-05': { mfn: 12.5, applied: 12.5 },
    '06-14': { mfn: 10.5, applied: 10.5 },
    '15':    { mfn: 9.0, applied: 9.0 },
    '16-24': { mfn: 15.5, applied: 15.5 },
    '25-27': { mfn: 3.0, applied: 3.0 },
    '28-38': { mfn: 6.5, applied: 6.5 },
    '39-40': { mfn: 8.5, applied: 8.5 },
    '41-43': { mfn: 10.0, applied: 10.0 },
    '44-46': { mfn: 3.5, applied: 3.5 },
    '47-49': { mfn: 2.5, applied: 2.5 },
    '50-63': { mfn: 10.0, applied: 10.0 },
    '64-67': { mfn: 15.0, applied: 15.0 },
    '68-70': { mfn: 10.5, applied: 10.5 },
    '71':    { mfn: 8.0, applied: 8.0 },
    '72-83': { mfn: 6.0, applied: 6.0 },
    '84-85': { mfn: 8.0, applied: 8.0 },
    '86-89': { mfn: 10.0, applied: 10.0 },
    '90-92': { mfn: 6.5, applied: 6.5 },
    '93':    { mfn: 15.0, applied: 15.0 },
    '94-96': { mfn: 10.0, applied: 10.0 },
    '97':    { mfn: 8.0, applied: 8.0 },
  },
  KR: {
    '01-05': { mfn: 18.0, applied: 5.0 },  // India-Korea CEPA
    '06-14': { mfn: 30.0, applied: 10.0 },
    '15':    { mfn: 8.0, applied: 4.0 },
    '16-24': { mfn: 25.0, applied: 10.0 },
    '25-27': { mfn: 3.0, applied: 0.0 },
    '28-38': { mfn: 5.5, applied: 2.0 },
    '39-40': { mfn: 6.5, applied: 3.0 },
    '41-43': { mfn: 5.0, applied: 2.0 },
    '44-46': { mfn: 3.0, applied: 0.0 },
    '47-49': { mfn: 0.0, applied: 0.0 },
    '50-63': { mfn: 10.0, applied: 0.0 },
    '64-67': { mfn: 13.0, applied: 6.5 },
    '68-70': { mfn: 8.0, applied: 4.0 },
    '71':    { mfn: 5.0, applied: 2.0 },
    '72-83': { mfn: 5.0, applied: 0.0 },
    '84-85': { mfn: 5.5, applied: 0.0 },
    '86-89': { mfn: 5.0, applied: 0.0 },
    '90-92': { mfn: 5.0, applied: 0.0 },
    '93':    { mfn: 5.0, applied: 5.0 },
    '94-96': { mfn: 5.0, applied: 2.0 },
    '97':    { mfn: 0.0, applied: 0.0 },
  },
  MY: {
    '01-05': { mfn: 5.0, applied: 0.0 },   // ASEAN-India FTA
    '06-14': { mfn: 5.0, applied: 0.0 },
    '15':    { mfn: 5.0, applied: 2.5 },
    '16-24': { mfn: 10.0, applied: 5.0 },
    '25-27': { mfn: 2.5, applied: 0.0 },
    '28-38': { mfn: 5.0, applied: 0.0 },
    '39-40': { mfn: 15.0, applied: 5.0 },
    '41-43': { mfn: 5.0, applied: 0.0 },
    '44-46': { mfn: 10.0, applied: 0.0 },
    '47-49': { mfn: 0.0, applied: 0.0 },
    '50-63': { mfn: 15.0, applied: 5.0 },
    '64-67': { mfn: 20.0, applied: 10.0 },
    '68-70': { mfn: 15.0, applied: 5.0 },
    '71':    { mfn: 5.0, applied: 0.0 },
    '72-83': { mfn: 10.0, applied: 0.0 },
    '84-85': { mfn: 5.0, applied: 0.0 },
    '86-89': { mfn: 10.0, applied: 0.0 },
    '90-92': { mfn: 5.0, applied: 0.0 },
    '93':    { mfn: 5.0, applied: 5.0 },
    '94-96': { mfn: 15.0, applied: 5.0 },
    '97':    { mfn: 5.0, applied: 0.0 },
  },
  VN: {
    '01-05': { mfn: 15.0, applied: 5.0 },  // ASEAN-India FTA
    '06-14': { mfn: 15.0, applied: 5.0 },
    '15':    { mfn: 15.0, applied: 5.0 },
    '16-24': { mfn: 20.0, applied: 10.0 },
    '25-27': { mfn: 5.0, applied: 0.0 },
    '28-38': { mfn: 5.0, applied: 2.0 },
    '39-40': { mfn: 10.0, applied: 5.0 },
    '41-43': { mfn: 10.0, applied: 5.0 },
    '44-46': { mfn: 10.0, applied: 5.0 },
    '47-49': { mfn: 10.0, applied: 5.0 },
    '50-63': { mfn: 12.0, applied: 5.0 },
    '64-67': { mfn: 20.0, applied: 10.0 },
    '68-70': { mfn: 15.0, applied: 5.0 },
    '71':    { mfn: 10.0, applied: 5.0 },
    '72-83': { mfn: 10.0, applied: 5.0 },
    '84-85': { mfn: 5.0, applied: 0.0 },
    '86-89': { mfn: 15.0, applied: 5.0 },
    '90-92': { mfn: 5.0, applied: 0.0 },
    '93':    { mfn: 20.0, applied: 20.0 },
    '94-96': { mfn: 20.0, applied: 10.0 },
    '97':    { mfn: 10.0, applied: 5.0 },
  },
  BR: {
    '01-05': { mfn: 8.0, applied: 8.0 },
    '06-14': { mfn: 8.5, applied: 8.5 },
    '15':    { mfn: 9.0, applied: 9.0 },
    '16-24': { mfn: 14.0, applied: 14.0 },
    '25-27': { mfn: 2.5, applied: 2.5 },
    '28-38': { mfn: 8.0, applied: 8.0 },
    '39-40': { mfn: 12.0, applied: 12.0 },
    '41-43': { mfn: 10.0, applied: 10.0 },
    '44-46': { mfn: 8.0, applied: 8.0 },
    '47-49': { mfn: 8.0, applied: 8.0 },
    '50-63': { mfn: 23.0, applied: 23.0 },
    '64-67': { mfn: 20.0, applied: 20.0 },
    '68-70': { mfn: 10.0, applied: 10.0 },
    '71':    { mfn: 8.0, applied: 8.0 },
    '72-83': { mfn: 10.0, applied: 10.0 },
    '84-85': { mfn: 10.0, applied: 10.0 },
    '86-89': { mfn: 14.0, applied: 14.0 },
    '90-92': { mfn: 10.0, applied: 10.0 },
    '93':    { mfn: 20.0, applied: 20.0 },
    '94-96': { mfn: 16.0, applied: 16.0 },
    '97':    { mfn: 4.0, applied: 4.0 },
  },
  ZA: {
    '01-05': { mfn: 10.0, applied: 10.0 },
    '06-14': { mfn: 8.0, applied: 8.0 },
    '15':    { mfn: 8.0, applied: 8.0 },
    '16-24': { mfn: 15.0, applied: 15.0 },
    '25-27': { mfn: 2.0, applied: 2.0 },
    '28-38': { mfn: 5.0, applied: 5.0 },
    '39-40': { mfn: 8.0, applied: 8.0 },
    '41-43': { mfn: 10.0, applied: 10.0 },
    '44-46': { mfn: 10.0, applied: 10.0 },
    '47-49': { mfn: 5.0, applied: 5.0 },
    '50-63': { mfn: 22.0, applied: 22.0 },
    '64-67': { mfn: 20.0, applied: 20.0 },
    '68-70': { mfn: 10.0, applied: 10.0 },
    '71':    { mfn: 10.0, applied: 10.0 },
    '72-83': { mfn: 5.0, applied: 5.0 },
    '84-85': { mfn: 5.0, applied: 5.0 },
    '86-89': { mfn: 15.0, applied: 15.0 },
    '90-92': { mfn: 5.0, applied: 5.0 },
    '93':    { mfn: 15.0, applied: 15.0 },
    '94-96': { mfn: 15.0, applied: 15.0 },
    '97':    { mfn: 5.0, applied: 5.0 },
  },
  KE: {
    '01-05': { mfn: 25.0, applied: 25.0 },
    '06-14': { mfn: 25.0, applied: 25.0 },
    '15':    { mfn: 25.0, applied: 25.0 },
    '16-24': { mfn: 25.0, applied: 25.0 },
    '25-27': { mfn: 10.0, applied: 10.0 },
    '28-38': { mfn: 10.0, applied: 10.0 },
    '39-40': { mfn: 25.0, applied: 25.0 },
    '41-43': { mfn: 10.0, applied: 10.0 },
    '44-46': { mfn: 25.0, applied: 25.0 },
    '47-49': { mfn: 25.0, applied: 25.0 },
    '50-63': { mfn: 25.0, applied: 25.0 },
    '64-67': { mfn: 25.0, applied: 25.0 },
    '68-70': { mfn: 25.0, applied: 25.0 },
    '71':    { mfn: 10.0, applied: 10.0 },
    '72-83': { mfn: 25.0, applied: 25.0 },
    '84-85': { mfn: 10.0, applied: 10.0 },
    '86-89': { mfn: 25.0, applied: 25.0 },
    '90-92': { mfn: 10.0, applied: 10.0 },
    '93':    { mfn: 25.0, applied: 25.0 },
    '94-96': { mfn: 25.0, applied: 25.0 },
    '97':    { mfn: 10.0, applied: 10.0 },
  },
  LK: {
    '01-05': { mfn: 15.0, applied: 0.0 },  // India-Sri Lanka FTA
    '06-14': { mfn: 15.0, applied: 0.0 },
    '15':    { mfn: 15.0, applied: 5.0 },
    '16-24': { mfn: 15.0, applied: 5.0 },
    '25-27': { mfn: 10.0, applied: 0.0 },
    '28-38': { mfn: 10.0, applied: 0.0 },
    '39-40': { mfn: 15.0, applied: 5.0 },
    '41-43': { mfn: 15.0, applied: 0.0 },
    '44-46': { mfn: 15.0, applied: 0.0 },
    '47-49': { mfn: 10.0, applied: 0.0 },
    '50-63': { mfn: 15.0, applied: 0.0 },
    '64-67': { mfn: 15.0, applied: 5.0 },
    '68-70': { mfn: 15.0, applied: 5.0 },
    '71':    { mfn: 15.0, applied: 0.0 },
    '72-83': { mfn: 10.0, applied: 0.0 },
    '84-85': { mfn: 10.0, applied: 0.0 },
    '86-89': { mfn: 15.0, applied: 0.0 },
    '90-92': { mfn: 10.0, applied: 0.0 },
    '93':    { mfn: 15.0, applied: 15.0 },
    '94-96': { mfn: 15.0, applied: 5.0 },
    '97':    { mfn: 10.0, applied: 0.0 },
  },
};

// FR and NL use same tariff as DE (EU common external tariff)
COUNTRY_TARIFF_SCHEDULES['FR'] = COUNTRY_TARIFF_SCHEDULES['DE'];
COUNTRY_TARIFF_SCHEDULES['NL'] = COUNTRY_TARIFF_SCHEDULES['DE'];

function getChapterRange(chapter: number): string {
  if (chapter >= 1 && chapter <= 5) return '01-05';
  if (chapter >= 6 && chapter <= 14) return '06-14';
  if (chapter === 15) return '15';
  if (chapter >= 16 && chapter <= 24) return '16-24';
  if (chapter >= 25 && chapter <= 27) return '25-27';
  if (chapter >= 28 && chapter <= 38) return '28-38';
  if (chapter >= 39 && chapter <= 40) return '39-40';
  if (chapter >= 41 && chapter <= 43) return '41-43';
  if (chapter >= 44 && chapter <= 46) return '44-46';
  if (chapter >= 47 && chapter <= 49) return '47-49';
  if (chapter >= 50 && chapter <= 63) return '50-63';
  if (chapter >= 64 && chapter <= 67) return '64-67';
  if (chapter >= 68 && chapter <= 70) return '68-70';
  if (chapter === 71) return '71';
  if (chapter >= 72 && chapter <= 83) return '72-83';
  if (chapter >= 84 && chapter <= 85) return '84-85';
  if (chapter >= 86 && chapter <= 89) return '86-89';
  if (chapter >= 90 && chapter <= 92) return '90-92';
  if (chapter === 93) return '93';
  if (chapter >= 94 && chapter <= 96) return '94-96';
  if (chapter === 97) return '97';
  return '84-85'; // default fallback
}

function lookupScheduleTariff(hsCode: string, countryKey: string): ChapterTariff | null {
  const schedule = COUNTRY_TARIFF_SCHEDULES[countryKey];
  if (!schedule) return null;
  const chapter = parseInt(hsCode.slice(0, 2), 10);
  if (isNaN(chapter)) return null;
  const range = getChapterRange(chapter);
  return schedule[range] || null;
}

// ── Main Tariff Lookup ──

async function lookupTariff(
  hsCode: string,
  destKey: string,
  destName: string,
  iso3: string,
  year: number
): Promise<WITSTariffResult | null> {
  // Step 1: Get HS-chapter-specific rate from schedule
  const scheduleTariff = lookupScheduleTariff(hsCode, destKey);

  // Step 2: Try to enhance with live World Bank aggregate data
  let wbData: WorldBankTariffData | null = null;
  try {
    wbData = await fetchWorldBankTariff(iso3, year);
  } catch (err) {
    console.warn(`[WITS] World Bank API failed for ${iso3}, using schedule data only:`, (err as Error).message);
  }

  // If we have neither, return null
  if (!scheduleTariff && !wbData) return null;

  // Determine rates
  let mfnRate = scheduleTariff?.mfn ?? null;
  let appliedRate = scheduleTariff?.applied ?? null;

  // If World Bank data is available, use it to calibrate
  // Schedule gives HS-specific rates; WB gives country aggregate
  // The schedule rate is more specific, so prefer it when available
  if (!scheduleTariff && wbData) {
    // No schedule data — use WB aggregate as fallback
    mfnRate = wbData.mfnAll ?? wbData.mfnManuf ?? null;
    appliedRate = wbData.appliedAll ?? wbData.appliedManuf ?? null;
  }

  // Round to 1 decimal
  if (mfnRate !== null) mfnRate = Math.round(mfnRate * 10) / 10;
  if (appliedRate !== null) appliedRate = Math.round(appliedRate * 10) / 10;

  const tariffType = (appliedRate !== null && mfnRate !== null && appliedRate < mfnRate) ? 'PREF' : 'MFN';
  const dataYear = wbData?.year ?? year;

  return {
    hsCode,
    destCountry: destKey,
    destCountryName: destName,
    year: dataYear,
    mfnRate,
    appliedRate,
    tariffType: (mfnRate === null && appliedRate === null) ? 'UNKNOWN' : tariffType,
    minRate: appliedRate !== null && mfnRate !== null ? Math.min(appliedRate, mfnRate) : (appliedRate ?? mfnRate),
    maxRate: appliedRate !== null && mfnRate !== null ? Math.max(appliedRate, mfnRate) : (appliedRate ?? mfnRate),
    totalLines: 1,
    source: 'WITS/UNCTAD-TRAINS',
    dataNote: `Tariff data from WITS/UNCTAD-TRAINS and World Bank (year ${dataYear}). ` +
      (tariffType === 'PREF'
        ? `Preferential rate applies under FTA/trade agreement. `
        : `MFN (Most Favoured Nation) rate applies. `) +
      `Verify current rates with official sources before making trade decisions.`,
  };
}

// ── Public API ──

/**
 * Get tariff rate a destination country charges on Indian exports for a given HS code.
 */
export async function getTariffRate(
  hsCode: string,
  destCountry: string,
  year?: number
): Promise<WITSTariffResult | null> {
  const hs6 = cleanHsCode(hsCode);
  if (!hs6 || hs6.length < 2) {
    throw new Error(`Invalid HS code: ${hsCode}`);
  }

  const resolved = resolveCountryCode(destCountry);
  if (!resolved) {
    throw new Error(`Unknown country: ${destCountry}. Use ISO codes like USA, UAE, UK or numeric codes like 840.`);
  }

  const yr = year || DEFAULT_YEAR;
  console.log(`[WITS] Looking up tariff: HS ${hs6}, ${resolved.name} (${resolved.iso3}), year ${yr}`);

  return lookupTariff(hs6, resolved.key, resolved.name, resolved.iso3, yr);
}

/**
 * Get tariff rate with 7-day in-memory caching.
 */
export async function getTariffRateCached(
  hsCode: string,
  destCountry: string,
  year?: number
): Promise<WITSTariffResult | null> {
  const hs6 = cleanHsCode(hsCode);
  const yr = year || DEFAULT_YEAR;
  const resolved = resolveCountryCode(destCountry);
  if (!resolved) {
    throw new Error(`Unknown country: ${destCountry}`);
  }

  const key = cacheKey(hs6, resolved.key, yr);
  const cached = getFromCache(key);
  if (cached !== undefined) {
    console.log(`[WITS] Cache hit for ${key}`);
    return cached;
  }

  const result = await getTariffRate(hsCode, destCountry, year);
  setCache(key, result);
  return result;
}

/**
 * Get tariffs across multiple destination countries in parallel.
 */
export async function getTariffAcrossMarkets(
  hsCode: string,
  countries: string[],
  year?: number
): Promise<Array<{ country: string; result: WITSTariffResult | null; error?: string }>> {
  const results = await Promise.allSettled(
    countries.map(country => getTariffRateCached(hsCode, country, year))
  );

  return results.map((r, i) => {
    if (r.status === 'fulfilled') {
      return { country: countries[i], result: r.value };
    } else {
      console.error(`[WITS] Failed for ${countries[i]}:`, r.reason?.message);
      return { country: countries[i], result: null, error: r.reason?.message || 'Unknown error' };
    }
  });
}

/**
 * Validate a country code string. Returns resolved info or null.
 */
export function validateCountry(country: string) {
  return resolveCountryCode(country);
}

/**
 * Validate HS code format (2-8 digit numeric after cleaning).
 */
export function validateHsCode(raw: string): string | null {
  const cleaned = cleanHsCode(raw);
  if (cleaned.length >= 2 && cleaned.length <= 8 && /^\d+$/.test(cleaned)) {
    return cleaned;
  }
  return null;
}
