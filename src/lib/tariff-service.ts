/**
 * Unified Tariff Router
 *
 * Single entry point for all tariff queries.
 * Routes "import" queries to ICEGATE, "export" queries to WITS.
 */

import {
  getTariffRateCached,
  getTariffAcrossMarkets,
  type WITSTariffResult,
  validateCountry,
  validateHsCode,
  COUNTRY_CODES,
} from './tariff-wits';

import {
  getImportDuty,
  type ICEGATEDutyResult,
} from './tariff-icegate';

// ── Types ──

export type TariffDirection = 'import' | 'export';

export interface TariffResult {
  direction: TariffDirection;
  hsCode: string;
  country?: string;
  importDuty?: ICEGATEDutyResult | null;
  exportTariff?: WITSTariffResult | null;
}

export interface CompleteDutyProfile {
  hsCode: string;
  destCountry: string;
  destCountryName: string;
  importDuty: ICEGATEDutyResult | null;
  exportTariff: WITSTariffResult | null;
  landedCostEstimate: {
    assessableValue: number;
    indianImportDuty: number | null;
    destinationImportTariff: number | null;
    estimatedTotalDutyBurden: number | null;
    currency: string;
    note: string;
  };
  dataNote: string;
}

// ── Public API ──

/**
 * Get tariff data based on direction.
 * - "import" → India importing (calls ICEGATE)
 * - "export" → India exporting to destination country (calls WITS)
 */
export async function getTariff(
  hsCode: string,
  direction: TariffDirection,
  country?: string,
  year?: number
): Promise<TariffResult> {
  const cleanedHs = validateHsCode(hsCode);
  if (!cleanedHs) {
    throw new Error(`Invalid HS code: ${hsCode}. Must be 2-8 numeric digits.`);
  }

  if (direction === 'import') {
    const importDuty = await getImportDuty(cleanedHs);
    return {
      direction: 'import',
      hsCode: cleanedHs,
      importDuty,
    };
  }

  if (direction === 'export') {
    if (!country) {
      throw new Error('Country is required for export tariff queries.');
    }
    const resolved = validateCountry(country);
    if (!resolved) {
      throw new Error(`Unknown country: ${country}. Supported: ${Object.keys(COUNTRY_CODES).join(', ')}`);
    }
    const exportTariff = await getTariffRateCached(cleanedHs, country, year);
    return {
      direction: 'export',
      hsCode: cleanedHs,
      country: resolved.key,
      exportTariff,
    };
  }

  throw new Error(`Invalid direction: ${direction}. Must be "import" or "export".`);
}

/**
 * Get complete duty profile for landed cost calculation.
 * Calls BOTH ICEGATE (Indian import duty) and WITS (destination tariff).
 */
export async function getCompleteDutyProfile(
  hsCode: string,
  destCountry: string,
  year?: number
): Promise<CompleteDutyProfile> {
  const cleanedHs = validateHsCode(hsCode);
  if (!cleanedHs) {
    throw new Error(`Invalid HS code: ${hsCode}`);
  }

  const resolved = validateCountry(destCountry);
  if (!resolved) {
    throw new Error(`Unknown country: ${destCountry}`);
  }

  // Fetch both in parallel
  const [importResult, exportResult] = await Promise.allSettled([
    getImportDuty(cleanedHs),
    getTariffRateCached(cleanedHs, destCountry, year),
  ]);

  const importDuty = importResult.status === 'fulfilled' ? importResult.value : null;
  const exportTariff = exportResult.status === 'fulfilled' ? exportResult.value : null;

  // Calculate landed cost estimate
  const assessableValue = 100000; // 1 lakh INR base
  const indianImportDuty = importDuty?.totalDuty ?? null;
  const destinationImportTariff = exportTariff?.appliedRate ?? exportTariff?.mfnRate ?? null;

  let estimatedTotalDutyBurden: number | null = null;
  if (indianImportDuty !== null && destinationImportTariff !== null) {
    estimatedTotalDutyBurden = Math.round((indianImportDuty + destinationImportTariff) * 100) / 100;
  } else if (indianImportDuty !== null) {
    estimatedTotalDutyBurden = indianImportDuty;
  } else if (destinationImportTariff !== null) {
    estimatedTotalDutyBurden = destinationImportTariff;
  }

  return {
    hsCode: cleanedHs,
    destCountry: resolved.key,
    destCountryName: resolved.name,
    importDuty,
    exportTariff,
    landedCostEstimate: {
      assessableValue,
      indianImportDuty,
      destinationImportTariff,
      estimatedTotalDutyBurden,
      currency: 'INR',
      note: 'This is an estimate based on standard duty rates. Actual landed cost may vary based on FTAs, exemptions, anti-dumping duties, and other factors. Consult a customs broker for precise calculations.',
    },
    dataNote: 'Combined data from ICEGATE (Indian import duties) and WITS/UNCTAD-TRAINS (international tariffs). Verify all rates with official sources before making trade decisions.',
  };
}

/**
 * Compare tariffs across multiple markets.
 */
export async function compareTariffs(
  hsCode: string,
  countries: string[],
  year?: number
) {
  return getTariffAcrossMarkets(hsCode, countries, year);
}

// Re-export utilities
export { validateCountry, validateHsCode, COUNTRY_CODES } from './tariff-wits';
