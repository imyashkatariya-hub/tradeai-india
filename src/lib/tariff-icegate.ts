/**
 * ICEGATE Scraper — Indian Import Duty (Inbound)
 *
 * Gets the duty India charges on imported goods (BCD + IGST + cess) by HS code.
 * Use case: Indian importer wants to know "what will customs charge when I import HS 84715000?"
 *
 * Uses Puppeteer to scrape ICEGATE customs duty calculator.
 * Falls back to a static tariff lookup table when Puppeteer is unavailable (e.g. Render free tier).
 */

// ── Types ──

export interface ICEGATEDutyResult {
  hsCode: string;
  description: string;
  bcd: number | null;          // Basic Customs Duty %
  igst: number | null;         // IGST %
  socialWelfareSurcharge: number | null; // SWS %
  totalDuty: number | null;    // Total effective duty %
  cessDetails: Array<{ name: string; rate: number }>;
  assessableValue: number;     // Default 1,00,000 INR
  dutyBreakdown: {
    bcdAmount: number | null;
    igstAmount: number | null;
    swsAmount: number | null;
    cessAmount: number | null;
    totalAmount: number | null;
  };
  scrapedAt: string;
  source: 'ICEGATE' | 'ICEGATE-STATIC';
  dataNote: string;
}

// ── In-memory cache (24-hour TTL) ──

const CACHE_TTL_MS = (parseInt(process.env.ICEGATE_CACHE_TTL_HOURS || '24', 10)) * 60 * 60 * 1000;
const cache = new Map<string, { data: ICEGATEDutyResult | null; expiresAt: number }>();

function getFromCache(hsCode: string): ICEGATEDutyResult | null | undefined {
  const entry = cache.get(hsCode);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    cache.delete(hsCode);
    return undefined;
  }
  return entry.data;
}

function setCache(hsCode: string, data: ICEGATEDutyResult | null): void {
  cache.set(hsCode, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

// ── Static Tariff Table (fallback) ──
// Common Indian import duty rates by HS chapter (first 2 digits)
// Source: Indian Customs Tariff Act, updated for 2024-25

interface StaticTariffEntry {
  chapter: string;
  description: string;
  bcd: number;
  igst: number;
  sws: number;
}

const STATIC_TARIFF_TABLE: StaticTariffEntry[] = [
  // Chapter 01-05: Live animals, animal products
  { chapter: '01', description: 'Live animals', bcd: 30, igst: 0, sws: 10 },
  { chapter: '02', description: 'Meat and edible meat offal', bcd: 30, igst: 12, sws: 10 },
  { chapter: '03', description: 'Fish and crustaceans', bcd: 30, igst: 5, sws: 10 },
  { chapter: '04', description: 'Dairy produce, eggs, honey', bcd: 30, igst: 12, sws: 10 },
  { chapter: '05', description: 'Products of animal origin', bcd: 30, igst: 18, sws: 10 },
  // Chapter 06-14: Vegetable products
  { chapter: '06', description: 'Live trees and plants', bcd: 30, igst: 12, sws: 10 },
  { chapter: '07', description: 'Edible vegetables', bcd: 30, igst: 5, sws: 10 },
  { chapter: '08', description: 'Edible fruit and nuts', bcd: 30, igst: 12, sws: 10 },
  { chapter: '09', description: 'Coffee, tea, spices', bcd: 30, igst: 5, sws: 10 },
  { chapter: '10', description: 'Cereals', bcd: 50, igst: 5, sws: 10 },
  { chapter: '11', description: 'Milling industry products', bcd: 30, igst: 5, sws: 10 },
  { chapter: '12', description: 'Oil seeds, oleaginous fruits', bcd: 30, igst: 5, sws: 10 },
  { chapter: '13', description: 'Lac, gums, resins', bcd: 30, igst: 18, sws: 10 },
  { chapter: '14', description: 'Vegetable plaiting materials', bcd: 30, igst: 5, sws: 10 },
  // Chapter 15: Fats and oils
  { chapter: '15', description: 'Animal/vegetable fats and oils', bcd: 35, igst: 5, sws: 10 },
  // Chapter 16-24: Prepared foodstuffs
  { chapter: '16', description: 'Preparations of meat/fish', bcd: 30, igst: 12, sws: 10 },
  { chapter: '17', description: 'Sugars and sugar confectionery', bcd: 50, igst: 18, sws: 10 },
  { chapter: '18', description: 'Cocoa and cocoa preparations', bcd: 30, igst: 18, sws: 10 },
  { chapter: '19', description: 'Preparations of cereals/flour', bcd: 30, igst: 18, sws: 10 },
  { chapter: '20', description: 'Preparations of vegetables/fruit', bcd: 30, igst: 12, sws: 10 },
  { chapter: '21', description: 'Miscellaneous edible preparations', bcd: 30, igst: 18, sws: 10 },
  { chapter: '22', description: 'Beverages, spirits and vinegar', bcd: 150, igst: 28, sws: 10 },
  { chapter: '23', description: 'Residues from food industries', bcd: 30, igst: 0, sws: 10 },
  { chapter: '24', description: 'Tobacco and manufactured substitutes', bcd: 30, igst: 28, sws: 10 },
  // Chapter 25-27: Mineral products
  { chapter: '25', description: 'Salt, sulphur, earths, stone', bcd: 10, igst: 5, sws: 10 },
  { chapter: '26', description: 'Ores, slag and ash', bcd: 2.5, igst: 5, sws: 10 },
  { chapter: '27', description: 'Mineral fuels, oils', bcd: 5, igst: 18, sws: 10 },
  // Chapter 28-38: Chemicals
  { chapter: '28', description: 'Inorganic chemicals', bcd: 7.5, igst: 18, sws: 10 },
  { chapter: '29', description: 'Organic chemicals', bcd: 7.5, igst: 18, sws: 10 },
  { chapter: '30', description: 'Pharmaceutical products', bcd: 10, igst: 12, sws: 10 },
  { chapter: '31', description: 'Fertilizers', bcd: 5, igst: 5, sws: 10 },
  { chapter: '32', description: 'Tanning/dyeing extracts, paints', bcd: 10, igst: 18, sws: 10 },
  { chapter: '33', description: 'Essential oils, cosmetics', bcd: 10, igst: 18, sws: 10 },
  { chapter: '34', description: 'Soap, waxes, polishes', bcd: 10, igst: 18, sws: 10 },
  { chapter: '35', description: 'Albuminoids, enzymes, glues', bcd: 10, igst: 18, sws: 10 },
  { chapter: '36', description: 'Explosives, matches', bcd: 10, igst: 18, sws: 10 },
  { chapter: '37', description: 'Photographic goods', bcd: 10, igst: 18, sws: 10 },
  { chapter: '38', description: 'Miscellaneous chemical products', bcd: 10, igst: 18, sws: 10 },
  // Chapter 39-40: Plastics and rubber
  { chapter: '39', description: 'Plastics and articles thereof', bcd: 10, igst: 18, sws: 10 },
  { chapter: '40', description: 'Rubber and articles thereof', bcd: 10, igst: 18, sws: 10 },
  // Chapter 41-43: Leather, furskins
  { chapter: '41', description: 'Raw hides and skins, leather', bcd: 10, igst: 12, sws: 10 },
  { chapter: '42', description: 'Articles of leather', bcd: 10, igst: 18, sws: 10 },
  { chapter: '43', description: 'Furskins and artificial fur', bcd: 10, igst: 18, sws: 10 },
  // Chapter 44-46: Wood
  { chapter: '44', description: 'Wood and articles of wood', bcd: 10, igst: 18, sws: 10 },
  { chapter: '45', description: 'Cork and articles of cork', bcd: 10, igst: 18, sws: 10 },
  { chapter: '46', description: 'Manufactures of straw/plaiting', bcd: 10, igst: 18, sws: 10 },
  // Chapter 47-49: Paper
  { chapter: '47', description: 'Pulp of wood', bcd: 5, igst: 12, sws: 10 },
  { chapter: '48', description: 'Paper and paperboard', bcd: 10, igst: 12, sws: 10 },
  { chapter: '49', description: 'Printed books, newspapers', bcd: 0, igst: 0, sws: 0 },
  // Chapter 50-63: Textiles
  { chapter: '50', description: 'Silk', bcd: 15, igst: 5, sws: 10 },
  { chapter: '51', description: 'Wool and animal hair', bcd: 10, igst: 5, sws: 10 },
  { chapter: '52', description: 'Cotton', bcd: 10, igst: 5, sws: 10 },
  { chapter: '53', description: 'Vegetable textile fibres', bcd: 10, igst: 5, sws: 10 },
  { chapter: '54', description: 'Man-made filaments', bcd: 10, igst: 12, sws: 10 },
  { chapter: '55', description: 'Man-made staple fibres', bcd: 10, igst: 12, sws: 10 },
  { chapter: '56', description: 'Wadding, felt, nonwovens', bcd: 10, igst: 12, sws: 10 },
  { chapter: '57', description: 'Carpets and floor coverings', bcd: 20, igst: 12, sws: 10 },
  { chapter: '58', description: 'Special woven fabrics', bcd: 10, igst: 12, sws: 10 },
  { chapter: '59', description: 'Impregnated/coated textiles', bcd: 10, igst: 12, sws: 10 },
  { chapter: '60', description: 'Knitted or crocheted fabrics', bcd: 10, igst: 5, sws: 10 },
  { chapter: '61', description: 'Knitted apparel and accessories', bcd: 20, igst: 12, sws: 10 },
  { chapter: '62', description: 'Woven apparel and accessories', bcd: 20, igst: 12, sws: 10 },
  { chapter: '63', description: 'Made up textile articles', bcd: 20, igst: 12, sws: 10 },
  // Chapter 64-67: Footwear, headgear
  { chapter: '64', description: 'Footwear and parts thereof', bcd: 20, igst: 18, sws: 10 },
  { chapter: '65', description: 'Headgear and parts thereof', bcd: 20, igst: 18, sws: 10 },
  { chapter: '66', description: 'Umbrellas, walking sticks', bcd: 20, igst: 18, sws: 10 },
  { chapter: '67', description: 'Prepared feathers, artificial flowers', bcd: 20, igst: 18, sws: 10 },
  // Chapter 68-70: Stone, ceramic, glass
  { chapter: '68', description: 'Articles of stone, plaster, cement', bcd: 10, igst: 18, sws: 10 },
  { chapter: '69', description: 'Ceramic products', bcd: 10, igst: 18, sws: 10 },
  { chapter: '70', description: 'Glass and glassware', bcd: 10, igst: 18, sws: 10 },
  // Chapter 71: Precious metals, jewellery
  { chapter: '71', description: 'Precious metals, jewellery', bcd: 15, igst: 3, sws: 10 },
  // Chapter 72-83: Base metals
  { chapter: '72', description: 'Iron and steel', bcd: 7.5, igst: 18, sws: 10 },
  { chapter: '73', description: 'Articles of iron or steel', bcd: 10, igst: 18, sws: 10 },
  { chapter: '74', description: 'Copper and articles thereof', bcd: 5, igst: 18, sws: 10 },
  { chapter: '75', description: 'Nickel and articles thereof', bcd: 5, igst: 18, sws: 10 },
  { chapter: '76', description: 'Aluminium and articles thereof', bcd: 7.5, igst: 18, sws: 10 },
  { chapter: '78', description: 'Lead and articles thereof', bcd: 5, igst: 18, sws: 10 },
  { chapter: '79', description: 'Zinc and articles thereof', bcd: 5, igst: 18, sws: 10 },
  { chapter: '80', description: 'Tin and articles thereof', bcd: 5, igst: 18, sws: 10 },
  { chapter: '81', description: 'Other base metals', bcd: 5, igst: 18, sws: 10 },
  { chapter: '82', description: 'Tools, cutlery of base metal', bcd: 10, igst: 18, sws: 10 },
  { chapter: '83', description: 'Miscellaneous articles of base metal', bcd: 10, igst: 18, sws: 10 },
  // Chapter 84-85: Machinery, electrical equipment
  { chapter: '84', description: 'Machinery and mechanical appliances', bcd: 7.5, igst: 18, sws: 10 },
  { chapter: '85', description: 'Electrical machinery and equipment', bcd: 10, igst: 18, sws: 10 },
  // Chapter 86-89: Transport equipment
  { chapter: '86', description: 'Railway/tramway locomotives', bcd: 7.5, igst: 18, sws: 10 },
  { chapter: '87', description: 'Vehicles (not railway)', bcd: 25, igst: 28, sws: 10 },
  { chapter: '88', description: 'Aircraft, spacecraft', bcd: 3, igst: 5, sws: 10 },
  { chapter: '89', description: 'Ships, boats', bcd: 5, igst: 5, sws: 10 },
  // Chapter 90-92: Instruments
  { chapter: '90', description: 'Optical, measuring, medical instruments', bcd: 7.5, igst: 18, sws: 10 },
  { chapter: '91', description: 'Clocks and watches', bcd: 10, igst: 18, sws: 10 },
  { chapter: '92', description: 'Musical instruments', bcd: 10, igst: 18, sws: 10 },
  // Chapter 93: Arms and ammunition
  { chapter: '93', description: 'Arms and ammunition', bcd: 25, igst: 18, sws: 10 },
  // Chapter 94-96: Miscellaneous manufactured articles
  { chapter: '94', description: 'Furniture, lighting, signs', bcd: 20, igst: 18, sws: 10 },
  { chapter: '95', description: 'Toys, games, sports equipment', bcd: 20, igst: 18, sws: 10 },
  { chapter: '96', description: 'Miscellaneous manufactured articles', bcd: 10, igst: 18, sws: 10 },
  // Chapter 97: Works of art, antiques
  { chapter: '97', description: 'Works of art, antiques', bcd: 10, igst: 12, sws: 10 },
];

function lookupStaticTariff(hsCode: string): ICEGATEDutyResult | null {
  const chapter = hsCode.slice(0, 2);
  const entry = STATIC_TARIFF_TABLE.find(t => t.chapter === chapter);

  if (!entry) return null;

  const assessableValue = 100000;
  const bcdAmt = assessableValue * (entry.bcd / 100);
  const swsAmt = bcdAmt * (entry.sws / 100);
  const igstBase = assessableValue + bcdAmt + swsAmt;
  const igstAmt = igstBase * (entry.igst / 100);
  const totalAmt = bcdAmt + swsAmt + igstAmt;
  const totalDuty = (totalAmt / assessableValue) * 100;

  return {
    hsCode,
    description: entry.description,
    bcd: entry.bcd,
    igst: entry.igst,
    socialWelfareSurcharge: entry.sws,
    totalDuty: Math.round(totalDuty * 100) / 100,
    cessDetails: [],
    assessableValue,
    dutyBreakdown: {
      bcdAmount: Math.round(bcdAmt),
      igstAmount: Math.round(igstAmt),
      swsAmount: Math.round(swsAmt),
      cessAmount: 0,
      totalAmount: Math.round(totalAmt),
    },
    scrapedAt: new Date().toISOString(),
    source: 'ICEGATE-STATIC',
    dataNote: `Approximate duty rates based on HS Chapter ${chapter} (${entry.description}). These are standard rates — actual rates may differ for specific sub-headings. Verify with ICEGATE or your customs broker before importing.`,
  };
}

// ── Puppeteer Scraper ──

async function scrapeICEGATE(hsCode: string): Promise<ICEGATEDutyResult | null> {
  let puppeteer;
  try {
    puppeteer = require('puppeteer');
  } catch {
    console.warn('[ICEGATE] Puppeteer not available, using static fallback');
    return null;
  }

  let browser = null;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--single-process',
      ],
    });

    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
    await page.setViewport({ width: 1280, height: 720 });

    // Navigate to ICEGATE customs duty calculator
    await page.goto('https://www.icegate.gov.in/services/custom-duty-calculator', {
      waitUntil: 'networkidle2',
      timeout: 30000,
    });

    // Wait for HS code input field
    const inputSelector = await page.evaluate(() => {
      // Try multiple possible selectors
      const selectors = [
        'input[name*="hscode"]',
        'input[name*="hsCode"]',
        'input[name*="hs_code"]',
        'input[id*="hscode"]',
        'input[id*="hsCode"]',
        'input[placeholder*="HS"]',
        'input[placeholder*="hs"]',
        'input[placeholder*="tariff"]',
        'input[type="text"]',
        'input[type="search"]',
      ];
      for (const sel of selectors) {
        const el = document.querySelector(sel);
        if (el) return sel;
      }
      return null;
    });

    if (!inputSelector) {
      throw new Error('Could not find HS code input field on ICEGATE page. Page structure may have changed.');
    }

    // Type HS code
    await page.click(inputSelector);
    await page.type(inputSelector, hsCode, { delay: 50 });

    // Wait a moment for any autocomplete
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Find and click submit button
    const submitClicked = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button, input[type="submit"]'));
      const submitBtn = buttons.find(b => {
        const text = (b.textContent || '').toLowerCase();
        return text.includes('search') || text.includes('submit') || text.includes('calculate') || text.includes('find');
      });
      if (submitBtn) {
        (submitBtn as HTMLElement).click();
        return true;
      }
      return false;
    });

    if (!submitClicked) {
      // Try pressing Enter
      await page.keyboard.press('Enter');
    }

    // Wait for results
    await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 15000 }).catch(() => {
      // Page might not navigate, just wait for content
    });
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Parse results table
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result: any = await page.evaluate(() => {
      const tables = document.querySelectorAll('table');
      if (tables.length === 0) return null;

      const data: Record<string, string> = {};
      for (const table of tables) {
        const rows = table.querySelectorAll('tr');
        for (const row of rows) {
          const cells = row.querySelectorAll('td, th');
          if (cells.length >= 2) {
            const label = (cells[0].textContent || '').trim().toLowerCase();
            const value = (cells[1].textContent || '').trim();
            if (label.includes('basic') && label.includes('duty')) data.bcd = value;
            if (label.includes('igst')) data.igst = value;
            if (label.includes('social') || label.includes('welfare') || label.includes('surcharge')) data.sws = value;
            if (label.includes('total')) data.total = value;
            if (label.includes('description') || label.includes('desc')) data.description = value;
            if (label.includes('cess')) data.cess = value;
          }
        }
      }

      // Also check for "No records found" type messages
      const bodyText = document.body.innerText.toLowerCase();
      if (bodyText.includes('no record') || bodyText.includes('not found') || bodyText.includes('no data')) {
        return { noData: true };
      }

      return Object.keys(data).length > 0 ? data : null;
    });

    if (!result || result.noData) {
      return null;
    }

    const parseRate = (val: string | undefined): number | null => {
      if (!val) return null;
      const num = parseFloat(val.replace(/[^0-9.]/g, ''));
      return isNaN(num) ? null : num;
    };

    const bcd = parseRate(result.bcd);
    const igst = parseRate(result.igst);
    const sws = parseRate(result.sws);
    const description = result.description || `HS ${hsCode}`;

    const assessableValue = 100000;
    const bcdAmt = bcd !== null ? assessableValue * (bcd / 100) : null;
    const swsAmt = (bcdAmt !== null && sws !== null) ? bcdAmt * (sws / 100) : null;
    const igstBase = assessableValue + (bcdAmt || 0) + (swsAmt || 0);
    const igstAmt = igst !== null ? igstBase * (igst / 100) : null;
    const totalAmt = (bcdAmt || 0) + (swsAmt || 0) + (igstAmt || 0);

    const cessDetails: Array<{ name: string; rate: number }> = [];
    if (result.cess) {
      const cessRate = parseRate(result.cess);
      if (cessRate !== null && cessRate > 0) {
        cessDetails.push({ name: 'Cess', rate: cessRate });
      }
    }

    return {
      hsCode,
      description,
      bcd,
      igst,
      socialWelfareSurcharge: sws,
      totalDuty: parseRate(result.total) ?? (totalAmt > 0 ? Math.round((totalAmt / assessableValue) * 10000) / 100 : null),
      cessDetails,
      assessableValue,
      dutyBreakdown: {
        bcdAmount: bcdAmt !== null ? Math.round(bcdAmt) : null,
        igstAmount: igstAmt !== null ? Math.round(igstAmt) : null,
        swsAmount: swsAmt !== null ? Math.round(swsAmt) : null,
        cessAmount: 0,
        totalAmount: Math.round(totalAmt),
      },
      scrapedAt: new Date().toISOString(),
      source: 'ICEGATE' as const,
      dataNote: 'Duty rates scraped from ICEGATE customs duty calculator. Verify with your customs broker before importing.',
    };
  } catch (err) {
    console.error('[ICEGATE] Scraper error:', (err as Error).message);
    return null;
  } finally {
    if (browser) {
      try {
        await browser.close();
      } catch {
        // Ignore close errors
      }
    }
  }
}

// ── Rate limiter for ICEGATE (2-second gap) ──

let lastRequestTime = 0;
async function throttle(): Promise<void> {
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < 2000) {
    await new Promise(resolve => setTimeout(resolve, 2000 - elapsed));
  }
  lastRequestTime = Date.now();
}

// ── Public API ──

/**
 * Get Indian import duty for a given HS code.
 * Tries Puppeteer scraper first, falls back to static table.
 */
export async function getImportDuty(hsCode: string): Promise<ICEGATEDutyResult | null> {
  const cleaned = hsCode.replace(/[^0-9]/g, '');
  if (cleaned.length < 2 || cleaned.length > 8) {
    throw new Error(`Invalid HS code: ${hsCode}. Must be 2-8 digits.`);
  }

  // Check cache
  const cached = getFromCache(cleaned);
  if (cached !== undefined) {
    console.log(`[ICEGATE] Cache hit for ${cleaned}`);
    return cached;
  }

  // Throttle requests
  await throttle();

  // Try Puppeteer scraper first
  console.log(`[ICEGATE] Scraping duty for HS ${cleaned}...`);
  let result = await scrapeICEGATE(cleaned);

  // Fall back to static table
  if (!result) {
    console.log(`[ICEGATE] Scraper failed/unavailable, using static tariff table for HS ${cleaned}`);
    result = lookupStaticTariff(cleaned);
  }

  // Cache the result (even null, to avoid repeated failures)
  setCache(cleaned, result);
  return result;
}

/**
 * Get import duty using only the static table (no Puppeteer).
 * Useful for quick estimates.
 */
export function getImportDutyStatic(hsCode: string): ICEGATEDutyResult | null {
  const cleaned = hsCode.replace(/[^0-9]/g, '');
  if (cleaned.length < 2) return null;
  return lookupStaticTariff(cleaned);
}
