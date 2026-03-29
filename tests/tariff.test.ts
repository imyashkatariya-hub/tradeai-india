/**
 * Tariff Service Tests
 *
 * Tests for WITS API, ICEGATE scraper, and unified tariff router.
 * Run with: npx tsx tests/tariff.test.ts
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  getTariffRate,
  getTariffRateCached,
  getTariffAcrossMarkets,
  validateCountry,
  validateHsCode,
  COUNTRY_CODES,
} from '../src/lib/tariff-wits';

import {
  getImportDuty,
  getImportDutyStatic,
} from '../src/lib/tariff-icegate';

import {
  getTariff,
  getCompleteDutyProfile,
} from '../src/lib/tariff-service';

// ── WITS API Tests ──

describe('WITS API - validateHsCode', () => {
  it('should accept valid 6-digit HS code', () => {
    assert.equal(validateHsCode('620520'), '620520');
  });

  it('should accept valid 4-digit HS code', () => {
    assert.equal(validateHsCode('6205'), '6205');
  });

  it('should accept valid 2-digit HS code', () => {
    assert.equal(validateHsCode('62'), '62');
  });

  it('should strip dots and truncate to 6 digits', () => {
    assert.equal(validateHsCode('6205.20.90'), '620520');
  });

  it('should reject single-digit code', () => {
    assert.equal(validateHsCode('6'), null);
  });

  it('should reject non-numeric input', () => {
    assert.equal(validateHsCode('abcdef'), null);
  });

  it('should reject empty string', () => {
    assert.equal(validateHsCode(''), null);
  });
});

describe('WITS API - validateCountry', () => {
  it('should resolve USA by code name', () => {
    const result = validateCountry('USA');
    assert.ok(result);
    assert.equal(result.code, '840');
    assert.equal(result.name, 'United States');
  });

  it('should resolve by ISO numeric code', () => {
    const result = validateCountry('784');
    assert.ok(result);
    assert.equal(result.key, 'UAE');
  });

  it('should resolve case-insensitively', () => {
    const result = validateCountry('usa');
    assert.ok(result);
    assert.equal(result.code, '840');
  });

  it('should return null for unknown country', () => {
    assert.equal(validateCountry('XYZ'), null);
  });

  it('should have at least 20 countries in the map', () => {
    assert.ok(Object.keys(COUNTRY_CODES).length >= 20);
  });
});

describe('WITS API - getTariffRate', { timeout: 30000 }, () => {
  it('should fetch tariff for HS 620520 to USA', async () => {
    const result = await getTariffRate('620520', 'USA');
    // Result may be null if WITS is down or has no data, but should not throw
    if (result) {
      assert.equal(result.hsCode, '620520');
      assert.equal(result.destCountry, 'USA');
      assert.equal(result.source, 'WITS/UNCTAD-TRAINS');
      assert.ok(result.dataNote.length > 0);
      // Rate should be a reasonable number if present
      if (result.mfnRate !== null) {
        assert.ok(result.mfnRate >= 0 && result.mfnRate <= 500);
      }
    }
    // If null, WITS didn't have data — that's acceptable
  });

  it('should throw for invalid country', async () => {
    await assert.rejects(
      () => getTariffRate('620520', 'NEVERLAND'),
      { message: /Unknown country/ }
    );
  });

  it('should throw for invalid HS code', async () => {
    await assert.rejects(
      () => getTariffRate('X', 'USA'),
      { message: /Invalid HS code/ }
    );
  });
});

describe('WITS API - getTariffRateCached', { timeout: 30000 }, () => {
  it('should return cached result on second call (faster)', async () => {
    const start1 = Date.now();
    const result1 = await getTariffRateCached('620520', 'UAE');
    const time1 = Date.now() - start1;

    const start2 = Date.now();
    const result2 = await getTariffRateCached('620520', 'UAE');
    const time2 = Date.now() - start2;

    // Both should return same result
    assert.deepEqual(result1, result2);

    // Second call should be significantly faster (cache hit)
    console.log(`  First call: ${time1}ms, Second call: ${time2}ms`);
    assert.ok(time2 < time1 || time2 < 10, 'Cached call should be faster');
  });
});

describe('WITS API - getTariffAcrossMarkets', { timeout: 60000 }, () => {
  it('should compare HS 620520 across USA, UAE, UK', async () => {
    const results = await getTariffAcrossMarkets('620520', ['USA', 'UAE', 'UK']);
    assert.equal(results.length, 3);
    assert.equal(results[0].country, 'USA');
    assert.equal(results[1].country, 'UAE');
    assert.equal(results[2].country, 'UK');

    // Each should have result or error, but not crash
    for (const r of results) {
      assert.ok(r.country);
      if (r.error) {
        console.log(`  ${r.country}: error - ${r.error}`);
      } else if (r.result) {
        console.log(`  ${r.country}: appliedRate=${r.result.appliedRate}%, mfn=${r.result.mfnRate}%`);
      } else {
        console.log(`  ${r.country}: no data`);
      }
    }
  });
});

// ── ICEGATE Tests ──

describe('ICEGATE - getImportDutyStatic', () => {
  it('should return duty for HS 84715000 (computers)', () => {
    const result = getImportDutyStatic('84715000');
    assert.ok(result);
    assert.equal(result.hsCode, '84715000');
    assert.ok(result.bcd !== null, 'BCD should be present');
    assert.ok(result.igst !== null, 'IGST should be present');
    assert.equal(result.source, 'ICEGATE-STATIC');
    assert.ok(result.totalDuty !== null && result.totalDuty > 0);
    console.log(`  HS 84715000: BCD=${result.bcd}%, IGST=${result.igst}%, Total=${result.totalDuty}%`);
  });

  it('should return duty for HS 22 (beverages)', () => {
    const result = getImportDutyStatic('22');
    assert.ok(result);
    assert.equal(result.bcd, 150); // Beverages have high BCD
    assert.equal(result.igst, 28); // High IGST
  });

  it('should return null for invalid chapter', () => {
    const result = getImportDutyStatic('99');
    assert.equal(result, null);
  });

  it('should include duty breakdown amounts', () => {
    const result = getImportDutyStatic('620520');
    assert.ok(result);
    assert.ok(result.dutyBreakdown);
    assert.ok(result.dutyBreakdown.bcdAmount !== null);
    assert.ok(result.dutyBreakdown.igstAmount !== null);
    assert.equal(result.assessableValue, 100000);
  });
});

describe('ICEGATE - getImportDuty (with scraper fallback)', { timeout: 45000 }, () => {
  it('should return duty for HS 84715000', async () => {
    const result = await getImportDuty('84715000');
    assert.ok(result, 'Should return a result (from scraper or static fallback)');
    assert.ok(result.bcd !== null);
    assert.ok(result.igst !== null);
    assert.ok(result.source === 'ICEGATE' || result.source === 'ICEGATE-STATIC');
    console.log(`  Source: ${result.source}, BCD=${result.bcd}%, IGST=${result.igst}%, Total=${result.totalDuty}%`);
  });

  it('should throw for invalid HS code', async () => {
    await assert.rejects(
      () => getImportDuty('X'),
      { message: /Invalid HS code/ }
    );
  });
});

// ── Unified Router Tests ──

describe('Unified Tariff Router - getTariff', { timeout: 30000 }, () => {
  it('should route direction=import to ICEGATE', async () => {
    const result = await getTariff('84715000', 'import');
    assert.equal(result.direction, 'import');
    assert.ok(result.importDuty);
    assert.equal(result.exportTariff, undefined);
  });

  it('should route direction=export to WITS', async () => {
    const result = await getTariff('620520', 'export', 'USA');
    assert.equal(result.direction, 'export');
    assert.equal(result.country, 'USA');
    // exportTariff may be null if WITS has no data, but should not be undefined
    assert.ok('exportTariff' in result);
  });

  it('should throw for export without country', async () => {
    await assert.rejects(
      () => getTariff('620520', 'export'),
      { message: /Country is required/ }
    );
  });

  it('should throw for invalid direction', async () => {
    await assert.rejects(
      () => getTariff('620520', 'both' as 'import'),
      { message: /Invalid direction/ }
    );
  });
});

describe('Unified Tariff Router - getCompleteDutyProfile', { timeout: 45000 }, () => {
  it('should return both import and export data for HS 620520 to USA', async () => {
    const result = await getCompleteDutyProfile('620520', 'USA');
    assert.equal(result.hsCode, '620520');
    assert.equal(result.destCountry, 'USA');
    assert.equal(result.destCountryName, 'United States');

    // Should have landed cost estimate
    assert.ok(result.landedCostEstimate);
    assert.equal(result.landedCostEstimate.assessableValue, 100000);
    assert.equal(result.landedCostEstimate.currency, 'INR');
    assert.ok(result.landedCostEstimate.note.length > 0);
    assert.ok(result.dataNote.length > 0);

    console.log(`  Import duty: ${result.importDuty?.totalDuty}%`);
    console.log(`  Export tariff: ${result.exportTariff?.appliedRate}%`);
    console.log(`  Total burden: ${result.landedCostEstimate.estimatedTotalDutyBurden}%`);
  });
});

// Run all tests
console.log('\n🔧 Running Tariff Service Tests...\n');
