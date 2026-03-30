/**
 * TradeAI India — Bill of Lading Data Ingestion Pipeline
 *
 * Supports CSV formats from:
 *   - billofladingdata.com  (--source=billofladingdata)
 *   - Seair Exim Solutions  (--source=seair)
 *   - Generic/custom CSV    (--source=generic)
 *
 * Usage:
 *   npx ts-node scripts/ingest-bol-data.ts --file=india_2024.csv --source=seair
 *   npx ts-node scripts/ingest-bol-data.ts --file=data/ --source=billofladingdata
 *
 * Options:
 *   --file       Path to CSV file or directory of CSV files
 *   --source     Data source identifier (seair | billofladingdata | generic)
 *   --dry-run    Parse and validate without writing to DB
 *   --skip-fts   Skip FTS index rebuild (faster for large files, rebuild manually after)
 *   --batch      Batch size for DB inserts (default: 500)
 */

import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';
import Database from 'better-sqlite3';

// ── Config ──────────────────────────────────────────────────────────────────
const DB_PATH = path.join(process.cwd(), 'tradeai.db');
const DEFAULT_BATCH_SIZE = 500;
const LOG_INTERVAL = 10_000;

// ── CLI args ─────────────────────────────────────────────────────────────────
function parseArgs(args: string[]): Record<string, string | boolean> {
  const result: Record<string, string | boolean> = {};
  for (const arg of args) {
    if (arg.startsWith('--')) {
      const [key, value] = arg.slice(2).split('=');
      result[key] = value !== undefined ? value : true;
    }
  }
  return result;
}

// ── Normalisation ─────────────────────────────────────────────────────────────
export function normalizeCompanyName(raw: string): string {
  if (!raw) return '';
  return raw
    .toUpperCase()
    .replace(/\bPVT\.?\s*LTD\.?\b/gi, '')
    .replace(/\bPRIVATE\s+LIMITED\b/gi, '')
    .replace(/\bLIMITED\b/gi, '')
    .replace(/\bLTD\.?\b/gi, '')
    .replace(/\bINC\.?\b/gi, '')
    .replace(/\bCORP\.?\b/gi, '')
    .replace(/\bGMBH\b/gi, '')
    .replace(/[&]/g, '')
    .replace(/[^A-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeDate(raw: string): string | null {
  if (!raw) return null;
  // Try DD-MM-YYYY, MM/DD/YYYY, YYYY-MM-DD, DD MMM YYYY
  const patterns = [
    { re: /^(\d{2})-(\d{2})-(\d{4})$/, fn: (m: RegExpMatchArray) => `${m[3]}-${m[2]}-${m[1]}` },
    { re: /^(\d{2})\/(\d{2})\/(\d{4})$/, fn: (m: RegExpMatchArray) => `${m[3]}-${m[1]}-${m[2]}` },
    { re: /^(\d{4})-(\d{2})-(\d{2})$/, fn: (m: RegExpMatchArray) => m[0] },
    { re: /^(\d{2})\s+([A-Za-z]{3})\s+(\d{4})$/, fn: (m: RegExpMatchArray) => {
      const months: Record<string, string> = { jan:'01',feb:'02',mar:'03',apr:'04',may:'05',jun:'06',jul:'07',aug:'08',sep:'09',oct:'10',nov:'11',dec:'12' };
      return `${m[3]}-${months[m[2].toLowerCase()] || '01'}-${m[1].padStart(2,'0')}`;
    }},
  ];
  for (const { re, fn } of patterns) {
    const m = raw.trim().match(re);
    if (m) return fn(m);
  }
  return null;
}

function parseFloat2(v: string): number | null {
  const n = parseFloat(v?.replace(/,/g, '') || '');
  return isNaN(n) ? null : n;
}

function parseInt2(v: string): number | null {
  const n = parseInt(v?.replace(/,/g, '') || '', 10);
  return isNaN(n) ? null : n;
}

// ── CSV column mappings per source ───────────────────────────────────────────
interface ColumnMap {
  importer_name?: string;
  exporter_name?: string;
  hs_code: string;
  hs_description?: string;
  shipment_date: string;
  direction?: string;
  quantity?: string;
  quantity_unit?: string;
  weight_kg?: string;
  value_usd?: string;
  origin_country?: string;
  destination_country?: string;
  port_loading?: string;
  port_discharge?: string;
  bol_number?: string;
  vessel_name?: string;
  container_count?: string;
}

const COLUMN_MAPS: Record<string, ColumnMap> = {
  seair: {
    importer_name: 'IMPORTER_NAME',
    exporter_name: 'EXPORTER_NAME',
    hs_code: 'HS_CODE',
    hs_description: 'HS_DESCRIPTION',
    shipment_date: 'SHIPMENT_DATE',
    direction: 'TRADE_TYPE',
    quantity: 'QUANTITY',
    quantity_unit: 'UNIT',
    weight_kg: 'WEIGHT',
    value_usd: 'INV_VALUE_USD',
    origin_country: 'ORIGIN_COUNTRY',
    destination_country: 'DESTINATION_COUNTRY',
    port_loading: 'PORT_OF_LOADING',
    port_discharge: 'PORT_OF_DISCHARGE',
    bol_number: 'BOL_NO',
    vessel_name: 'VESSEL_NAME',
  },
  billofladingdata: {
    importer_name: 'consignee_name',
    exporter_name: 'shipper_name',
    hs_code: 'hs_code',
    hs_description: 'description_of_goods',
    shipment_date: 'arrival_date',
    direction: 'trade_direction',
    quantity: 'quantity',
    quantity_unit: 'unit',
    weight_kg: 'weight_kg',
    value_usd: 'declared_value_usd',
    origin_country: 'country_of_origin',
    destination_country: 'destination_country',
    port_loading: 'port_of_loading',
    port_discharge: 'port_of_discharge',
    bol_number: 'master_bol_number',
    vessel_name: 'vessel_name',
    container_count: 'container_count',
  },
  generic: {
    importer_name: 'importer_name',
    exporter_name: 'exporter_name',
    hs_code: 'hs_code',
    hs_description: 'hs_description',
    shipment_date: 'shipment_date',
    direction: 'direction',
    quantity: 'quantity',
    quantity_unit: 'quantity_unit',
    weight_kg: 'gross_weight_kg',
    value_usd: 'declared_value_usd',
    origin_country: 'origin_country',
    destination_country: 'destination_country',
    port_loading: 'port_of_loading',
    port_discharge: 'port_of_discharge',
    bol_number: 'bol_number',
    vessel_name: 'vessel_name',
    container_count: 'container_count',
  },
};

// ── Database helpers ──────────────────────────────────────────────────────────
class BolDatabase {
  private db: Database.Database;
  private companyCache = new Map<string, number>(); // canonical_name → id
  private stmts!: ReturnType<typeof this.prepareStatements>;

  constructor(dbPath: string) {
    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('synchronous = NORMAL');
    this.db.pragma('temp_store = MEMORY');
    this.db.pragma('cache_size = 50000');
    this.stmts = this.prepareStatements();
    this.loadCompanyCache();
  }

  private prepareStatements() {
    return {
      findCompany: this.db.prepare('SELECT id FROM bol_companies WHERE canonical_name = ?'),
      insertCompany: this.db.prepare(`
        INSERT INTO bol_companies (canonical_name, name_variants, company_type, created_at, updated_at)
        VALUES (?, ?, 'importer', datetime('now'), datetime('now'))
      `),
      updateVariants: this.db.prepare('UPDATE bol_companies SET name_variants = ? WHERE id = ?'),
      getVariants: this.db.prepare('SELECT name_variants FROM bol_companies WHERE id = ?'),
      checkDuplicate: this.db.prepare('SELECT id FROM shipments WHERE bol_number = ? AND shipment_date = ? LIMIT 1'),
      insertShipment: this.db.prepare(`
        INSERT INTO shipments (
          shipment_date, direction, hs_code, hs_description,
          importer_name, importer_id, exporter_name, exporter_id,
          origin_country, destination_country, port_of_loading, port_of_discharge,
          quantity, quantity_unit, gross_weight_kg, declared_value_usd,
          currency, vessel_name, container_count, bol_number, data_source, raw_data
        ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      `),
      insertFts: this.db.prepare(`
        INSERT INTO shipments_fts (rowid, importer_name, exporter_name, hs_description, hs_code)
        VALUES (?,?,?,?,?)
      `),
    };
  }

  private loadCompanyCache() {
    const rows = this.db.prepare('SELECT id, canonical_name FROM bol_companies').all() as { id: number; canonical_name: string }[];
    for (const r of rows) {
      this.companyCache.set(r.canonical_name, r.id);
    }
    console.log(`[DB] Loaded ${this.companyCache.size} existing companies into cache`);
  }

  findOrCreateCompany(rawName: string): number {
    const canonical = normalizeCompanyName(rawName);
    if (!canonical) return 0;

    const cached = this.companyCache.get(canonical);
    if (cached) return cached;

    const result = this.stmts.insertCompany.run(canonical, JSON.stringify([rawName]));
    const id = result.lastInsertRowid as number;
    this.companyCache.set(canonical, id);
    return id;
  }

  insertShipmentBatch(records: RawRecord[], source: string): { inserted: number; skipped: number } {
    let inserted = 0;
    let skipped = 0;

    const txn = this.db.transaction(() => {
      for (const rec of records) {
        // Skip duplicates
        if (rec.bol_number && rec.shipment_date) {
          const dup = this.stmts.checkDuplicate.get(rec.bol_number, rec.shipment_date);
          if (dup) { skipped++; continue; }
        }

        const importerId = rec.importer_name ? this.findOrCreateCompany(rec.importer_name) : null;
        const exporterId = rec.exporter_name ? this.findOrCreateCompany(rec.exporter_name) : null;

        const result = this.stmts.insertShipment.run(
          rec.shipment_date, rec.direction, rec.hs_code, rec.hs_description ?? null,
          rec.importer_name ?? null, importerId,
          rec.exporter_name ?? null, exporterId,
          rec.origin_country ?? null, rec.destination_country ?? null,
          rec.port_loading ?? null, rec.port_discharge ?? null,
          rec.quantity ?? null, rec.quantity_unit ?? null, rec.weight_kg ?? null,
          rec.value_usd ?? null,
          'USD', rec.vessel_name ?? null, rec.container_count ?? null,
          rec.bol_number ?? null, source, '{}'
        );

        const shipmentId = result.lastInsertRowid as number;

        // FTS index
        this.stmts.insertFts.run(
          shipmentId,
          rec.importer_name ?? '',
          rec.exporter_name ?? '',
          rec.hs_description ?? '',
          rec.hs_code
        );

        inserted++;
      }
    });
    txn();

    return { inserted, skipped };
  }

  rebuildCompanyStats() {
    console.log('[DB] Rebuilding company statistics…');
    this.db.exec(`
      UPDATE bol_companies SET
        total_shipments = (
          SELECT COUNT(*) FROM shipments WHERE importer_id = bol_companies.id OR exporter_id = bol_companies.id
        ),
        total_import_value_usd = (
          SELECT COALESCE(SUM(declared_value_usd), 0) FROM shipments WHERE importer_id = bol_companies.id
        ),
        total_export_value_usd = (
          SELECT COALESCE(SUM(declared_value_usd), 0) FROM shipments WHERE exporter_id = bol_companies.id
        ),
        first_seen_date = (
          SELECT MIN(shipment_date) FROM shipments WHERE importer_id = bol_companies.id OR exporter_id = bol_companies.id
        ),
        last_seen_date = (
          SELECT MAX(shipment_date) FROM shipments WHERE importer_id = bol_companies.id OR exporter_id = bol_companies.id
        ),
        updated_at = datetime('now')
    `);
    console.log('[DB] Company statistics rebuilt.');
  }

  getStats(): { shipments: number; companies: number } {
    const s = this.db.prepare('SELECT COUNT(*) as cnt FROM shipments').get() as { cnt: number };
    const c = this.db.prepare('SELECT COUNT(*) as cnt FROM bol_companies').get() as { cnt: number };
    return { shipments: s.cnt, companies: c.cnt };
  }

  close() { this.db.close(); }
}

// ── Row parsing ───────────────────────────────────────────────────────────────
interface RawRecord {
  shipment_date: string;
  direction: 'import' | 'export';
  hs_code: string;
  hs_description?: string;
  importer_name?: string;
  exporter_name?: string;
  origin_country?: string;
  destination_country?: string;
  port_loading?: string;
  port_discharge?: string;
  quantity?: number;
  quantity_unit?: string;
  weight_kg?: number;
  value_usd?: number;
  bol_number?: string;
  vessel_name?: string;
  container_count?: number;
}

function parseRow(row: Record<string, string>, colMap: ColumnMap, source: string): RawRecord | null {
  const get = (col?: string) => (col ? row[col] || '' : '');

  const hs_code = get(colMap.hs_code).replace(/\s+/g, '').replace(/^0+/, '').substring(0, 10);
  if (!hs_code || hs_code.length < 4) return null;

  const rawDate = get(colMap.shipment_date);
  const shipment_date = normalizeDate(rawDate);
  if (!shipment_date) return null;

  // Determine direction
  let dirRaw = get(colMap.direction).toLowerCase();
  let direction: 'import' | 'export' = 'import';
  if (dirRaw.includes('export') || dirRaw === 'exp' || dirRaw === 'e') direction = 'export';
  else if (source === 'seair' && dirRaw === '') direction = 'import'; // default

  const importer_name = get(colMap.importer_name).trim() || undefined;
  const exporter_name = get(colMap.exporter_name).trim() || undefined;

  return {
    shipment_date,
    direction,
    hs_code,
    hs_description: get(colMap.hs_description).trim() || undefined,
    importer_name: importer_name || undefined,
    exporter_name: exporter_name || undefined,
    origin_country: get(colMap.origin_country).trim() || undefined,
    destination_country: get(colMap.destination_country).trim() || undefined,
    port_loading: get(colMap.port_loading).trim() || undefined,
    port_discharge: get(colMap.port_discharge).trim() || undefined,
    quantity: parseFloat2(get(colMap.quantity)) ?? undefined,
    quantity_unit: get(colMap.quantity_unit).trim() || undefined,
    weight_kg: parseFloat2(get(colMap.weight_kg)) ?? undefined,
    value_usd: parseFloat2(get(colMap.value_usd)) ?? undefined,
    bol_number: get(colMap.bol_number).trim() || undefined,
    vessel_name: get(colMap.vessel_name).trim() || undefined,
    container_count: parseInt2(get(colMap.container_count)) ?? undefined,
  };
}

// ── CSV parsing with streaming ────────────────────────────────────────────────
function parseCSV(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

async function ingestFile(
  filePath: string,
  source: string,
  dbHelper: BolDatabase,
  batchSize: number,
  dryRun: boolean
): Promise<{ processed: number; inserted: number; skipped: number; errors: number }> {
  const colMap = COLUMN_MAPS[source] || COLUMN_MAPS.generic;

  const fileStream = fs.createReadStream(filePath);
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  let headers: string[] = [];
  let batch: RawRecord[] = [];
  let processed = 0;
  let inserted = 0;
  let skipped = 0;
  let errors = 0;
  let lineNum = 0;

  for await (const line of rl) {
    lineNum++;
    if (!line.trim()) continue;

    if (lineNum === 1) {
      headers = parseCSV(line);
      console.log(`[Ingest] Headers detected (${headers.length} columns):`, headers.slice(0, 6).join(', ') + (headers.length > 6 ? '…' : ''));
      continue;
    }

    try {
      const values = parseCSV(line);
      const row: Record<string, string> = {};
      headers.forEach((h, i) => { row[h] = values[i] || ''; });

      const record = parseRow(row, colMap, source);
      if (!record) { errors++; continue; }

      batch.push(record);
      processed++;

      if (batch.length >= batchSize && !dryRun) {
        const result = dbHelper.insertShipmentBatch(batch, source);
        inserted += result.inserted;
        skipped += result.skipped;
        batch = [];
      }

      if (processed % LOG_INTERVAL === 0) {
        console.log(`[Ingest] Processed ${processed.toLocaleString()} rows — inserted: ${inserted.toLocaleString()}, skipped: ${skipped.toLocaleString()}, errors: ${errors}`);
      }
    } catch (err) {
      errors++;
      if (errors <= 10) console.warn(`[Ingest] Error on line ${lineNum}:`, err instanceof Error ? err.message : err);
    }
  }

  // Flush remaining batch
  if (batch.length > 0 && !dryRun) {
    const result = dbHelper.insertShipmentBatch(batch, source);
    inserted += result.inserted;
    skipped += result.skipped;
  }

  return { processed, inserted, skipped, errors };
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  const args = parseArgs(process.argv.slice(2));
  const filePath = args.file as string;
  const source = (args.source as string) || 'generic';
  const dryRun = args['dry-run'] === true;
  const skipFts = args['skip-fts'] === true;
  const batchSize = parseInt(String(args.batch || DEFAULT_BATCH_SIZE), 10);

  if (!filePath) {
    console.error('Usage: npx ts-node scripts/ingest-bol-data.ts --file=<path> --source=<seair|billofladingdata|generic>');
    process.exit(1);
  }

  if (!COLUMN_MAPS[source]) {
    console.warn(`[Ingest] Unknown source "${source}" — using generic column mapping`);
  }

  console.log(`[TradeAI] BoL Ingestion Pipeline`);
  console.log(`  File:    ${filePath}`);
  console.log(`  Source:  ${source}`);
  console.log(`  DB:      ${DB_PATH}`);
  console.log(`  Mode:    ${dryRun ? 'DRY RUN' : 'LIVE'}`);
  console.log(`  Batch:   ${batchSize}`);
  console.log('');

  if (!dryRun && !fs.existsSync(DB_PATH)) {
    console.error(`[Error] Database not found at ${DB_PATH}. Run the Next.js app first to initialize the DB.`);
    process.exit(1);
  }

  const dbHelper = dryRun ? null : new BolDatabase(DB_PATH);

  const start = Date.now();
  let totalProcessed = 0;
  let totalInserted = 0;
  let totalSkipped = 0;
  let totalErrors = 0;

  // Handle directory or single file
  const stat = fs.statSync(filePath);
  const files = stat.isDirectory()
    ? fs.readdirSync(filePath).filter(f => f.endsWith('.csv')).map(f => path.join(filePath, f))
    : [filePath];

  console.log(`[Ingest] Processing ${files.length} file(s)…\n`);

  for (const file of files) {
    console.log(`[Ingest] → ${path.basename(file)}`);
    const result = await ingestFile(file, source, dbHelper!, batchSize, dryRun);
    totalProcessed += result.processed;
    totalInserted += result.inserted;
    totalSkipped += result.skipped;
    totalErrors += result.errors;
    console.log(`  Done: ${result.processed.toLocaleString()} rows, ${result.inserted.toLocaleString()} inserted, ${result.skipped.toLocaleString()} skipped, ${result.errors} errors\n`);
  }

  if (dbHelper && !dryRun) {
    dbHelper.rebuildCompanyStats();
    const stats = dbHelper.getStats();
    console.log(`[DB] Final state: ${stats.shipments.toLocaleString()} shipments, ${stats.companies.toLocaleString()} companies`);
    dbHelper.close();
  }

  const elapsed = ((Date.now() - start) / 1000).toFixed(1);
  console.log(`\n[TradeAI] Ingestion complete in ${elapsed}s`);
  console.log(`  Total processed: ${totalProcessed.toLocaleString()}`);
  console.log(`  Total inserted:  ${totalInserted.toLocaleString()}`);
  console.log(`  Total skipped:   ${totalSkipped.toLocaleString()}`);
  console.log(`  Total errors:    ${totalErrors}`);

  if (dryRun) {
    console.log('\n[DRY RUN] No data was written to the database.');
  }
}

main().catch(err => {
  console.error('[Fatal]', err);
  process.exit(1);
});
